import crypto from 'crypto';

const getSecret = () =>
  process.env.AUTH_TOKEN_SECRET ||
  process.env.MICROSOFT_GRAPH_CLIENT_SECRET ||
  'students-senate-portal-dev-secret';

const base64UrlEncode = (value) => Buffer.from(value).toString('base64url');

const base64UrlDecode = (value) => Buffer.from(value, 'base64url').toString('utf8');

export const signAuthToken = (payload, expiresInSeconds = 60 * 60 * 24 * 7) => {
  const issuedAt = Math.floor(Date.now() / 1000);
  const tokenPayload = {
    ...payload,
    iat: issuedAt,
    exp: issuedAt + expiresInSeconds,
  };

  const encodedPayload = base64UrlEncode(JSON.stringify(tokenPayload));
  const signature = crypto
    .createHmac('sha256', getSecret())
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
};

export const verifyAuthToken = (token) => {
  if (!token || typeof token !== 'string') {
    throw new Error('Missing auth token');
  }

  const [encodedPayload, signature] = token.split('.');
  if (!encodedPayload || !signature) {
    throw new Error('Invalid auth token format');
  }

  const expectedSignature = crypto
    .createHmac('sha256', getSecret())
    .update(encodedPayload)
    .digest('base64url');

  if (signature.length !== expectedSignature.length) {
    throw new Error('Invalid auth token signature');
  }

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    throw new Error('Invalid auth token signature');
  }

  const payload = JSON.parse(base64UrlDecode(encodedPayload));
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Auth token expired');
  }

  return payload;
};