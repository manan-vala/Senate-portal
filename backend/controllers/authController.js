import User from '../models/User.js';
import { signAuthToken } from '../utils/authToken.js';
import { isAuthorizedLoginEmail } from '../utils/parseRoleEmails.js';

const MICROSOFT_GRAPH_SCOPES = [
  'openid',
  'profile',
  'email',
  'offline_access',
  'User.Read',
];

const buildOAuthState = ({ origin = '', redirect = '' } = {}) =>
  Buffer.from(JSON.stringify({ origin, redirect })).toString('base64url');

const parseOAuthState = (state) => {
  if (!state) return { origin: '', redirect: '' };

  const raw = state.toString();
  try {
    const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    return {
      origin: typeof parsed.origin === 'string' ? parsed.origin : '',
      redirect: typeof parsed.redirect === 'string' ? parsed.redirect : '',
    };
  } catch {
    try {
      return { origin: '', redirect: decodeURIComponent(raw) };
    } catch {
      return { origin: '', redirect: raw };
    }
  }
};

const isAllowedClientOrigin = (origin) => {
  if (!origin || typeof origin !== 'string') return false;

  try {
    const url = new URL(origin);
    if (process.env.NODE_ENV === 'production') {
      const allowed = (process.env.CLIENT_URL || '')
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);
      return allowed.some((entry) => origin === entry || origin.startsWith(`${entry}/`));
    }

    return url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  } catch {
    return false;
  }
};

const getMicrosoftGraphEnv = () => ({
  tenantId: (process.env.MICROSOFT_GRAPH_TENANT_ID || '').trim(),
  clientId: (process.env.MICROSOFT_GRAPH_CLIENT_ID || '').trim(),
  clientSecret: (process.env.MICROSOFT_GRAPH_CLIENT_SECRET || '').trim(),
  redirectUri: (process.env.MICROSOFT_GRAPH_REDIRECT_URI || '').trim(),
});

const resolveClientUrl = (clientOrigin = '') => {
  let clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  if (clientOrigin && isAllowedClientOrigin(clientOrigin)) {
    clientUrl = clientOrigin;
  }
  return clientUrl;
};

const assertMicrosoftGraphConfig = ({ requireSecret = false } = {}) => {
  const env = getMicrosoftGraphEnv();
  const missing = [
    !env.tenantId && 'MICROSOFT_GRAPH_TENANT_ID',
    !env.clientId && 'MICROSOFT_GRAPH_CLIENT_ID',
    !env.redirectUri && 'MICROSOFT_GRAPH_REDIRECT_URI',
    requireSecret && !env.clientSecret && 'MICROSOFT_GRAPH_CLIENT_SECRET',
  ].filter(Boolean);

  if (missing.length) {
    throw new Error(
      `Microsoft Graph configuration is incomplete. Missing or empty in backend/.env: ${missing.join(', ')}. Save the file and restart the server.`
    );
  }

  return env;
};

const getMicrosoftAuthorizeUrl = (state) => {
  const { tenantId, clientId, redirectUri } = assertMicrosoftGraphConfig();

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
  const { tenantId, clientId, clientSecret, redirectUri } = assertMicrosoftGraphConfig({
    requireSecret: true,
  });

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
    // Round-trip client origin + redirect path via OAuth state
    const clientRedirect = req.query.redirect || '';
    const clientOrigin = req.query.origin || '';
    const oauthState = buildOAuthState({
      origin: clientOrigin,
      redirect: clientRedirect,
    });
    // Debug: print presence of required env vars without revealing values
    const keys = [
      'MICROSOFT_GRAPH_TENANT_ID',
      'MICROSOFT_GRAPH_CLIENT_ID',
      'MICROSOFT_GRAPH_REDIRECT_URI',
      'MICROSOFT_GRAPH_CLIENT_SECRET'
    ];
    const present = keys.reduce((acc, k) => ({ ...acc, [k]: !!process.env[k] }), {});
    console.debug('[auth] Microsoft env presence:', present);

    res.redirect(getMicrosoftAuthorizeUrl(oauthState));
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

    const { origin: clientOrigin, redirect: stateRedirect } = parseOAuthState(state);
    const clientUrl = resolveClientUrl(clientOrigin);

    const profileEmail = String(
      microsoftProfile?.mail || microsoftProfile?.userPrincipalName || ''
    ).trim().toLowerCase();

    if (!isAuthorizedLoginEmail(profileEmail)) {
      console.warn('[auth] login rejected for unauthorized email:', profileEmail);
      return res.redirect(`${clientUrl}/login?error=unauthorized`);
    }

    const user = await User.upsertMicrosoftUser(microsoftProfile, tokenData.access_token);
    const authToken = signAuthToken({
      _id: user._id.toString(),
      microsoftId: user.microsoftId,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const userEmail = String(user.email || '').trim().toLowerCase();

    let targetPath = stateRedirect || '';

    if (!targetPath) {
      if (user.role === 'vp') {
        targetPath = '/vp-dashboard';
      } else if (user.role === 'gs' || user.role === 'senator') {
        targetPath = '/dashboard';
      } else {
        targetPath = '/';
      }
    }

    const redirectUrl = `${clientUrl}/auth/handle?token=${encodeURIComponent(authToken)}&redirect=${encodeURIComponent(targetPath)}`;

    console.debug('[auth] redirecting user:', {
      email: userEmail,
      role: user.role,
      targetPath,
      redirectUrl
    });

    return res.redirect(redirectUrl);
  } catch (error) {
    const { state } = req.query;
    const { origin: clientOrigin } = parseOAuthState(state);
    const clientUrl = resolveClientUrl(clientOrigin);

    if (String(error.message || '').includes('not authorized')) {
      return res.redirect(`${clientUrl}/login?error=unauthorized`);
    }

    res.status(500).json({ message: error.message });
  }
};

export const getCurrentMicrosoftUser = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const user = await User.findById(req.user._id).select('-msAccessToken');
    const email = user?.email || req.user.email;

    if (!isAuthorizedLoginEmail(email)) {
      return res.status(403).json({
        message: 'Your email is not authorized to access the Students\' Senate Portal.',
      });
    }

    if (user) {
      return res.json(user);
    }

    return res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};