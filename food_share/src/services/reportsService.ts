/**
 * Reports Service
 * Handles all report-related API calls
 */

import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { logger } from '../utils/logger';
import {
  Report,
  CreateReportData,
  UpdateReportData,
  ReportFilters,
  ReportStats,
  ReportTrends,
  PaginatedReportResponse,
  ReportResponse,
  BulkUpdateReportResponse,
  ReportType,
  ReportStatus,
} from '../types/reports';

class ReportsService {
  /**
   * Create a new report
   */
  async createReport(reportData: CreateReportData): Promise<ReportResponse> {
    try {
      logger.debug('Creating report', reportData, 'ReportsService');

      const response = await axiosInstance.post<ReportResponse>(
        API_ENDPOINTS.REPORTS.CREATE,
        reportData
      );

      logger.debug('Report created successfully', { reportId: response.data.report.id }, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error creating report:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Get user's reports
   */
  async getMyReports(filters?: ReportFilters): Promise<PaginatedReportResponse> {
    try {
      logger.debug('Fetching my reports', filters, 'ReportsService');

      const response = await axiosInstance.get<PaginatedReportResponse>(
        API_ENDPOINTS.REPORTS.MY_REPORTS,
        { params: filters }
      );

      logger.debug('My reports fetched successfully', { count: response.data.reports.length }, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching my reports:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Get all reports (admin only)
   */
  async getReports(filters?: ReportFilters): Promise<PaginatedReportResponse> {
    try {
      logger.debug('Fetching all reports', filters, 'ReportsService');

      const response = await axiosInstance.get<PaginatedReportResponse>(
        API_ENDPOINTS.REPORTS.LIST,
        { params: filters }
      );

      logger.debug('Reports fetched successfully', { count: response.data.reports.length }, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching reports:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Get report by ID
   */
  async getReportById(reportId: string): Promise<Report> {
    try {
      logger.debug('Fetching report by ID', { reportId }, 'ReportsService');

      const response = await axiosInstance.get<Report>(
        API_ENDPOINTS.REPORTS.GET_BY_ID(reportId)
      );

      logger.debug('Report fetched successfully', { reportId }, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching report:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Update report status (admin only)
   */
  async updateReportStatus(
    reportId: string,
    updateData: UpdateReportData
  ): Promise<ReportResponse> {
    try {
      logger.debug('Updating report status', { reportId, updateData }, 'ReportsService');

      const response = await axiosInstance.put<ReportResponse>(
        API_ENDPOINTS.REPORTS.UPDATE_STATUS(reportId),
        updateData
      );

      logger.debug('Report status updated successfully', { reportId }, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error updating report status:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Get report statistics (admin only)
   */
  async getReportStats(): Promise<ReportStats> {
    try {
      logger.debug('Fetching report stats', undefined, 'ReportsService');

      const response = await axiosInstance.get<ReportStats>(
        API_ENDPOINTS.REPORTS.STATS
      );

      logger.debug('Report stats fetched successfully', undefined, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching report stats:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Get report trends (admin only)
   */
  async getReportTrends(days?: number): Promise<ReportTrends> {
    try {
      logger.debug('Fetching report trends', { days }, 'ReportsService');

      const response = await axiosInstance.get<ReportTrends>(
        API_ENDPOINTS.REPORTS.TRENDS,
        { params: { days } }
      );

      logger.debug('Report trends fetched successfully', undefined, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching report trends:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Get reports by type (admin only)
   */
  async getReportsByType(
    type: ReportType,
    filters?: Partial<ReportFilters>
  ): Promise<PaginatedReportResponse> {
    try {
      logger.debug('Fetching reports by type', { type, filters }, 'ReportsService');

      const response = await axiosInstance.get<PaginatedReportResponse>(
        API_ENDPOINTS.REPORTS.BY_TYPE(type),
        { params: filters }
      );

      logger.debug('Reports by type fetched successfully', { count: response.data.reports.length }, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error fetching reports by type:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Bulk update reports (admin only)
   */
  async bulkUpdateReports(
    reportIds: string[],
    status: ReportStatus,
    resolution?: string
  ): Promise<BulkUpdateReportResponse> {
    try {
      logger.debug('Bulk updating reports', { count: reportIds.length, status }, 'ReportsService');

      const response = await axiosInstance.put<BulkUpdateReportResponse>(
        API_ENDPOINTS.REPORTS.BULK_UPDATE,
        { reportIds, status, resolution }
      );

      logger.debug('Reports bulk updated successfully', { updatedCount: response.data.updatedCount }, 'ReportsService');
      return response.data;
    } catch (error: any) {
      logger.error('Error bulk updating reports:', error, 'ReportsService');
      throw error;
    }
  }

  /**
   * Report a user
   */
  async reportUser(
    userId: string,
    type: ReportType,
    title: string,
    description: string,
    evidence?: string[]
  ): Promise<ReportResponse> {
    return this.createReport({
      reportedUserId: userId,
      type,
      title,
      description,
      evidence,
    });
  }

  /**
   * Report a donation
   */
  async reportDonation(
    donationId: string,
    type: ReportType,
    title: string,
    description: string,
    evidence?: string[]
  ): Promise<ReportResponse> {
    return this.createReport({
      donationId,
      type,
      title,
      description,
      evidence,
    });
  }

  /**
   * Report a claim
   */
  async reportClaim(
    claimId: string,
    type: ReportType,
    title: string,
    description: string,
    evidence?: string[]
  ): Promise<ReportResponse> {
    return this.createReport({
      claimId,
      type,
      title,
      description,
      evidence,
    });
  }
}

const reportsService = new ReportsService();
export default reportsService;



