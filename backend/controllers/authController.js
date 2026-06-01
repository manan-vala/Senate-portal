import User from '../models/User.js';
import { signAuthToken } from '../utils/authToken.js';

const MICROSOFT_GRAPH_SCOPES = [
  'openid',
  'profile',
  'email',
  'offline_access',
  'User.Read',
];

const getMicrosoftAuthorizeUrl = (state) => {
  const tenantId = process.env.MICROSOFT_GRAPH_TENANT_ID;
  const clientId = process.env.MICROSOFT_GRAPH_CLIENT_ID;
  const redirectUri = process.env.MICROSOFT_GRAPH_REDIRECT_URI;

  if (!tenantId || !clientId || !redirectUri) {
    throw new Error('Microsoft Graph configuration is incomplete');
  }

  const query = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri,
    response_mode: 'query',
    scope: MICROSOFT_GRAPH_SCOPES.join(' '),
    // Force reauthentication so the user must enter credentials each time.
    // This ensures the password is requested even if the user has an active MS session.
    prompt: 'login',
    // Additionally ensure immediate reauthentication by setting max_age to 0
    // which forces the identity provider to reauthenticate.
    max_age: '0',
  });

  if (state) {
    // Store the client redirect in state so it is returned on callback
    // Keep state small and URL-safe by encoding it
    query.append('state', encodeURIComponent(state));
  }

  return `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize?${query.toString()}`;
};

const exchangeCodeForToken = async (code) => {
  const tenantId = process.env.MICROSOFT_GRAPH_TENANT_ID;
  const clientId = process.env.MICROSOFT_GRAPH_CLIENT_ID;
  const clientSecret = process.env.MICROSOFT_GRAPH_CLIENT_SECRET;
  const redirectUri = process.env.MICROSOFT_GRAPH_REDIRECT_URI;

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    scope: MICROSOFT_GRAPH_SCOPES.join(' '),
  });

  const response = await fetch(
    `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    }
  );

  const tokenData = await response.json();
  if (!response.ok) {
    throw new Error(tokenData.error_description || 'Failed to exchange Microsoft authorization code');
  }

  return tokenData;
};

const fetchMicrosoftProfile = async (accessToken) => {
  const response = await fetch(
    'https://graph.microsoft.com/v1.0/me?$select=id,displayName,givenName,surname,mail,userPrincipalName,jobTitle,officeLocation,tenantId',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  const profile = await response.json();
  if (!response.ok) {
    throw new Error(profile.error?.message || 'Failed to fetch Microsoft profile');
  }

  return profile;
};

export const redirectToMicrosoftLogin = (req, res) => {
  try {
    // Allow the caller to pass a client redirect path which we will round-trip via OAuth 'state'
    const clientRedirect = req.query.redirect || '';
    // Debug: print presence of required env vars without revealing values
    const keys = [
      'MICROSOFT_GRAPH_TENANT_ID',
      'MICROSOFT_GRAPH_CLIENT_ID',
      'MICROSOFT_GRAPH_REDIRECT_URI',
      'MICROSOFT_GRAPH_CLIENT_SECRET'
    ];
    const present = keys.reduce((acc, k) => ({ ...acc, [k]: !!process.env[k] }), {});
    console.debug('[auth] Microsoft env presence:', present);

    res.redirect(getMicrosoftAuthorizeUrl(clientRedirect));
  } catch (error) {
    console.error('[auth] redirect error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

export const handleMicrosoftCallback = async (req, res) => {
  try {
    const { code, error, error_description: errorDescription } = req.query;
    // If the OIDC 'state' was set, it will be present here (encoded). Use it as final client redirect when present.
    const { state } = req.query;

    if (error) {
      return res.status(400).json({ message: errorDescription || error });
    }

    if (!code) {
      return res.status(400).json({ message: 'Missing Microsoft authorization code' });
    }

    const tokenData = await exchangeCodeForToken(code);
    const microsoftProfile = await fetchMicrosoftProfile(tokenData.access_token);

    const user = await User.upsertMicrosoftUser(microsoftProfile, tokenData.access_token);
    const authToken = signAuthToken({
      _id: user._id.toString(),
      microsoftId: user.microsoftId,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    // Redirect back to the client app with the auth token.
    // Client should have a small handler route to persist the token and forward the user.
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    // Determine role-based email lists from environment (same logic as in User model)
    const vpEmailsEnv = process.env.VP_EMAILS || 'v.sonarkar@iitg.ac.in,more.ananda@iitg.ac.in,raunak.khetan@iitg.ac.in,akshatj7004@iitg.ac.in';
    const gsEmailsEnv = process.env.GS_EMAILS || 'general.secretary@iitg.ac.in';
    const senatorEmailsEnv = process.env.SENATOR_EMAILS || 'senator1@iitg.ac.in,senator2@iitg.ac.in';
    
    const vpEmails = vpEmailsEnv.split(',').map(e => String(e || '').trim().toLowerCase()).filter(Boolean);
    const gsEmails = gsEmailsEnv.split(',').map(e => String(e || '').trim().toLowerCase()).filter(Boolean);
    const senatorEmails = senatorEmailsEnv.split(',').map(e => String(e || '').trim().toLowerCase()).filter(Boolean);
    const userEmail = String(user.email || '').trim().toLowerCase();

    // If state is present, prefer it as the client redirect target (decode it)
    let targetPath = '';
    if (state) {
      try {
        targetPath = decodeURIComponent(state.toString());
      } catch (e) {
        targetPath = String(state);
      }
    }

    if (!targetPath) {
      // Determine redirect based on role: VP → /vp-dashboard, GS/Senator/Campus Janta → /
      if (vpEmails.includes(userEmail)) {
        targetPath = '/vp-dashboard';
      } else {
        targetPath = '/';
      }
    }

    const redirectUrl = `${clientUrl}/auth/handle?token=${encodeURIComponent(authToken)}&redirect=${encodeURIComponent(targetPath)}`;

    // Debugging: log redirect target so we can verify client-side behavior
    console.debug('[auth] redirecting user:', {
      email: userEmail,
      role: user.role,
      targetPath,
      redirectUrl
    });

    return res.redirect(redirectUrl);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCurrentMicrosoftUser = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const user = await User.findById(req.user._id).select('-msAccessToken');
    if (user) {
      return res.json(user);
    }

    return res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};