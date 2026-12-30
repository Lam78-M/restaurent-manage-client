import crypto from "crypto";

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function getInternalSecret(): string {
  const secret = process.env.INTERNAL_API_SECRET || process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error("INTERNAL_API_SECRET or BETTER_AUTH_SECRET is required.");
  }
  return secret;
}

export function signInternalBridgeToken(payload: {
  sub: string;
  email: string;
  name: string;
  platformRole?: string;
}): string {
  const secret = getInternalSecret();
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + 60, // short-lived 60s token for server-to-server Express call
  };

  const headerPart = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadPart = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${headerPart}.${payloadPart}`;
  const sig = crypto.createHmac("sha256", secret).update(data).digest();
  return `${data}.${base64UrlEncode(sig)}`;
}
