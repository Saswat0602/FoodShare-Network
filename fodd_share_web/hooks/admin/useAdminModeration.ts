'use client';

import { useState, useCallback } from 'react';
import { completeAdminService } from '../../services/completeAdminService';
import useAdminData from './useAdminData';

export interface ModerationItem {
  id: string;
  type: 'donation' | 'claim' | 'rating' | 'comment' | 'profile';
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  priority: 'low' | 'medium' | 'high' | 'critical';
  content: {
    title?: string;
    description?: string;
    images?: string[];
    metadata?: Record<string, any>;
  };
  reporter: {
    id: string;
    name: string;
    email: string;
  };
  reported: {
    id: string;
    name: string;
    email: string;
  };
  reason: string;
  evidence: string[];
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  resolution?: string;
  automatedFlags: {
    spam: boolean;
    inappropriate: boolean;
    copyright: boolean;
    harmful: boolean;
    confidence: number;
  };
}

export interface ModerationFilters {
  page: number;
  limit: number;
  type?: string;
  status?: string;
  priority?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  [key: string]: unknown;
}

export interface ModerationAction {
  action: 'approve' | 'reject' | 'flag' | 'ban' | 'warn';
  reason: string;
  notifyUser?: boolean;
  additionalActions?: {
    deleteContent?: boolean;
    suspendUser?: boolean;
    suspensionDuration?: number;
  };
}

export interface UseAdminModerationReturn {
  // Moderation data
  items: ModerationItem[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  query: ModerationFilters;
  updateQuery: (updates: Partial<ModerationFilters>) => void;
  refreshItems: () => void;
  
  // Moderation actions
  approveItem: (itemId: string, reason?: string) => Promise<void>;
  rejectItem: (itemId: string, reason: string, notifyUser?: boolean) => Promise<void>;
  flagItem: (itemId: string, reason: string) => Promise<void>;
  bulkModerate: (itemIds: string[], action: ModerationAction) => Promise<void>;
  
  // Content actions
  deleteContent: (itemId: string, reason: string) => Promise<void>;
  restoreContent: (itemId: string) => Promise<void>;
  
  // User actions
  warnUser: (userId: string, reason: string) => Promise<void>;
  suspendUser: (userId: string, duration: number, reason: string) => Promise<void>;
  banUser: (userId: string, reason: string) => Promise<void>;
  
  // Statistics
  getStats: () => {
    pending: number;
    processed: number;
    approved: number;
    rejected: number;
    flagged: number;
  };
  
  // Action states
  actionLoading: boolean;
  actionError: string | null;
}

export function useAdminModeration(
  initialFilters: Partial<ModerationFilters> = {}
): UseAdminModerationReturn {
  // Moderation data with useAdminData hook
  const moderationData = useAdminData<ModerationItem, ModerationFilters>({
    fetchFn: (query) => completeAdminService.getModerationQueue(query),
    initialQuery: {
      page: 1,
      limit: 10,
      ...initialFilters
    }
  });

  // Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Approve item
  const approveItem = useCallback(async (itemId: string, reason?: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      if ((completeAdminService as any).moderateContent) {
        await (completeAdminService as any).moderateContent(itemId, 'approve', reason);
      }
      moderationData.refresh();
    } catch (error) {
      console.error('Failed to approve item:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to approve item');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [moderationData]);

  // Reject item
  const rejectItem = useCallback(async (
    itemId: string, 
    reason: string, 
    notifyUser: boolean = true
  ) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      if ((completeAdminService as any).moderateContent) {
        await (completeAdminService as any).moderateContent(itemId, 'reject', reason, { notifyUser });
      }
      moderationData.refresh();
    } catch (error) {
      console.error('Failed to reject item:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to reject item');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [moderationData]);

  // Flag item
  const flagItem = useCallback(async (itemId: string, reason: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      if ((completeAdminService as any).moderateContent) {
        await (completeAdminService as any).moderateContent(itemId, 'flag', reason);
      }
      moderationData.refresh();
    } catch (error) {
      console.error('Failed to flag item:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to flag item');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [moderationData]);

  // Bulk moderation
  const bulkModerate = useCallback(async (itemIds: string[], action: ModerationAction) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await Promise.all(
        itemIds.map(async (id) => {
          if ((completeAdminService as any).moderateContent) {
            return (completeAdminService as any).moderateContent(id, action.action, action.reason, {
              notifyUser: action.notifyUser,
              ...action.additionalActions,
            });
          }
          return Promise.resolve();
        })
      );
      
      moderationData.refresh();
    } catch (error) {
      console.error('Failed to perform bulk moderation:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to perform bulk moderation');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [moderationData]);

  // Delete content
  const deleteContent = useCallback(async (itemId: string, reason: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      if ((completeAdminService as any).deleteContent) {
        await (completeAdminService as any).deleteContent(itemId, reason);
      }
      moderationData.refresh();
    } catch (error) {
      console.error('Failed to delete content:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to delete content');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [moderationData]);

  // Restore content
  const restoreContent = useCallback(async (itemId: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      if ((completeAdminService as any).restoreContent) {
        await (completeAdminService as any).restoreContent(itemId);
      }
      moderationData.refresh();
    } catch (error) {
      console.error('Failed to restore content:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to restore content');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [moderationData]);

  // Warn user
  const warnUser = useCallback(async (userId: string, reason: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      if ((completeAdminService as any).warnUser) {
        await (completeAdminService as any).warnUser(userId, reason);
      }
    } catch (error) {
      console.error('Failed to warn user:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to warn user');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Suspend user
  const suspendUser = useCallback(async (
    userId: string, 
    duration: number, 
    reason: string
  ) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      if ((completeAdminService as any).suspendUser) {
        await (completeAdminService as any).suspendUser(userId, duration, reason);
      }
    } catch (error) {
      console.error('Failed to suspend user:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to suspend user');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Ban user
  const banUser = useCallback(async (userId: string, reason: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      if ((completeAdminService as any).banUser) {
        await (completeAdminService as any).banUser(userId, reason);
      }
    } catch (error) {
      console.error('Failed to ban user:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to ban user');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Get moderation statistics
  const getStats = useCallback(() => {
    const items = moderationData.data;
    
    return {
      pending: items.filter(item => item.status === 'pending').length,
      processed: items.filter(item => item.status !== 'pending').length,
      approved: items.filter(item => item.status === 'approved').length,
      rejected: items.filter(item => item.status === 'rejected').length,
      flagged: items.filter(item => item.status === 'flagged').length
    };
  }, [moderationData.data]);

  return {
    // Moderation data
    items: moderationData.data,
    loading: moderationData.loading,
    error: moderationData.error,
    total: moderationData.total,
    totalPages: moderationData.totalPages,
    query: moderationData.query,
    updateQuery: moderationData.updateQuery,
    refreshItems: moderationData.refresh,
    
    // Moderation actions
    approveItem,
    rejectItem,
    flagItem,
    bulkModerate,
    
    // Content actions
    deleteContent,
    restoreContent,
    
    // User actions
    warnUser,
    suspendUser,
    banUser,
    
    // Statistics
    getStats,
    
    // Action states
    actionLoading,
    actionError
  };
}

export default useAdminModeration;
