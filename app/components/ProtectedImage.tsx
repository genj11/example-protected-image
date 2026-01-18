"use client";

import { useEffect, useRef, useState, useCallback } from "react";

// =============================================================================
// Types
// =============================================================================

export type ProtectionMode =
  | "img"
  | "canvas"
  | "tiles"
  | "watermark"
  | "signed";

export interface ProtectedImageProps {
  src: string;
  alt: string;
  maxWidth?: number;
  mode: ProtectionMode;
  // Step 4: Watermark options
  watermarkText?: string;
  // Step 3: Tiles options
  tileSize?: number;
}

// =============================================================================
// Step 1: Basic Protection Handlers (素人対策)
// =============================================================================

function useBasicProtection(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    const preventContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    const preventDragStart = (e: DragEvent) => {
      e.preventDefault();
      return false;
    };

    // Touch devices: prevent long-press context menu
    const preventTouchCallout = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", preventContextMenu);
    document.addEventListener("dragstart", preventDragStart);
    document.addEventListener("touchstart", preventTouchCallout, {
      passive: false,
    });

    return () => {
      document.removeEventListener("contextmenu", preventContextMenu);
      document.removeEventListener("dragstart", preventDragStart);
      document.removeEventListener("touchstart", preventTouchCallout);
    };
  }, [enabled]);
}

// =============================================================================
// Mode: img (Step 0 - Basic <img> tag, no protection)
// =============================================================================

function ImageModeRenderer({
  src,
  alt,
  maxWidth,
}: Omit<ProtectedImageProps, "mode">) {
  return (
    <img
      src={src}
      alt={alt}
      className="h-auto"
      style={{ maxWidth: maxWidth ? `${maxWidth}px` : "100%" }}
      draggable={false}
    />
  );
}

// =============================================================================
// Mode: canvas (Step 2 - Canvas rendering, no <img> in DOM)
// =============================================================================

function CanvasModeRenderer({
  src,
  maxWidth,
}: Omit<ProtectedImageProps, "mode" | "alt">) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 300, height: 200 });
  const bitmapRef = useRef<ImageBitmap | null>(null);

  // Effect to fetch and create bitmap
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetch(src, { cache: "no-cache" })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return null;
        return createImageBitmap(blob);
      })
      .then((bitmap) => {
        if (cancelled || !bitmap) return;

        bitmapRef.current = bitmap;

        // Calculate dimensions maintaining aspect ratio
        let width = bitmap.width;
        let height = bitmap.height;

        if (maxWidth && width > maxWidth) {
          const ratio = maxWidth / width;
          width = maxWidth;
          height = Math.round(bitmap.height * ratio);
        }

        setDimensions({ width, height });
        setLoading(false);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Canvas image load error:", err);
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src, maxWidth]);

  // Effect to draw bitmap to canvas when dimensions are ready
  useEffect(() => {
    const canvas = canvasRef.current;
    const bitmap = bitmapRef.current;

    if (!canvas || !bitmap || loading) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Canvas not supported");
      return;
    }

    // Set canvas dimensions directly on element
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    // Draw image
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);
    ctx.drawImage(bitmap, 0, 0, dimensions.width, dimensions.height);
  }, [dimensions, loading]);

  return (
    <div
      className="relative"
      style={{ minWidth: dimensions.width, minHeight: dimensions.height }}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800">
          <span className="text-zinc-500">Loading...</span>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-100 dark:bg-red-900">
          <span className="text-red-500">{error}</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="max-w-full h-auto block"
        style={{ userSelect: "none", WebkitUserSelect: "none" }}
      />
    </div>
  );
}

// =============================================================================
// Mode: tiles (Step 3 - Tiled image loading from server API)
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

