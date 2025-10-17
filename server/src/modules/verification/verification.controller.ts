import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../../shared/types/request.types';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { VerificationService } from './verification.service';
import { CreateVerificationDocumentDto } from './dto/create-verification-document.dto';
import { UpdateVerificationStatusDto } from './dto/update-verification-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Verification')
@Controller('verification')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post('document')
  @ApiOperation({ summary: 'Submit verification document' })
  @ApiResponse({
    status: 201,
    description: 'Verification document submitted successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async submitVerificationDocument(
    @Request() req: AuthenticatedRequest,
    @Body() createVerificationDocumentDto: CreateVerificationDocumentDto,
  ) {
    return this.verificationService.submitVerificationDocument(
      req.user.id,
      createVerificationDocumentDto,
    );
  }

  @Get('documents')
  @ApiOperation({ summary: 'Get user verification documents' })
  @ApiResponse({
    status: 200,
    description: 'Verification documents retrieved successfully',
  })
  async getVerificationDocuments(@Request() req: AuthenticatedRequest) {
    return this.verificationService.getVerificationDocuments(req.user.id);
  }

  @Get('status')
  @ApiOperation({ summary: 'Check user verification status' })
  @ApiResponse({
    status: 200,
    description: 'Verification status retrieved successfully',
  })
  async checkUserVerificationStatus(@Request() req: AuthenticatedRequest) {
    return this.verificationService.checkUserVerificationStatus(req.user.id);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get verification history' })
  @ApiResponse({
    status: 200,
    description: 'Verification history retrieved successfully',
  })
  async getVerificationHistory(@Request() req: AuthenticatedRequest) {
    return this.verificationService.getVerificationHistory(req.user.id);
  }

  @Get('pending')
  @ApiOperation({ summary: 'Get pending verifications (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Pending verifications retrieved successfully',
  })
  async getPendingVerifications(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('documentType') documentType?: string,
  ) {
    return this.verificationService.getPendingVerifications({
      page,
      limit,
      documentType,
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get verification statistics (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Verification statistics retrieved successfully',
  })
  async getVerificationStats() {
    return this.verificationService.getVerificationStats();
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get verification trends (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Verification trends retrieved successfully',
  })
  async getVerificationTrends(@Query('days') days?: number) {
    return this.verificationService.getVerificationTrends(days);
  }

  @Get('document/:id')
  @ApiOperation({ summary: 'Get verification document by ID' })
  @ApiResponse({
    status: 200,
    description: 'Verification document retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Verification document not found' })
  async getVerificationDocumentById(@Param('id') id: string) {
    return this.verificationService.getVerificationDocumentById(id);
  }

  @Put('document/:id/status')
  @ApiOperation({ summary: 'Update verification document status (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Verification status updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Verification document not found' })
  async updateVerificationStatus(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() updateVerificationStatusDto: UpdateVerificationStatusDto,
  ) {
    return this.verificationService.updateVerificationStatus(
      id,
      req.user.id,
      updateVerificationStatusDto,
    );
  }

  @Put('bulk-update')
  @ApiOperation({ summary: 'Bulk update verification status (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Verification statuses updated successfully',
  })
  async bulkUpdateVerificationStatus(
    @Request() req: AuthenticatedRequest,
    @Body()
    body: { documentIds: string[]; status: string; reviewNotes?: string },
  ) {
    return this.verificationService.bulkUpdateVerificationStatus(
      body.documentIds,
      req.user.id,
      body.status as any,
      body.reviewNotes,
    );
  }

  @Post('expire-documents')
  @ApiOperation({ summary: 'Expire old verification documents (admin only)' })
  @ApiResponse({ status: 200, description: 'Document expiration completed' })
  async expireVerificationDocuments() {
    return this.verificationService.expireVerificationDocuments();
  }
}
