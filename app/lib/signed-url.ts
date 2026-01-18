import crypto from "node:crypto";

// =============================================================================
// Signed URL Utilities
// =============================================================================

// Secret key for signing (in production, use environment variable)
const SECRET_KEY =
  process.env.IMAGE_SIGNING_SECRET || "dev-secret-key-change-in-production";

// Token expiry time in milliseconds (default: 30 seconds)
const TOKEN_EXPIRY_MS = 30 * 1000;

export interface SignedToken {
  image: string;
  expires: number;
  sessionId: string;
  signature: string;
}

/**
 * Generate HMAC signature for token data
 */
function generateSignature(data: string): string {
  return crypto.createHmac("sha256", SECRET_KEY).update(data).digest("hex");
}

/**
 * Create a signed token for image access
 */
export function createSignedToken(
  imagePath: string,
  sessionId: string,
): SignedToken {
  const expires = Date.now() + TOKEN_EXPIRY_MS;
  const data = `${imagePath}:${expires}:${sessionId}`;
  const signature = generateSignature(data);

  return {
    image: imagePath,
    expires,
    sessionId,
    signature,
  };
}

/**
 * Verify a signed token
 */
export function verifySignedToken(
  token: SignedToken,
  currentSessionId: string,
): { valid: boolean; error?: string } {
  // Check expiry
  if (Date.now() > token.expires) {
    return { valid: false, error: "Token expired" };
  }

  // Check session
  if (token.sessionId !== currentSessionId) {
    return { valid: false, error: "Session mismatch" };
  }

  // Verify signature
  const data = `${token.image}:${token.expires}:${token.sessionId}`;
  const expectedSignature = generateSignature(data);

  if (token.signature !== expectedSignature) {
    return { valid: false, error: "Invalid signature" };
  }

  return { valid: true };
}

/**
 * Encode token to URL-safe string
 */
export function encodeToken(token: SignedToken): string {
  return Buffer.from(JSON.stringify(token)).toString("base64url");
}

/**
 * Decode token from URL-safe string
 */
export function decodeToken(encoded: string): SignedToken | null {
  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString());
  } catch {
    return null;
  }
}