function TilesModeRenderer({
  src,
  maxWidth,
  tileSize = 64,
}: Omit<ProtectedImageProps, "mode" | "alt">) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Canvas not supported");
      return;
    }

    let cancelled = false;

    setLoading(true);
    setError(null);
    setProgress(0);

    // Build API URL for tile metadata
    const metadataUrl = new URL("/api/tiles", window.location.origin);
    metadataUrl.searchParams.set("image", src);
    metadataUrl.searchParams.set("tileSize", tileSize.toString());
    if (maxWidth) {
      metadataUrl.searchParams.set("maxWidth", maxWidth.toString());
    }

    // Fetch tile metadata from server
    fetch(metadataUrl.toString())
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch tile metadata");
        return res.json() as Promise<TilesResponse>;
      })
      .then(async (metadata) => {
        if (cancelled) return;

        const { originalWidth, originalHeight, tiles } = metadata;

        setDimensions({ width: originalWidth, height: originalHeight });
        canvas.width = originalWidth;
        canvas.height = originalHeight;

        // Load each tile from the server API
        for (let i = 0; i < tiles.length; i++) {
          if (cancelled) return;

          const tile = tiles[i];

          // Build tile URL with random-looking ID
          const tileUrl = new URL(
            `/api/tiles/${tile.id}`,
            window.location.origin,
          );
          tileUrl.searchParams.set("image", src);
          tileUrl.searchParams.set("x", tile.x.toString());
          tileUrl.searchParams.set("y", tile.y.toString());
          tileUrl.searchParams.set("w", tile.width.toString());
          tileUrl.searchParams.set("h", tile.height.toString());
          if (maxWidth) {
            tileUrl.searchParams.set("maxWidth", maxWidth.toString());
          }

          try {
            // Fetch individual tile
            const tileRes = await fetch(tileUrl.toString());
            if (!tileRes.ok) throw new Error(`Failed to fetch tile ${tile.id}`);

            const tileBlob = await tileRes.blob();
            const tileBitmap = await createImageBitmap(tileBlob);

            // Draw tile to canvas
            ctx.drawImage(tileBitmap, tile.x, tile.y, tile.width, tile.height);

            setProgress(Math.round(((i + 1) / tiles.length) * 100));
          } catch (tileError) {
            console.error(`Error loading tile ${tile.id}:`, tileError);
            // Continue with other tiles even if one fails
          }
        }

        if (!cancelled) {
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src, maxWidth, tileSize]);

  return (
    <div className="relative">
      {loading && (
        <div className="absolute top-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-sm z-10">
          Loading tiles: {progress}%
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-100 dark:bg-red-900">
          <span className="text-red-500">{error}</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="max-w-full h-auto"
        style={{ userSelect: "none", WebkitUserSelect: "none" }}
      />
    </div>
  );
}

// =============================================================================
// Mode: watermark (Step 4 - Dynamic watermark overlay)
// =============================================================================

function WatermarkModeRenderer({
  src,
  maxWidth,
  watermarkText = "USER-ID-12345",
}: Omit<ProtectedImageProps, "mode" | "alt">) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 300, height: 200 });
  const animationRef = useRef<number>(0);
  const bitmapRef = useRef<ImageBitmap | null>(null);
  const dimensionsRef = useRef({ width: 300, height: 200 });

  const drawWatermark = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      time: number,
      width: number,
      height: number,
    ) => {
      // Dynamic position based on time
      const period = 10000; // 10 seconds for full cycle
      const phase = (time % period) / period;

      // Multiple watermark positions that slowly move
      const positions = [
        {
          x: width * 0.2 + Math.sin(phase * Math.PI * 2) * 50,
          y: height * 0.3 + Math.cos(phase * Math.PI * 2) * 30,
        },
        {
          x: width * 0.7 + Math.cos(phase * Math.PI * 2) * 40,
          y: height * 0.5 + Math.sin(phase * Math.PI * 2) * 25,
        },
        {
          x: width * 0.4 + Math.sin((phase + 0.5) * Math.PI * 2) * 35,
          y: height * 0.8 + Math.cos((phase + 0.5) * Math.PI * 2) * 20,
        },
      ];

      ctx.save();
      ctx.font = "bold 16px Arial";

      for (const pos of positions) {
        // Varying opacity
        const opacity = 0.3 + Math.sin(phase * Math.PI * 4) * 0.1;

        // Subtle rotation
        const rotation = Math.sin(phase * Math.PI * 2) * 0.1;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(rotation);

        // Shadow for visibility on any background
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.shadowBlur = 2;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        // Semi-transparent white text
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.fillText(watermarkText, 0, 0);

        // Outline for extra visibility
        ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.5})`;
        ctx.lineWidth = 0.5;
        ctx.strokeText(watermarkText, 0, 0);

        ctx.restore();
      }

      ctx.restore();
    },
    [watermarkText],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Canvas not supported");
      return;
    }

    let cancelled = false;

    setLoading(true);
    setError(null);

    fetch(src, { cache: "no-cache" })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return null;
        return createImageBitmap(blob);
      })
      .then((loadedBitmap) => {
        if (cancelled || !loadedBitmap) return;

        bitmapRef.current = loadedBitmap;

        // Calculate dimensions maintaining aspect ratio
        let width = loadedBitmap.width;
        let height = loadedBitmap.height;

        if (maxWidth && width > maxWidth) {
          const ratio = maxWidth / width;
          width = maxWidth;
          height = Math.round(loadedBitmap.height * ratio);
        }

        dimensionsRef.current = { width, height };
        setDimensions({ width, height });
        canvas.width = width;
        canvas.height = height;
        setLoading(false);

        // Animation loop for dynamic watermark
        const animate = (time: number) => {
          if (!bitmapRef.current || cancelled) return;

          const { width: w, height: h } = dimensionsRef.current;
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(bitmapRef.current, 0, 0, w, h);
          drawWatermark(ctx, time, w, h);

          animationRef.current = requestAnimationFrame(animate);
        };

        animationRef.current = requestAnimationFrame(animate);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Watermark image load error:", err);
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [src, maxWidth, drawWatermark]);

  return (
    <div
      className="relative"
      style={{
        minWidth: dimensions.width || 300,
        minHeight: dimensions.height || 200,
      }}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800">
          <span className="text-zinc-500">Loading...</span>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-100 dark:bg-red-900">
          <span className="text-red-500">{error}</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="max-w-full h-auto block"
        style={{ userSelect: "none", WebkitUserSelect: "none" }}
      />
    </div>
  );
}

// =============================================================================
// Mode: signed (Step 5 - Short-lived signed URL with session validation)
// =============================================================================

interface SignedTokenResponse {
  token: string;
  expiresAt: number;
  expiresIn: number;
}

function SignedModeRenderer({
  src,
  maxWidth,
}: Omit<ProtectedImageProps, "mode" | "alt">) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 300, height: 200 });
  const [tokenInfo, setTokenInfo] = useState<{ expiresIn: number } | null>(
    null,
  );
  const bitmapRef = useRef<ImageBitmap | null>(null);

  // Effect to fetch signed token and load image
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    // Step 1: Get signed token from API
    const tokenUrl = new URL("/api/signed-image", window.location.origin);
    tokenUrl.searchParams.set("image", src);

    fetch(tokenUrl.toString(), { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to get signed token");
        return res.json() as Promise<SignedTokenResponse>;
      })
      .then((tokenData) => {
        if (cancelled) return null;

        setTokenInfo({ expiresIn: tokenData.expiresIn });

        // Step 2: Fetch image using signed token
        const imageUrl = new URL(
          `/api/signed-image/${tokenData.token}`,
          window.location.origin,
        );
        if (maxWidth) {
          imageUrl.searchParams.set("maxWidth", maxWidth.toString());
        }

        return fetch(imageUrl.toString(), {
          credentials: "include",
          cache: "no-store",
        });
      })
      .then((res) => {
        if (!res || cancelled) return null;
        if (!res.ok) throw new Error(`Image fetch failed: ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (!blob || cancelled) return null;
        return createImageBitmap(blob);
      })
      .then((bitmap) => {
        if (cancelled || !bitmap) return;

        bitmapRef.current = bitmap;

        // Calculate dimensions maintaining aspect ratio
        let width = bitmap.width;
        let height = bitmap.height;

        if (maxWidth && width > maxWidth) {
          const ratio = maxWidth / width;
          width = maxWidth;
          height = Math.round(bitmap.height * ratio);
        }

        setDimensions({ width, height });
        setLoading(false);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Signed image load error:", err);
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src, maxWidth]);

  // Effect to draw bitmap to canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const bitmap = bitmapRef.current;

    if (!canvas || !bitmap || loading) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setError("Canvas not supported");
      return;
    }

    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    ctx.clearRect(0, 0, dimensions.width, dimensions.height);
    ctx.drawImage(bitmap, 0, 0, dimensions.width, dimensions.height);
  }, [dimensions, loading]);

  return (
    <div
      className="relative"
      style={{ minWidth: dimensions.width, minHeight: dimensions.height }}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800">
          <span className="text-zinc-500">Loading (signed)...</span>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-100 dark:bg-red-900">
          <span className="text-red-500">{error}</span>
        </div>
      )}
      {tokenInfo && !loading && (
        <div className="absolute top-2 right-2 bg-green-600/80 text-white px-2 py-1 rounded text-xs z-10">
          Token valid (expires in {Math.round(tokenInfo.expiresIn / 1000)}s)
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="max-w-full h-auto block"
        style={{ userSelect: "none", WebkitUserSelect: "none" }}
      />
    </div>
  );
}

