'use client';

import { useState, useCallback } from 'react';
import { completeAdminService, AdminReport } from '../../services/completeAdminService';
import useAdminData from './useAdminData';

export interface ReportFilters {
  page: number;
  limit: number;
  type?: string;
  status?: string;
  [key: string]: unknown;
}

export interface UseAdminReportsReturn {
  // Reports data
  reports: AdminReport[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  query: ReportFilters;
  updateQuery: (updates: Partial<ReportFilters>) => void;
  refreshReports: () => void;
  
  // Report actions
  updateReportStatus: (reportId: string, status: string, resolution?: string) => Promise<void>;
  
  // Action states
  actionLoading: boolean;
  actionError: string | null;
}

export function useAdminReports(
  initialFilters: Partial<ReportFilters> = {}
): UseAdminReportsReturn {
  // Reports data
  const reportsData = useAdminData<AdminReport, ReportFilters>({
    fetchFn: (query) => completeAdminService.getReports(
      query.page,
      query.limit,
      {
        type: query.type,
        status: query.status
      }
    ),
    initialQuery: {
      page: 1,
      limit: 10,
      ...initialFilters
    }
  });

  // Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Update report status
  const updateReportStatus = useCallback(async (
    reportId: string, 
    status: string, 
    resolution?: string
  ) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.updateReportStatus(reportId, status, resolution);
      reportsData.refresh();
    } catch (error) {
      console.error('Failed to update report status:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to update report status');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [reportsData]);

  return {
    // Reports data
    reports: reportsData.data,
    loading: reportsData.loading,
    error: reportsData.error,
    total: reportsData.total,
    totalPages: reportsData.totalPages,
    query: reportsData.query,
    updateQuery: reportsData.updateQuery,
    refreshReports: reportsData.refresh,
    
    // Report actions
    updateReportStatus,
    
    // Action states
    actionLoading,
    actionError
  };
}

export default useAdminReports;
