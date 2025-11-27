import sharp from "sharp";
import { Quadrant } from "./types";

interface CropRegion {
  left: number;
  top: number;
  width: number;
  height: number;
}

function getQuadrantRegion(
  imageWidth: number,
  imageHeight: number,
  quadrant: Quadrant
): CropRegion {
  const halfWidth = Math.floor(imageWidth / 2);
  const halfHeight = Math.floor(imageHeight / 2);

  switch (quadrant) {
    case "TOP_LEFT":
      return { left: 0, top: 0, width: halfWidth, height: halfHeight };
    case "TOP_RIGHT":
      return { left: halfWidth, top: 0, width: halfWidth, height: halfHeight };
    case "BOTTOM_LEFT":
      return { left: 0, top: halfHeight, width: halfWidth, height: halfHeight };
    case "BOTTOM_RIGHT":
      return {
        left: halfWidth,
        top: halfHeight,
        width: halfWidth,
        height: halfHeight,
      };
  }
}

export async function cropQuadrant(
  imageBuffer: Buffer,
  quadrant: Quadrant
): Promise<Buffer> {
  const image = sharp(imageBuffer);
  const metadata = await image.metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error("Could not get image dimensions");
  }

  const region = getQuadrantRegion(metadata.width, metadata.height, quadrant);

  const croppedBuffer = await image
    .extract({
      left: region.left,
      top: region.top,
      width: region.width,
      height: region.height,
    })
    .png()
    .toBuffer();

  return croppedBuffer;
}

export async function getImageDimensions(
  imageBuffer: Buffer
): Promise<{ width: number; height: number }> {
  const metadata = await sharp(imageBuffer).metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error("Could not get image dimensions");
  }

  return { width: metadata.width, height: metadata.height };
}
