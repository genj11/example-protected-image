import { type NextRequest, NextResponse } from "next/server";
import { createSignedToken, encodeToken } from "@/app/lib/signed-url";
import { cookies } from "next/headers";

// =============================================================================
// GET /api/signed-image - Get a signed token for image access
// =============================================================================

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const imagePath = searchParams.get("image");

  if (!imagePath) {
    return NextResponse.json(
      { error: "image parameter required" },
      { status: 400 },
    );
  }

  // Get or create session ID from cookie
  const cookieStore = await cookies();
  let sessionId = cookieStore.get("image-session-id")?.value;

  if (!sessionId) {
    sessionId = crypto.randomUUID();
  }

  // Create signed token
  const token = createSignedToken(imagePath, sessionId);
  const encodedToken = encodeToken(token);

  // Create response with session cookie
  const response = NextResponse.json({
    token: encodedToken,
    expiresAt: token.expires,
    expiresIn: token.expires - Date.now(),
  });

  // Set session cookie if not exists
  response.cookies.set("image-session-id", sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24, // 24 hours
  });

  return response;
}
