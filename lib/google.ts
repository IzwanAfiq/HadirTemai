import { createRemoteJWKSet, jwtVerify } from 'jose';

// Google's public keys. GOOGLE_CERTS_URL is only for local tests.
const jwks = createRemoteJWKSet(new URL(process.env.GOOGLE_CERTS_URL || 'https://www.googleapis.com/oauth2/v3/certs'));

/** Verifies a "Sign in with Google" ID token and returns the account's email (lowercase). */
export async function verifyGoogleIdToken(token: string): Promise<string> {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) throw new Error('GOOGLE_CLIENT_ID is not set');
  const { payload } = await jwtVerify(token, jwks, {
    audience,
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
  });
  if (payload.email_verified !== true || typeof payload.email !== 'string') throw new Error('Email not verified');
  return payload.email.toLowerCase();
}
