import sharp from 'sharp';
import { BadRequestException } from '@nestjs/common';

export interface ImageProcessingOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
  createThumbnail?: boolean;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
}

export interface ProcessedImage {
  buffer: Buffer;
  mimeType: string;
  size: number;
  width: number;
  height: number;
  format: string;
}

export interface ProcessedImageResult {
  main: ProcessedImage;
  thumbnail?: ProcessedImage;
}

export class ImageProcessorUtil {
  /**
   * Process and optimize an image
   */
  static async processImage(
    buffer: Buffer,
    options: ImageProcessingOptions = {},
  ): Promise<ProcessedImageResult> {
    const {
      maxWidth = 1920,
      maxHeight = 1080,
      quality = 85,
      format = 'webp',
      createThumbnail = true,
      thumbnailWidth = 300,
      thumbnailHeight = 300,
    } = options;

    try {
      // Get image metadata
      const metadata = await sharp(buffer).metadata();

      if (!metadata.format) {
        throw new BadRequestException('Unable to determine image format');
      }

      // Process main image
      let mainImage = sharp(buffer);

      // Resize if needed (maintain aspect ratio)
      if (
        metadata.width &&
        metadata.height &&
        (metadata.width > maxWidth || metadata.height > maxHeight)
      ) {
        mainImage = mainImage.resize(maxWidth, maxHeight, {
          fit: 'inside',
          withoutEnlargement: true,
        });
      }

      // Convert to optimal format
      const mainBuffer = await this.convertToFormat(mainImage, format, quality);
      const mainMetadata = await sharp(mainBuffer).metadata();

      const result: ProcessedImageResult = {
        main: {
          buffer: mainBuffer,
          mimeType: `image/${format}`,
          size: mainBuffer.length,
          width: mainMetadata.width || 0,
          height: mainMetadata.height || 0,
          format,
        },
      };

      // Create thumbnail if requested
      if (createThumbnail) {
        const thumbnailBuffer = await this.createThumbnail(
          buffer,
          thumbnailWidth,
          thumbnailHeight,
          format,
          quality,
        );
        const thumbnailMetadata = await sharp(thumbnailBuffer).metadata();

        result.thumbnail = {
          buffer: thumbnailBuffer,
          mimeType: `image/${format}`,
          size: thumbnailBuffer.length,
          width: thumbnailMetadata.width || 0,
          height: thumbnailMetadata.height || 0,
          format,
        };
      }

      return result;
    } catch (error: unknown) {
      throw new BadRequestException(
        `Image processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Create a thumbnail from an image buffer
   */
  static async createThumbnail(
    buffer: Buffer,
    width: number = 300,
    height: number = 300,
    format: 'jpeg' | 'png' | 'webp' = 'webp',
    quality: number = 80,
  ): Promise<Buffer> {
    try {
      const thumbnail = sharp(buffer).resize(width, height, {
        fit: 'cover',
        position: 'center',
      });

      return await this.convertToFormat(thumbnail, format, quality);
    } catch (error: unknown) {
      throw new BadRequestException(
        `Thumbnail creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Convert image to specified format with compression
   */
  private static async convertToFormat(
    image: sharp.Sharp,
    format: 'jpeg' | 'png' | 'webp',
    quality: number,
  ): Promise<Buffer> {
    switch (format) {
      case 'jpeg':
        return await image
          .jpeg({
            quality,
            progressive: true,
            mozjpeg: true,
          })
          .toBuffer();

      case 'png':
        return await image
          .png({
            quality,
            compressionLevel: 9,
            adaptiveFiltering: true,
          })
          .toBuffer();

      case 'webp':
        return await image
          .webp({
            quality,
            effort: 6,
          })
          .toBuffer();

      default:
        throw new BadRequestException(`Unsupported format: ${format as any}`);
    }
  }

  /**
   * Create multiple sizes of an image (for responsive images)
   */
  static async createResponsiveImages(
    buffer: Buffer,
    sizes: number[] = [640, 750, 828, 1080, 1200, 1920],
    format: 'jpeg' | 'png' | 'webp' = 'webp',
    quality: number = 85,
  ): Promise<Map<number, ProcessedImage>> {
    const images = new Map<number, ProcessedImage>();

    for (const width of sizes) {
      try {
        const resized = sharp(buffer).resize(width, null, {
          fit: 'inside',
          withoutEnlargement: true,
        });

        const resultBuffer = await this.convertToFormat(
          resized,
          format,
          quality,
        );
        const metadata = await sharp(resultBuffer).metadata();

        images.set(width, {
          buffer: resultBuffer,
          mimeType: `image/${format}`,
          size: resultBuffer.length,
          width: metadata.width || 0,
          height: metadata.height || 0,
          format,
        });
      } catch (error: unknown) {
        console.error(`Failed to create ${width}px image:`, error);
      }
    }

    return images;
  }

  /**
   * Optimize image without resizing
   */
  static async optimizeImage(
    buffer: Buffer,
    quality: number = 85,
  ): Promise<Buffer> {
    try {
      const metadata = await sharp(buffer).metadata();
      const format = metadata.format;

      const image = sharp(buffer);

      switch (format) {
        case 'jpeg':
        case 'jpg':
          return await image
            .jpeg({
              quality,
              progressive: true,
              mozjpeg: true,
            })
            .toBuffer();

        case 'png':
          return await image
            .png({
              quality,
              compressionLevel: 9,
              adaptiveFiltering: true,
            })
            .toBuffer();

        case 'webp':
          return await image
            .webp({
              quality,
              effort: 6,
            })
            .toBuffer();

        default:
          // For unsupported formats, convert to webp
          return await image
            .webp({
              quality,
              effort: 6,
            })
            .toBuffer();
      }
    } catch (error: unknown) {
      throw new BadRequestException(
        `Image optimization failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Get image metadata
   */
  static async getImageMetadata(buffer: Buffer): Promise<sharp.Metadata> {
    try {
      return await sharp(buffer).metadata();
    } catch (error: unknown) {
      throw new BadRequestException(
        `Failed to read image metadata: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Validate image dimensions
   */
  static async validateImageDimensions(
    buffer: Buffer,
    minWidth?: number,
    minHeight?: number,
    maxWidth?: number,
    maxHeight?: number,
  ): Promise<boolean> {
    const metadata = await this.getImageMetadata(buffer);

    if (!metadata.width || !metadata.height) {
      throw new BadRequestException('Unable to determine image dimensions');
    }

    if (minWidth && metadata.width < minWidth) {
      throw new BadRequestException(
        `Image width must be at least ${minWidth}px`,
      );
    }

    if (minHeight && metadata.height < minHeight) {
      throw new BadRequestException(
        `Image height must be at least ${minHeight}px`,
      );
    }

    if (maxWidth && metadata.width > maxWidth) {
      throw new BadRequestException(
        `Image width must not exceed ${maxWidth}px`,
      );
    }

    if (maxHeight && metadata.height > maxHeight) {
      throw new BadRequestException(
        `Image height must not exceed ${maxHeight}px`,
      );
    }

    return true;
  }

  /**
   * Calculate compression savings
   */
  static calculateCompressionSavings(
    originalSize: number,
    compressedSize: number,
  ): {
    savedBytes: number;
    savedPercentage: number;
  } {
    const savedBytes = originalSize - compressedSize;
    const savedPercentage = (savedBytes / originalSize) * 100;

    return {
      savedBytes,
      savedPercentage: Math.round(savedPercentage * 100) / 100,
    };
  }
}