// =============================================================================
// Main Component
// =============================================================================

export function ProtectedImage({
  src,
  alt,
  maxWidth,
  mode,
  watermarkText,
  tileSize,
}: ProtectedImageProps) {
  // Enable basic protection for all modes except "img"
  useBasicProtection(mode !== "img");

  const containerStyle = {
    userSelect: "none" as const,
    WebkitUserSelect: "none" as const,
    WebkitTouchCallout: "none" as const,
    MozUserSelect: "none" as const,
    msUserSelect: "none" as const,
  };

  return (
    <div style={mode !== "img" ? containerStyle : undefined}>
      {mode === "img" && (
        <ImageModeRenderer src={src} alt={alt} maxWidth={maxWidth} />
      )}
      {mode === "canvas" && (
        <CanvasModeRenderer src={src} maxWidth={maxWidth} />
      )}
      {mode === "tiles" && (
        <TilesModeRenderer src={src} maxWidth={maxWidth} tileSize={tileSize} />
      )}
      {mode === "watermark" && (
        <WatermarkModeRenderer
          src={src}
          maxWidth={maxWidth}
          watermarkText={watermarkText}
        />
      )}
      {mode === "signed" && (
        <SignedModeRenderer src={src} maxWidth={maxWidth} />
      )}
    </div>
  );
}

export default ProtectedImage;
