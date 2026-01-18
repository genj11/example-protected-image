import { type NextRequest, NextResponse } from "next/server";
import { decodeToken, verifySignedToken } from "@/app/lib/signed-url";
import { cookies } from "next/headers";
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";

// =============================================================================
// GET /api/signed-image/[token] - Serve image with valid signed token
// =============================================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token: encodedToken } = await params;
  const searchParams = request.nextUrl.searchParams;
  const maxWidth = searchParams.get("maxWidth")
    ? Number.parseInt(searchParams.get("maxWidth") as string, 10)
    : undefined;

  // Decode and verify token
  const token = decodeToken(encodedToken);
  if (!token) {
    return NextResponse.json(
      { error: "Invalid token format" },
      { status: 400 },
    );
  }

  // Get session ID from cookie
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("image-session-id")?.value;

  if (!sessionId) {
    return NextResponse.json({ error: "No session" }, { status: 401 });
  }

  // Verify token
  const verification = verifySignedToken(token, sessionId);
  if (!verification.valid) {
    return NextResponse.json({ error: verification.error }, { status: 403 });
  }

  try {
    // Resolve the image path (from public directory)
    const publicPath = path.join(process.cwd(), "public", token.image);

    // Security check: prevent path traversal
    const normalizedPath = path.normalize(publicPath);
    const publicDir = path.join(process.cwd(), "public");
    if (!normalizedPath.startsWith(publicDir)) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }

    // Check if file exists
    await fs.access(publicPath);

    // Process image with sharp
    let imageProcessor = sharp(publicPath);

    // Apply maxWidth if specified
    if (maxWidth) {
      const metadata = await sharp(publicPath).metadata();
      if (metadata.width && metadata.width > maxWidth) {
        imageProcessor = imageProcessor.resize(maxWidth, undefined, {
          withoutEnlargement: true,
        });
      }
    }

    // Convert to PNG for consistency
    const imageBuffer = await imageProcessor.png().toBuffer();

    return new NextResponse(new Uint8Array(imageBuffer), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });
  } catch (error) {
    console.error("Error serving signed image:", error);
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
}
