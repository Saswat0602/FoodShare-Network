import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { UploadsService } from './uploads.service';
import { UploadFileDto } from './dto/upload-file.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

// Interface for authenticated request
interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

@ApiTags('Uploads')
@Controller('uploads')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('file')
  @Throttle({ upload: { limit: 100, ttl: 1000 } }) // 100 file uploads per second
  @ApiOperation({ summary: 'Upload a single file' })
  @ApiResponse({ status: 201, description: 'File uploaded successfully' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 20 * 1024 * 1024 }), // 20MB
          new FileTypeValidator({
            fileType: '.(jpg|jpeg|png|gif|pdf|doc|docx)',
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() uploadFileDto: UploadFileDto,
    @Request() req: AuthenticatedRequest,
  ) {
    uploadFileDto.userId = req.user.id;
    return this.uploadsService.uploadFile(file, uploadFileDto);
  }

  @Post('files')
  @Throttle({ upload: { limit: 50, ttl: 1000 } }) // 50 multiple file uploads per second
  @ApiOperation({ summary: 'Upload multiple files' })
  @ApiResponse({ status: 201, description: 'Files uploaded successfully' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files', 10)) // Max 10 files
  async uploadMultipleFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() uploadFileDto: UploadFileDto,
    @Request() req: AuthenticatedRequest,
  ) {
    uploadFileDto.userId = req.user.id;
    return this.uploadsService.uploadMultipleFiles(files, uploadFileDto);
  }

  @Post('image')
  @Throttle({ upload: { limit: 100, ttl: 1000 } }) // 100 image uploads per second
  @ApiOperation({ summary: 'Upload an image file' })
  @ApiResponse({ status: 201, description: 'Image uploaded successfully' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async uploadImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({ fileType: '.(jpg|jpeg|png|gif|webp)' }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() uploadFileDto: UploadFileDto,
    @Request() req: AuthenticatedRequest,
  ) {
    uploadFileDto.userId = req.user.id;
    return this.uploadsService.uploadImage(file, uploadFileDto);
  }

  @Post('document')
  @Throttle({ upload: { limit: 75, ttl: 1000 } }) // 75 document uploads per second
  @ApiOperation({ summary: 'Upload a document file' })
  @ApiResponse({ status: 201, description: 'Document uploaded successfully' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('document'))
  async uploadDocument(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 20 * 1024 * 1024 }), // 20MB
          new FileTypeValidator({ fileType: '.(pdf|doc|docx|xls|xlsx)' }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() uploadFileDto: UploadFileDto,
    @Request() req: AuthenticatedRequest,
  ) {
    uploadFileDto.userId = req.user.id;
    return this.uploadsService.uploadDocument(file, uploadFileDto);
  }

  @Get('entity/:entityType/:entityId')
  @ApiOperation({ summary: 'Get files by entity' })
  @ApiResponse({ status: 200, description: 'Files retrieved successfully' })
  async getFilesByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.uploadsService.getFilesByEntity(entityType, entityId);
  }

  @Get('file/:id')
  @ApiOperation({ summary: 'Get file by ID' })
  @ApiResponse({ status: 200, description: 'File retrieved successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async getFileById(@Param('id') id: string) {
    return this.uploadsService.getFileById(id);
  }

  @Delete('file/:id')
  @ApiOperation({ summary: 'Delete file' })
  @ApiResponse({ status: 200, description: 'File deleted successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async deleteFile(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.uploadsService.deleteFile(id, req.user.id);
  }

  @Get('file/:id/presigned-url')
  @ApiOperation({ summary: 'Generate presigned URL for file access' })
  @ApiResponse({
    status: 200,
    description: 'Presigned URL generated successfully',
  })
  async generatePresignedUrl(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() body: { expiresIn?: number },
  ) {
    return this.uploadsService.generatePresignedUrl(
      id,
      req.user.id,
      body.expiresIn,
    );
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get upload statistics' })
  @ApiResponse({ status: 200, description: 'Upload statistics retrieved' })
  async getUploadStats(@Request() req: AuthenticatedRequest) {
    return this.uploadsService.getUploadStats(req.user.id);
  }

  @Post('cleanup')
  @ApiOperation({ summary: 'Clean up orphaned files (admin only)' })
  @ApiResponse({ status: 200, description: 'Cleanup completed' })
  async cleanupOrphanedFiles() {
    return this.uploadsService.cleanupOrphanedFiles();
  }
}
