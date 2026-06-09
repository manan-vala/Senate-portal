/**
 * Centralized utility for handling authentication headers and tokens.
 */

/**
 * Safely decodes the backend's custom 2-part token (payload.signature).
 * The backend signs tokens as: base64url(payload).base64url(signature)
 * — NOT the 3-part standard JWT. So the payload is at index [0], not [1].
 */
const parseJwt = (token) => {
  try {
    // The custom token format is: encodedPayload.signature
    const encodedPayload = token.split('.')[0];
    if (!encodedPayload) return null;
    // Convert Base64Url → Base64 by replacing URL-safe chars
    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    // Use TextDecoder for safe UTF-8 decoding instead of the fragile percent-encode trick
    const bytes = Uint8Array.from(window.atob(base64), (c) => c.charCodeAt(0));
    const jsonString = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(jsonString);
  } catch (e) {
    console.warn('Failed to parse token payload:', e);
    return null;
  }
};

/**
 * Returns the authentication headers required for API calls.
 * If a token is found in localStorage, it uses Bearer auth.
 * Otherwise, it uses mock headers for development, defaulting to 'senator'
 * or the value in VITE_MOCK_ROLE.
 * 
 * @returns {Object} Headers object to spread into axios config or fetch options.
 */
export const getAuthHeaders = () => {
  const token =
    localStorage.getItem('authToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('userToken');

  if (token) {
    return { Authorization: `Bearer ${token}` };
  }

  // Fallback to mock headers in development.
  // Allow overriding the role via VITE_MOCK_ROLE (e.g. 'vp', 'gs', 'senator').
  const mockRole = import.meta.env.VITE_MOCK_ROLE || 'senator';
  
  return {
    'x-mock-role': mockRole,
    'x-mock-user-id': 'mock_dev_user_id',
    'x-user-name': 'Mock Dev User',
    'x-user-email': 'mock_dev@iitg.ac.in',
  };
};

/**
 * Returns the stored auth token if present.
 */
export const getAuthToken = () => {
  return (
    localStorage.getItem('authToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('userToken')
  );
};

/**
 * Checks whether the current session has a stored token and a decodable user payload.
 */
export const isAuthenticated = () => {
  const token = getAuthToken();
  if (!token) return false;

  return Boolean(parseJwt(token));
};

/**
 * Normalizes role strings so route checks can be case-insensitive.
 */
export const normalizeRole = (role) => String(role || '').trim().toLowerCase();

export const getFirstName = (name) => {
  if (!name) return 'there';
  return name.trim().split(/\s+/)[0];
};

export const getRoleLabel = (role) => {
  const labels = {
    vp: 'Vice President',
    gs: 'General Secretary',
    senator: 'Senator',
    campus_janta: 'Campus Janta',
    admin: 'Administrator',
  };
  return labels[normalizeRole(role)] || 'Member';
};

export const getUserInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

/**
 * Checks whether the current user matches one of the allowed roles.
 */
export const hasAllowedRole = (allowedRoles = []) => {
  if (!allowedRoles.length) return true;

  const currentUser = getCurrentUser();
  if (!currentUser) return false;

  const currentRole = normalizeRole(currentUser.role);
  return allowedRoles.map(normalizeRole).includes(currentRole);
};

/**
 * Helper to safely extract the current user's role from the token
 * or the mock environment variable if no token exists.
 * 
 * @returns {string} The role, or 'campus_janta' if unable to determine.
 */
export const getCurrentRole = () => {
  const token =
    localStorage.getItem('authToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('userToken');

  if (token) {
    const decodedPayload = parseJwt(token);
    if (decodedPayload && decodedPayload.role) {
      return decodedPayload.role;
    }
  }

  return import.meta.env.VITE_MOCK_ROLE || 'senator';
};

/**
 * Helper to safely extract the full user profile from the token.
 * 
 * @returns {Object|null} The user object (name, email, role) or null if not logged in.
 */
export const getCurrentUser = () => {
  const token =
    localStorage.getItem('authToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('userToken');

  if (token) {
    return parseJwt(token);
  }

  return null;
};

/**
 * Logs the user out by clearing local storage and reloading the page.
 */
export const logout = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('token');
  localStorage.removeItem('userToken');
  // window.location.href = '/';
  console.log(import.meta.env.VITE_BASE);
  window.location.href = import.meta.env.VITE_BASE || '/';
};
