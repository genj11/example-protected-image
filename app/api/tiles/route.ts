import { type NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";

// =============================================================================
// Types
// =============================================================================

interface TileMetadata {
  id: string;
  row: number;
  col: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TilesResponse {
  imageId: string;
  originalWidth: number;
  originalHeight: number;
  tileSize: number;
  rows: number;
  cols: number;
  tiles: TileMetadata[];
}

// =============================================================================
// GET /api/tiles - Get tile metadata for an image
// =============================================================================

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const imagePath = searchParams.get("image");
  const tileSize = Number.parseInt(searchParams.get("tileSize") || "64", 10);
  const maxWidth = searchParams.get("maxWidth")
    ? Number.parseInt(searchParams.get("maxWidth") as string, 10)
    : undefined;

  if (!imagePath) {
    return NextResponse.json(
      { error: "image parameter required" },
      { status: 400 },
    );
  }

  try {
    // Resolve the image path (from public directory)
    const publicPath = path.join(process.cwd(), "public", imagePath);

    // Check if file exists
    await fs.access(publicPath);

    // Get image metadata
    const metadata = await sharp(publicPath).metadata();
    if (!metadata.width || !metadata.height) {
      return NextResponse.json({ error: "Invalid image" }, { status: 400 });
    }

    // Calculate scaled dimensions if maxWidth is specified
    let scaledWidth = metadata.width;
    let scaledHeight = metadata.height;

    if (maxWidth && metadata.width > maxWidth) {
      const ratio = maxWidth / metadata.width;
      scaledWidth = maxWidth;
      scaledHeight = Math.round(metadata.height * ratio);
    }

    // Calculate tile grid
    const cols = Math.ceil(scaledWidth / tileSize);
    const rows = Math.ceil(scaledHeight / tileSize);

    // Generate tile metadata with randomized IDs
    const tiles: TileMetadata[] = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * tileSize;
        const y = row * tileSize;
        const width = Math.min(tileSize, scaledWidth - x);
        const height = Math.min(tileSize, scaledHeight - y);

        tiles.push({
          id: `${Math.random().toString(36).slice(2, 10)}`,
          row,
          col,
          x,
          y,
          width,
          height,
        });
      }
    }

    // Shuffle tiles for random load order
    const shuffledTiles = [...tiles].sort(() => Math.random() - 0.5);

    // Generate a unique image ID for this request
    const imageId = Math.random().toString(36).slice(2, 12);

    const response: TilesResponse = {
      imageId,
      originalWidth: scaledWidth,
      originalHeight: scaledHeight,
      tileSize,
      rows,
      cols,
      tiles: shuffledTiles,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error processing image:", error);
    return NextResponse.json(
      { error: "Failed to process image" },
      { status: 500 },
    );
  }
}
