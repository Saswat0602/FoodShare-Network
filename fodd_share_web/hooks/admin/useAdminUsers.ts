'use client';

import { useState, useCallback } from 'react';
import { completeAdminService, AdminUser } from '../../services/completeAdminService';
import { DeletedUser, SoftDeleteUser, RecoverUser, BulkAction, BulkActionResult } from '../../types/admin';
import useAdminData from './useAdminData';

export interface UserFilters {
  page: number;
  limit: number;
  role?: string;
  userType?: string;
  verificationStatus?: string;
  isActive?: boolean;
  isVerified?: string;
  search?: string;
  [key: string]: unknown;
}

export interface UseAdminUsersReturn {
  // Active users data
  users: AdminUser[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  query: UserFilters;
  updateQuery: (updates: Partial<UserFilters>) => void;
  refreshUsers: () => void;
  
  // Deleted users data
  deletedUsers: DeletedUser[];
  deletedLoading: boolean;
  deletedError: string | null;
  deletedTotal: number;
  deletedTotalPages: number;
  refreshDeletedUsers: () => void;
  
  // User actions
  updateUserStatus: (
    userId: string,
    status: { isActive?: boolean; isVerified?: boolean; verificationStatus?: string }
  ) => Promise<void>;
  softDeleteUser: (userId: string, deleteData: SoftDeleteUser) => Promise<void>;
  recoverUser: (userId: string, recoverData: RecoverUser) => Promise<void>;
  hardDeleteUser: (userId: string) => Promise<void>;
  performBulkAction: (bulkAction: BulkAction) => Promise<BulkActionResult>;
  
  // Action states
  actionLoading: boolean;
  actionError: string | null;
}

export function useAdminUsers(
  initialFilters: Partial<UserFilters> = {}
): UseAdminUsersReturn {
  // Active users data
  const activeUsersData = useAdminData<AdminUser, UserFilters>({
    fetchFn: async (query) => {
      const res = await completeAdminService.getUsers(
        query.page,
        query.limit,
        {
          role: query.role,
          userType: query.userType,
          verificationStatus: query.verificationStatus,
          isActive: query.isActive,
          isVerified: query.isVerified,
          search: query.search
        }
      );
      return { data: res.users || res.data || [], total: res.total, totalPages: res.totalPages };
    },
    initialQuery: {
      page: 1,
      limit: 10,
      ...initialFilters
    }
  });

  // Deleted users data
  const deletedUsersData = useAdminData<DeletedUser, { page: number; limit: number }>({
    fetchFn: async ({ page, limit }): Promise<{ data: DeletedUser[]; total: number; totalPages: number }> => {
      const res = await completeAdminService.getDeletedUsers(page, limit);
      return { data: res.users, total: res.total, totalPages: Math.ceil(res.total / (limit || 10)) };
    },
    initialQuery: { page: 1, limit: 10 }
  });

  // Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Update user status
  const updateUserStatus = useCallback(async (
    userId: string,
    status: { isActive?: boolean; isVerified?: boolean; verificationStatus?: string }
  ) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.updateUserStatus(userId, status);
      activeUsersData.refresh();
    } catch (error) {
      console.error('Failed to update user status:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to update user status');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [activeUsersData]);

  // Soft delete user
  const softDeleteUser = useCallback(async (userId: string, deleteData: SoftDeleteUser) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.softDeleteUser(userId, deleteData);
      activeUsersData.refresh();
      deletedUsersData.refresh();
    } catch (error) {
      console.error('Failed to soft delete user:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to delete user');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [activeUsersData, deletedUsersData]);

  // Recover user
  const recoverUser = useCallback(async (userId: string, recoverData: RecoverUser) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.recoverUser(userId, recoverData);
      activeUsersData.refresh();
      deletedUsersData.refresh();
    } catch (error) {
      console.error('Failed to recover user:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to recover user');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [activeUsersData, deletedUsersData]);

  // Hard delete user
  const hardDeleteUser = useCallback(async (userId: string) => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      await completeAdminService.hardDeleteUser(userId);
      activeUsersData.refresh();
      deletedUsersData.refresh();
    } catch (error) {
      console.error('Failed to hard delete user:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to permanently delete user');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [activeUsersData, deletedUsersData]);

  // Perform bulk action
  const performBulkAction = useCallback(async (bulkAction: BulkAction): Promise<BulkActionResult> => {
    try {
      setActionLoading(true);
      setActionError(null);
      
      const result = await completeAdminService.performBulkAction(bulkAction);
      activeUsersData.refresh();
      
      // Refresh deleted users if the action was delete/recover
      if (['delete', 'recover'].includes(bulkAction.action)) {
        deletedUsersData.refresh();
      }
      
      return result;
    } catch (error) {
      console.error('Failed to perform bulk action:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to perform bulk action');
      throw error;
    } finally {
      setActionLoading(false);
    }
  }, [activeUsersData, deletedUsersData]);

  return {
    // Active users data
    users: activeUsersData.data,
    loading: activeUsersData.loading,
    error: activeUsersData.error,
    total: activeUsersData.total,
    totalPages: activeUsersData.totalPages,
    query: activeUsersData.query,
    updateQuery: activeUsersData.updateQuery,
    refreshUsers: activeUsersData.refresh,
    
    // Deleted users data
    deletedUsers: deletedUsersData.data,
    deletedLoading: deletedUsersData.loading,
    deletedError: deletedUsersData.error,
    deletedTotal: deletedUsersData.total,
    deletedTotalPages: deletedUsersData.totalPages,
    refreshDeletedUsers: deletedUsersData.refresh,
    
    // User actions
    updateUserStatus,
    softDeleteUser,
    recoverUser,
    hardDeleteUser,
    performBulkAction,
    
    // Action states
    actionLoading,
    actionError
  };
}

export default useAdminUsers;
