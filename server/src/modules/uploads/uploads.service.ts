import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../shared/database/prisma.service';
import { UploadFileDto } from './dto/upload-file.dto';
import { ImageProcessorUtil } from '../../shared/utils/image-processor.util';
// import * as AWS from 'aws-sdk';
// import * as multer from 'multer'; // Unused import
import * as path from 'path';
import * as fs from 'fs';
import * as crypto from 'crypto';

// Temporary interface for S3 until AWS SDK is properly configured
interface S3Instance {
  upload: (params: any) => { promise: () => Promise<any> };
  deleteObject: (params: any) => { promise: () => Promise<any> };
  getSignedUrlPromise: (operation: string, params: any) => Promise<string>;
}

// Interface for uploaded file object
interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class UploadsService {
  // private s3: AWS.S3;
  private s3: S3Instance | null = null; // Properly typed S3 property
  private uploadDir!: string;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    this.initializeStorage();
  }

  private initializeStorage() {
    const storageType = this.configService.get('STORAGE_TYPE', 'local');

    if (storageType === 's3') {
      // this.s3 = new AWS.S3({
      //   accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
      //   secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY'),
      //   region: this.configService.get('AWS_REGION'),
      // });
    } else {
      this.uploadDir = this.configService.get('UPLOAD_DIR', './uploads');
      if (!fs.existsSync(this.uploadDir)) {
        fs.mkdirSync(this.uploadDir, { recursive: true });
      }
    }
  }

  async uploadFile(file: UploadedFile, uploadFileDto: UploadFileDto) {
    const { userId, entityType, entityId, fileType } = uploadFileDto;

    // Validate file type
    this.validateFileType(file, fileType);

    // Generate unique filename
    const filename = this.generateUniqueFilename(file.originalname);
    const filePath = `${entityType}/${entityId}/${filename}`;

    try {
      let fileUrl: string;

      if (this.s3) {
        // Upload to S3
        const bucket = this.configService.get('AWS_S3_BUCKET');
        if (!bucket) {
          throw new BadRequestException('AWS S3 bucket not configured');
        }

        const uploadResult = await this.s3
          .upload({
            Bucket: bucket,
            Key: filePath,
            Body: file.buffer,
            ContentType: file.mimetype,
            ACL: 'public-read',
          })
          .promise();

        fileUrl = uploadResult.Location;
      } else {
        // Upload to local storage
        const fullPath = path.join(this.uploadDir, filePath);
        const dir = path.dirname(fullPath);

        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(fullPath, file.buffer);
        fileUrl = `${this.configService.get('APP_URL')}/uploads/${filePath}`;
      }

      // Create file record in database
      const fileRecord = await this.prisma.uploadedFile.create({
        data: {
          userId,
          originalName: file.originalname,
          filename,
          url: fileUrl,
          mimeType: file.mimetype,
          size: file.size,
        },
      });

      return fileRecord;
    } catch (error: unknown) {
      throw new BadRequestException(
        `File upload failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async uploadMultipleFiles(files: any[], uploadFileDto: UploadFileDto) {
    const uploadPromises = files.map((file) =>
      this.uploadFile(file, uploadFileDto),
    );
    return Promise.all(uploadPromises);
  }

  async getFilesByEntity(entityType: string, entityId: string) {
    // Note: This method needs to be updated based on your specific requirements
    // since the UploadedFile model doesn't have entityType and entityId fields
    return this.prisma.uploadedFile.findMany({
      where: {
        userId: entityId, // Using userId as a fallback
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getFileById(fileId: string) {
    const file = await this.prisma.uploadedFile.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      throw new BadRequestException('File not found');
    }

    return file;
  }

  async deleteFile(fileId: string, userId: string) {
    const file = await this.prisma.uploadedFile.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      throw new BadRequestException('File not found');
    }

    if (file.userId !== userId) {
      throw new BadRequestException('You can only delete your own files');
    }

    try {
      // Delete from storage
      if (this.s3) {
        const bucket = this.configService.get('AWS_S3_BUCKET');
        if (!bucket) {
          throw new BadRequestException('AWS S3 bucket not configured');
        }

        await this.s3
          .deleteObject({
            Bucket: bucket,
            Key: file.filename, // Using filename instead of filePath
          })
          .promise();
      } else {
        const fullPath = path.join(this.uploadDir, file.filename);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }

      // Delete from database
      await this.prisma.uploadedFile.delete({
        where: { id: fileId },
      });

      return { message: 'File deleted successfully' };
    } catch (error: unknown) {
      throw new BadRequestException(
        `File deletion failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async generatePresignedUrl(
    fileId: string,
    userId: string,
    expiresIn: number = 3600,
  ) {
    const file = await this.getFileById(fileId);

    if (file.userId !== userId) {
      throw new BadRequestException('Access denied');
    }

    if (!this.s3) {
      throw new BadRequestException(
        'Presigned URLs are only available with S3 storage',
      );
    }

    const bucket = this.configService.get('AWS_S3_BUCKET');
    if (!bucket) {
      throw new BadRequestException('AWS S3 bucket not configured');
    }

    const presignedUrl = await this.s3.getSignedUrlPromise('getObject', {
      Bucket: bucket,
      Key: file.filename, // Using filename instead of filePath
      Expires: expiresIn,
    });

    return { presignedUrl };
  }

  async uploadImage(file: UploadedFile, uploadFileDto: UploadFileDto) {
    // Validate image file
    this.validateImageFile(file);

    // Process image (resize, compress, etc.) with Sharp
    const processedImages = await ImageProcessorUtil.processImage(file.buffer, {
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 85,
      format: 'webp',
      createThumbnail: true,
      thumbnailWidth: 300,
      thumbnailHeight: 300,
    });

    // Create a new file object with processed buffer
    const processedFile = {
      ...file,
      buffer: processedImages.main.buffer,
      size: processedImages.main.size,
      mimetype: processedImages.main.mimeType,
      originalname: file.originalname.replace(/\.[^.]+$/, '.webp'), // Change extension to webp
    };

    // Upload main image
    const mainFileRecord = await this.uploadFile(processedFile, uploadFileDto);

    // Upload thumbnail if generated
    let thumbnailUrl: string | undefined;
    if (processedImages.thumbnail) {
      const thumbnailFile = {
        ...file,
        buffer: processedImages.thumbnail.buffer,
        size: processedImages.thumbnail.size,
        mimetype: processedImages.thumbnail.mimeType,
        originalname: `thumb_${file.originalname.replace(/\.[^.]+$/, '.webp')}`,
      };

      const thumbnailRecord = await this.uploadFile(thumbnailFile, {
        ...uploadFileDto,
        fileType: 'image',
      });

      thumbnailUrl = thumbnailRecord.url;
    }

    // Update the file record with thumbnail URL
    if (thumbnailUrl) {
      await this.prisma.uploadedFile.update({
        where: { id: mainFileRecord.id },
        data: { thumbnailUrl },
      });
    }

    // Calculate compression savings
    const savings = ImageProcessorUtil.calculateCompressionSavings(
      file.size,
      processedImages.main.size,
    );

    return {
      ...mainFileRecord,
      thumbnailUrl,
      optimization: {
        originalSize: file.size,
        optimizedSize: processedImages.main.size,
        savedBytes: savings.savedBytes,
        savedPercentage: savings.savedPercentage,
        format: processedImages.main.format,
        dimensions: {
          width: processedImages.main.width,
          height: processedImages.main.height,
        },
      },
    };
  }

  async uploadDocument(file: UploadedFile, uploadFileDto: UploadFileDto) {
    // Validate document file
    this.validateDocumentFile(file);

    return this.uploadFile(file, uploadFileDto);
  }

  private validateFileType(file: UploadedFile, fileType: string) {
    const allowedTypes: Record<string, string[]> = {
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      document: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
      video: ['video/mp4', 'video/avi', 'video/mov'],
      audio: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
    };

    const allowedMimeTypes = allowedTypes[fileType] || [];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(`Invalid file type for ${fileType}`);
    }
  }

  private validateImageFile(file: UploadedFile) {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid image file type');
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new BadRequestException('Image file too large (max 10MB)');
    }
  }

  private validateDocumentFile(file: UploadedFile) {
    const allowedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid document file type');
    }

    const maxSize = 20 * 1024 * 1024; // 20MB
    if (file.size > maxSize) {
      throw new BadRequestException('Document file too large (max 20MB)');
    }
  }

  private generateUniqueFilename(originalName: string): string {
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const extension = path.extname(originalName);
    const nameWithoutExt = path.basename(originalName, extension);

    return `${nameWithoutExt}_${timestamp}_${randomString}${extension}`;
  }

  // Image processing is now handled by ImageProcessorUtil

  async getUploadStats(userId: string) {
    const stats = await this.prisma.uploadedFile.groupBy({
      by: ['mimeType'],
      where: { userId },
      _count: { mimeType: true },
      _sum: { size: true },
    });

    const totalFiles = await this.prisma.uploadedFile.count({
      where: { userId },
    });

    const totalSize = await this.prisma.uploadedFile.aggregate({
      where: { userId },
      _sum: { size: true },
    });

    return {
      totalFiles,
      totalSize: totalSize._sum.size || 0,
      byType: stats.reduce(
        (acc, stat) => {
          acc[stat.mimeType] = {
            count: stat._count.mimeType || 0,
            size: stat._sum.size || 0,
          };
          return acc;
        },
        {} as Record<string, { count: number; size: number }>,
      ),
    };
  }

  async cleanupOrphanedFiles() {
    // Find files that don't have associated users (orphaned files)
    const orphanedFiles = await this.prisma.uploadedFile.findMany({
      where: {
        userId: null,
      },
    });

    for (const file of orphanedFiles) {
      try {
        await this.deleteFile(file.id, file.userId || '');
      } catch (error: unknown) {
        console.error(`Failed to delete orphaned file ${file.id}:`, error);
      }
    }

    return { deletedCount: orphanedFiles.length };
  }
}
