import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

/**
 * Verifies a Google Identity Services ID token (the `credential` from the
 * "Sign in with Google" button) against Google's published signing keys.
 * No extra dependency: keys are fetched as JWKs and cached.
 */
const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
let cache: { keys: Record<string, crypto.KeyObject>; expires: number } | null = null;

async function getKeys(): Promise<Record<string, crypto.KeyObject>> {
  if (cache && cache.expires > Date.now()) return cache.keys;
  const res = await fetch(JWKS_URL);
  if (!res.ok) throw new Error('Could not load Google signing keys');
  const body = (await res.json()) as { keys: (crypto.JsonWebKey & { kid: string })[] };
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') || '')?.[1] ?? 3600);
  const keys: Record<string, crypto.KeyObject> = {};
  for (const k of body.keys) keys[k.kid] = crypto.createPublicKey({ key: k, format: 'jwk' });
  cache = { keys, expires: Date.now() + maxAge * 1000 };
  return keys;
}

export interface GoogleIdentity {
  sub: string;
  email: string;
  emailVerified: boolean;
  name?: string;
  picture?: string;
}

export function googleClientId() {
  return process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
}

export async function verifyGoogleIdToken(idToken: string): Promise<GoogleIdentity> {
  const clientId = googleClientId();
  if (!clientId) throw new Error('Google sign-in is not configured');

  const decoded = jwt.decode(idToken, { complete: true });
  const kid = decoded && typeof decoded === 'object' ? decoded.header.kid : undefined;
  if (!kid) throw new Error('Malformed Google token');

  let keys = await getKeys();
  if (!keys[kid]) {
    cache = null; // Google rotated keys — refetch once.
    keys = await getKeys();
  }
  const key = keys[kid];
  if (!key) throw new Error('Unknown Google signing key');

  const payload = jwt.verify(idToken, key, {
    algorithms: ['RS256'],
    audience: clientId,
    issuer: ['accounts.google.com', 'https://accounts.google.com'],
  }) as jwt.JwtPayload;

  if (!payload.sub || !payload.email) throw new Error('Google token is missing email');
  return {
    sub: payload.sub,
    email: String(payload.email).toLowerCase(),
    emailVerified: payload.email_verified === true || payload.email_verified === 'true',
    name: payload.name as string | undefined,
    picture: payload.picture as string | undefined,
  };
}
