/**
 * Centralized utility for handling authentication headers and tokens.
 */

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
    try {
      // Basic JWT decoding (the payload is the middle part)
      const payloadBase64 = token.split('.')[1];
      if (payloadBase64) {
        const decodedPayload = JSON.parse(atob(payloadBase64));
        if (decodedPayload.role) {
          return decodedPayload.role;
        }
      }
    } catch (e) {
      console.warn('Failed to parse token payload:', e);
    }
  }

  return import.meta.env.VITE_MOCK_ROLE || 'senator';
};
