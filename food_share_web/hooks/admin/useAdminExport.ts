'use client';

import { useState, useCallback } from 'react';
import { completeAdminService } from '../../services/completeAdminService';

export interface ExportOptions {
  format: 'csv' | 'excel';
  period?: string;
  type?: string;
}

export interface UseAdminExportReturn {
  // Export states
  exportLoading: boolean;
  exportError: string | null;
  
  // Export functions
  exportUsers: (options?: Partial<ExportOptions>) => Promise<void>;
  exportDonations: (options?: Partial<ExportOptions>) => Promise<void>;
  exportClaims: (options?: Partial<ExportOptions>) => Promise<void>;
  exportAnalytics: (options?: Partial<ExportOptions>) => Promise<void>;
  
  // Download function
  downloadFile: (blob: Blob, filename: string) => void;
  
  // Generate filename
  generateFilename: (type: string, format: string, period?: string) => string;
}

export function useAdminExport(): UseAdminExportReturn {
  const [exportLoading, setExportLoading] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Generate filename with timestamp
  const generateFilename = useCallback((type: string, format: string, period?: string): string => {
    const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const periodSuffix = period ? `_${period}` : '';
    return `foodshare_${type}${periodSuffix}_${timestamp}.${format}`;
  }, []);

  // Download file helper
  const downloadFile = useCallback((blob: Blob, filename: string): void => {
    completeAdminService.downloadFile(blob, filename);
  }, []);

  // Export users
  const exportUsers = useCallback(async (options: Partial<ExportOptions> = {}) => {
    try {
      setExportLoading(true);
      setExportError(null);
      
      const { format = 'csv' } = options;
      const blob = await completeAdminService.exportUsers(format);
      const filename = generateFilename('users', format);
      
      downloadFile(blob, filename);
    } catch (error) {
      console.error('Failed to export users:', error);
      setExportError(error instanceof Error ? error.message : 'Failed to export users');
      throw error;
    } finally {
      setExportLoading(false);
    }
  }, [generateFilename, downloadFile]);

  // Export donations
  const exportDonations = useCallback(async (options: Partial<ExportOptions> = {}) => {
    try {
      setExportLoading(true);
      setExportError(null);
      
      const { format = 'csv', period } = options;
      const blob = await completeAdminService.exportDonations(format, period);
      const filename = generateFilename('donations', format, period);
      
      downloadFile(blob, filename);
    } catch (error) {
      console.error('Failed to export donations:', error);
      setExportError(error instanceof Error ? error.message : 'Failed to export donations');
      throw error;
    } finally {
      setExportLoading(false);
    }
  }, [generateFilename, downloadFile]);

  // Export claims
  const exportClaims = useCallback(async (options: Partial<ExportOptions> = {}) => {
    try {
      setExportLoading(true);
      setExportError(null);
      
      const { format = 'csv', period } = options;
      const blob = await completeAdminService.exportClaims(format, period);
      const filename = generateFilename('claims', format, period);
      
      downloadFile(blob, filename);
    } catch (error) {
      console.error('Failed to export claims:', error);
      setExportError(error instanceof Error ? error.message : 'Failed to export claims');
      throw error;
    } finally {
      setExportLoading(false);
    }
  }, [generateFilename, downloadFile]);

  // Export analytics
  const exportAnalytics = useCallback(async (options: Partial<ExportOptions> = {}) => {
    try {
      setExportLoading(true);
      setExportError(null);
      
      const { format = 'csv', type } = options;
      const blob = await completeAdminService.exportAnalytics(format, type);
      const filename = generateFilename('analytics', format, type);
      
      downloadFile(blob, filename);
    } catch (error) {
      console.error('Failed to export analytics:', error);
      setExportError(error instanceof Error ? error.message : 'Failed to export analytics');
      throw error;
    } finally {
      setExportLoading(false);
    }
  }, [generateFilename, downloadFile]);

  return {
    exportLoading,
    exportError,
    exportUsers,
    exportDonations,
    exportClaims,
    exportAnalytics,
    downloadFile,
    generateFilename
  };
}

export default useAdminExport;
