/**
 * useReports Hook
 * Custom hook for managing reports
 */

import { useState, useCallback, useEffect } from 'react';
import reportsService from '../services/reportsService';
import { logger } from '../utils/logger';
import {
  Report,
  CreateReportData,
  UpdateReportData,
  ReportFilters,
  ReportStats,
  ReportTrends,
  ReportType,
  ReportStatus,
} from '../types/reports';

interface UseReportsState {
  reports: Report[];
  currentReport: Report | null;
  stats: ReportStats | null;
  trends: ReportTrends | null;
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface UseReportsReturn extends UseReportsState {
  createReport: (reportData: CreateReportData) => Promise<Report | null>;
  getMyReports: (filters?: ReportFilters) => Promise<void>;
  getReports: (filters?: ReportFilters) => Promise<void>;
  getReportById: (reportId: string) => Promise<Report | null>;
  updateReportStatus: (reportId: string, updateData: UpdateReportData) => Promise<Report | null>;
  getReportStats: () => Promise<void>;
  getReportTrends: (days?: number) => Promise<void>;
  getReportsByType: (type: ReportType, filters?: Partial<ReportFilters>) => Promise<void>;
  bulkUpdateReports: (reportIds: string[], status: ReportStatus, resolution?: string) => Promise<boolean>;
  reportUser: (userId: string, type: ReportType, title: string, description: string, evidence?: string[]) => Promise<Report | null>;
  reportDonation: (donationId: string, type: ReportType, title: string, description: string, evidence?: string[]) => Promise<Report | null>;
  reportClaim: (claimId: string, type: ReportType, title: string, description: string, evidence?: string[]) => Promise<Report | null>;
  clearError: () => void;
  resetState: () => void;
}

const initialState: UseReportsState = {
  reports: [],
  currentReport: null,
  stats: null,
  trends: null,
  loading: false,
  error: null,
  total: 0,
  page: 1,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export const useReports = (): UseReportsReturn => {
  const [state, setState] = useState<UseReportsState>(initialState);

  /**
   * Create a new report
   */
  const createReport = useCallback(async (reportData: CreateReportData): Promise<Report | null> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Creating report', reportData, 'useReports');

      const response = await reportsService.createReport(reportData);

      setState(prev => ({
        ...prev,
        loading: false,
        reports: [response.report, ...prev.reports],
      }));

      logger.debug('Report created successfully', { reportId: response.report.id }, 'useReports');
      return response.report;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create report';
      logger.error('Error creating report:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  }, []);

  /**
   * Get user's reports
   */
  const getMyReports = useCallback(async (filters?: ReportFilters): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Fetching my reports', filters, 'useReports');

      const response = await reportsService.getMyReports(filters);

      setState(prev => ({
        ...prev,
        loading: false,
        reports: response.reports,
        total: response.total,
        page: response.page,
        totalPages: response.totalPages,
        hasNextPage: response.hasNextPage,
        hasPrevPage: response.hasPrevPage,
      }));

      logger.debug('My reports fetched successfully', { count: response.reports.length }, 'useReports');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch reports';
      logger.error('Error fetching my reports:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Get all reports (admin only)
   */
  const getReports = useCallback(async (filters?: ReportFilters): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Fetching all reports', filters, 'useReports');

      const response = await reportsService.getReports(filters);

      setState(prev => ({
        ...prev,
        loading: false,
        reports: response.reports,
        total: response.total,
        page: response.page,
        totalPages: response.totalPages,
        hasNextPage: response.hasNextPage,
        hasPrevPage: response.hasPrevPage,
      }));

      logger.debug('Reports fetched successfully', { count: response.reports.length }, 'useReports');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch reports';
      logger.error('Error fetching reports:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Get report by ID
   */
  const getReportById = useCallback(async (reportId: string): Promise<Report | null> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Fetching report by ID', { reportId }, 'useReports');

      const report = await reportsService.getReportById(reportId);

      setState(prev => ({
        ...prev,
        loading: false,
        currentReport: report,
      }));

      logger.debug('Report fetched successfully', { reportId }, 'useReports');
      return report;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch report';
      logger.error('Error fetching report:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  }, []);

  /**
   * Update report status (admin only)
   */
  const updateReportStatus = useCallback(async (
    reportId: string,
    updateData: UpdateReportData
  ): Promise<Report | null> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Updating report status', { reportId, updateData }, 'useReports');

      const response = await reportsService.updateReportStatus(reportId, updateData);

      setState(prev => ({
        ...prev,
        loading: false,
        reports: prev.reports.map(r => r.id === reportId ? response.report : r),
        currentReport: prev.currentReport?.id === reportId ? response.report : prev.currentReport,
      }));

      logger.debug('Report status updated successfully', { reportId }, 'useReports');
      return response.report;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update report';
      logger.error('Error updating report:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  }, []);

  /**
   * Get report statistics (admin only)
   */
  const getReportStats = useCallback(async (): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Fetching report stats', undefined, 'useReports');

      const stats = await reportsService.getReportStats();

      setState(prev => ({
        ...prev,
        loading: false,
        stats,
      }));

      logger.debug('Report stats fetched successfully', undefined, 'useReports');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch report stats';
      logger.error('Error fetching report stats:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Get report trends (admin only)
   */
  const getReportTrends = useCallback(async (days?: number): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Fetching report trends', { days }, 'useReports');

      const trends = await reportsService.getReportTrends(days);

      setState(prev => ({
        ...prev,
        loading: false,
        trends,
      }));

      logger.debug('Report trends fetched successfully', undefined, 'useReports');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch report trends';
      logger.error('Error fetching report trends:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Get reports by type (admin only)
   */
  const getReportsByType = useCallback(async (
    type: ReportType,
    filters?: Partial<ReportFilters>
  ): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Fetching reports by type', { type, filters }, 'useReports');

      const response = await reportsService.getReportsByType(type, filters);

      setState(prev => ({
        ...prev,
        loading: false,
        reports: response.reports,
        total: response.total,
        page: response.page,
        totalPages: response.totalPages,
        hasNextPage: response.hasNextPage,
        hasPrevPage: response.hasPrevPage,
      }));

      logger.debug('Reports by type fetched successfully', { count: response.reports.length }, 'useReports');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch reports by type';
      logger.error('Error fetching reports by type:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
    }
  }, []);

  /**
   * Bulk update reports (admin only)
   */
  const bulkUpdateReports = useCallback(async (
    reportIds: string[],
    status: ReportStatus,
    resolution?: string
  ): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      logger.debug('Bulk updating reports', { count: reportIds.length, status }, 'useReports');

      const response = await reportsService.bulkUpdateReports(reportIds, status, resolution);

      setState(prev => ({
        ...prev,
        loading: false,
        reports: prev.reports.map(r => {
          const updatedReport = response.reports.find(ur => ur.id === r.id);
          return updatedReport || r;
        }),
      }));

      logger.debug('Reports bulk updated successfully', { updatedCount: response.updatedCount }, 'useReports');
      return true;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to bulk update reports';
      logger.error('Error bulk updating reports:', error, 'useReports');
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return false;
    }
  }, []);

  /**
   * Report a user
   */
  const reportUser = useCallback(async (
    userId: string,
    type: ReportType,
    title: string,
    description: string,
    evidence?: string[]
  ): Promise<Report | null> => {
    return createReport({
      reportedUserId: userId,
      type,
      title,
      description,
      evidence,
    });
  }, [createReport]);

  /**
   * Report a donation
   */
  const reportDonation = useCallback(async (
    donationId: string,
    type: ReportType,
    title: string,
    description: string,
    evidence?: string[]
  ): Promise<Report | null> => {
    return createReport({
      donationId,
      type,
      title,
      description,
      evidence,
    });
  }, [createReport]);

  /**
   * Report a claim
   */
  const reportClaim = useCallback(async (
    claimId: string,
    type: ReportType,
    title: string,
    description: string,
    evidence?: string[]
  ): Promise<Report | null> => {
    return createReport({
      claimId,
      type,
      title,
      description,
      evidence,
    });
  }, [createReport]);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  /**
   * Reset state
   */
  const resetState = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...state,
    createReport,
    getMyReports,
    getReports,
    getReportById,
    updateReportStatus,
    getReportStats,
    getReportTrends,
    getReportsByType,
    bulkUpdateReports,
    reportUser,
    reportDonation,
    reportClaim,
    clearError,
    resetState,
  };
};

export default useReports;



