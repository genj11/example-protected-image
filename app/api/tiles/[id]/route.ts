import { type NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";

// =============================================================================
// GET /api/tiles/[id] - Get a specific tile image
// =============================================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const searchParams = request.nextUrl.searchParams;

  const imagePath = searchParams.get("image");
  const x = Number.parseInt(searchParams.get("x") || "0", 10);
  const y = Number.parseInt(searchParams.get("y") || "0", 10);
  const width = Number.parseInt(searchParams.get("w") || "64", 10);
  const height = Number.parseInt(searchParams.get("h") || "64", 10);
  const maxWidth = searchParams.get("maxWidth")
    ? Number.parseInt(searchParams.get("maxWidth") as string, 10)
    : undefined;

  if (!imagePath) {
    return NextResponse.json(
      { error: "image parameter required" },
      { status: 400 },
    );
  }

  // Validate id format (should be alphanumeric)
  if (!/^[a-z0-9]+$/i.test(id)) {
    return NextResponse.json({ error: "Invalid tile ID" }, { status: 400 });
  }

  try {
    // Resolve the image path (from public directory)
    const publicPath = path.join(process.cwd(), "public", imagePath);

    // Check if file exists
    await fs.access(publicPath);

    // Get original image metadata
    const image = sharp(publicPath);
    const metadata = await image.metadata();

    if (!metadata.width || !metadata.height) {
      return NextResponse.json({ error: "Invalid image" }, { status: 400 });
    }

    // Calculate scale factor if maxWidth is specified
    let scale = 1;
    if (maxWidth && metadata.width > maxWidth) {
      scale = maxWidth / metadata.width;
    }

    // Calculate source coordinates (in original image space)
    const srcX = Math.round(x / scale);
    const srcY = Math.round(y / scale);
    const srcWidth = Math.round(width / scale);
    const srcHeight = Math.round(height / scale);

    // Ensure we don't exceed image bounds
    const extractX = Math.max(0, Math.min(srcX, metadata.width - 1));
    const extractY = Math.max(0, Math.min(srcY, metadata.height - 1));
    const extractWidth = Math.min(srcWidth, metadata.width - extractX);
    const extractHeight = Math.min(srcHeight, metadata.height - extractY);

    // Extract the tile and resize to target dimensions
    const tileBuffer = await sharp(publicPath)
      .extract({
        left: extractX,
        top: extractY,
        width: extractWidth,
        height: extractHeight,
      })
      .resize(width, height, { fit: "fill" })
      .png()
      .toBuffer();

    // Return the tile as PNG
    return new NextResponse(new Uint8Array(tileBuffer), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "private, max-age=60",
        // Prevent easy identification of tiles
        "X-Tile-ID": id,
      },
    });
  } catch (error) {
    console.error("Error extracting tile:", error);
    return NextResponse.json(
      { error: "Failed to extract tile" },
      { status: 500 },
    );
  }
}
