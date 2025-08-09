'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  UserX,
  RotateCcw,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Phone,
  MapPin,
  Calendar,
  MoreHorizontal,
  RefreshCw,
  Users,
  UserCheck,
  AlertTriangle
} from 'lucide-react';

import {
  AdminStatsOverview,
  DeletedUser,
  DeletedUserResponse,
  SoftDeleteUser,
  RecoverUser,
  BulkAction
} from '../../../types/admin';
import { useAdminUsers, useAdminDashboard } from '../../../hooks/admin';

const AdminUsersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'active' | 'deleted'>('active');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Use the new admin hooks
  const { statsOverview: stats } = useAdminDashboard();
  const {
    users,
    loading,
    total,
    totalPages,
    query: filters,
    updateQuery: setFilters,
    refreshUsers,
    deletedUsers,
    deletedLoading,
    deletedTotal,
    deletedTotalPages,
    refreshDeletedUsers,
    softDeleteUser,
    recoverUser,
    performBulkAction,
    actionLoading
  } = useAdminUsers();

  // Combined pagination for current tab
  const pagination = {
    total: activeTab === 'active' ? total : deletedTotal,
    totalPages: activeTab === 'active' ? totalPages : deletedTotalPages,
    currentPage: filters.page,
    hasNext: filters.page < (activeTab === 'active' ? totalPages : deletedTotalPages),
    hasPrev: filters.page > 1
  };

  // Combined loading for current tab
  const currentLoading = activeTab === 'active' ? loading : deletedLoading;
  
  // Modals
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    userId: string;
    userName: string;
  }>({
    isOpen: false,
    userId: '',
    userName: ''
  });
  
  const [recoverModal, setRecoverModal] = useState<{
    isOpen: boolean;
    userId: string;
    userName: string;
  }>({
    isOpen: false,
    userId: '',
    userName: ''
  });
  
  const [bulkActionModal, setBulkActionModal] = useState<{
    isOpen: boolean;
    action: string;
  }>({
    isOpen: false,
    action: ''
  });

  const [deleteData, setDeleteData] = useState<SoftDeleteUser>({
    reason: '',
    notifyUser: true
  });
  
  const [recoverData, setRecoverData] = useState<RecoverUser>({
    recoveryReason: '',
    notifyUser: true
  });
  
  const [bulkReason, setBulkReason] = useState('');

  const roleOptions = ['donor', 'recipient', 'organization', 'charity', 'volunteer', 'admin'];
  const userTypeOptions = ['individual', 'organization', 'business'];

  const loadActiveUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminService.getUserManagement(filters);
      setUsers(response.users || []);
      setPagination({
        total: response.pagination?.total || 0,
        totalPages: response.pagination?.totalPages || 0,
        currentPage: response.pagination?.currentPage || 1,
        hasNext: response.pagination?.hasNext || false,
        hasPrev: response.pagination?.hasPrev || false
      });
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const loadDeletedUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await enhancedAdminService.getDeletedUsers(filters.page, filters.limit);
      setDeletedUsers(response.users || response.data || []);
      setPagination({
        total: response.total,
        totalPages: response.totalPages,
        currentPage: filters.page,
        hasNext: filters.page < response.totalPages,
        hasPrev: filters.page > 1
      });
    } catch (error) {
      console.error('Failed to load deleted users:', error);
    } finally {
      setLoading(false);
    }
  }, [filters.page, filters.limit]);

  const loadStats = useCallback(async () => {
    try {
      const statsData = await enhancedAdminService.getStatsOverview();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'active') {
      loadActiveUsers();
    } else {
      loadDeletedUsers();
    }
    loadStats();
  }, [activeTab, loadActiveUsers, loadDeletedUsers, loadStats]);

  const handleFilterChange = (key: string, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : value
    }));
  };

  const handleSearch = (searchTerm: string) => {
    setFilters(prev => ({
      ...prev,
      search: searchTerm,
      page: 1
    }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    const currentUsers = activeTab === 'active' ? users : deletedUsers;
    setSelectedUsers(
      selectedUsers.length === currentUsers.length
        ? []
        : currentUsers.map(u => u.id)
    );
  };

  const handleSoftDelete = async () => {
    if (!deleteData.reason.trim()) return;

    try {
      await enhancedAdminService.softDeleteUser(deleteModal.userId, deleteData);
      setDeleteModal({ isOpen: false, userId: '', userName: '' });
      setDeleteData({ reason: '', notifyUser: true });
      loadActiveUsers();
      loadStats();
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  const handleRecover = async () => {
    try {
      await enhancedAdminService.recoverUser(recoverModal.userId, recoverData);
      setRecoverModal({ isOpen: false, userId: '', userName: '' });
      setRecoverData({ recoveryReason: '', notifyUser: true });
      loadDeletedUsers();
      loadStats();
    } catch (error) {
      console.error('Failed to recover user:', error);
    }
  };

  const handleBulkAction = async () => {
    if (selectedUsers.length === 0) return;

    const bulkAction: BulkAction = {
      ids: selectedUsers,
      action: bulkActionModal.action as 'delete' | 'suspend' | 'activate' | 'verify',
      reason: bulkReason
    };

    try {
      await enhancedAdminService.performBulkAction(bulkAction);
      setBulkActionModal({ isOpen: false, action: '' });
      setBulkReason('');
      setSelectedUsers([]);
      
      if (activeTab === 'active') {
        loadActiveUsers();
      } else {
        loadDeletedUsers();
      }
      loadStats();
    } catch (error) {
      console.error('Failed to perform bulk action:', error);
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getUserDisplayName = (user: { email: string; profile?: { firstName?: string; lastName?: string; organizationName?: string } }) => {
    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName} ${user.profile.lastName}`;
    }
    if (user.profile?.organizationName) {
      return user.profile.organizationName;
    }
    return user.email;
  };

  if (loading && (users.length === 0 && deletedUsers.length === 0)) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="w-48 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="flex gap-4">
            <div className="w-32 h-10 bg-gray-200 rounded animate-pulse"></div>
            <div className="w-24 h-10 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg p-4 h-20 animate-pulse">
              <div className="w-16 h-6 bg-gray-200 rounded mb-2"></div>
              <div className="w-24 h-4 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg p-6 h-32 animate-pulse">
              <div className="flex items-center justify-between mb-4">
                <div className="w-48 h-6 bg-gray-200 rounded"></div>
                <div className="w-20 h-6 bg-gray-200 rounded"></div>
              </div>
              <div className="w-full h-16 bg-gray-100 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">
            Manage platform users and handle account operations
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
          
          <button
            onClick={() => enhancedAdminService.exportUsers('csv')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          
          <button
            onClick={() => activeTab === 'active' ? loadActiveUsers() : loadDeletedUsers()}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stats.totalUsers}</div>
                <div className="text-sm text-gray-600">Total Users</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <UserCheck className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.activeUsers}</div>
                <div className="text-sm text-gray-600">Active Users</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <UserX className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{stats.deletedUsers}</div>
                <div className="text-sm text-gray-600">Deleted Users</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">{stats.pendingVerifications}</div>
                <div className="text-sm text-gray-600">Pending Verification</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'active'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Users className="h-4 w-4" />
            Active Users
          </button>
          
          <button
            onClick={() => setActiveTab('deleted')}
            className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'deleted'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <UserX className="h-4 w-4" />
            Deleted Users
            {stats && stats.deletedUsers > 0 && (
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">
                {stats.deletedUsers}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search users by name, email, or organization..."
                value={filters.search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>
          
          {showFilters && activeTab === 'active' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <select
                value={filters.role}
                onChange={(e) => handleFilterChange('role', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">All Roles</option>
                {roleOptions.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
              
              <select
                value={filters.userType}
                onChange={(e) => handleFilterChange('userType', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">All Types</option>
                {userTypeOptions.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              
              <select
                value={filters.isVerified}
                onChange={(e) => handleFilterChange('isVerified', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">All Verification</option>
                <option value="true">Verified</option>
                <option value="false">Unverified</option>
              </select>
              
              <select
                value={filters.isActive}
                onChange={(e) => handleFilterChange('isActive', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-blue-800 font-medium">
              {selectedUsers.length} users selected
            </span>
            
            <div className="flex items-center gap-2">
              {activeTab === 'active' ? (
                <>
                  <button
                    onClick={() => setBulkActionModal({ isOpen: true, action: 'verify' })}
                    className="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 transition-colors"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => setBulkActionModal({ isOpen: true, action: 'deactivate' })}
                    className="px-3 py-1 bg-yellow-600 text-white rounded-md text-sm hover:bg-yellow-700 transition-colors"
                  >
                    Deactivate
                  </button>
                  <button
                    onClick={() => setBulkActionModal({ isOpen: true, action: 'delete' })}
                    className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setBulkActionModal({ isOpen: true, action: 'recover' })}
                  className="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 transition-colors"
                >
                  Recover
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Users List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Table Header */}
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-3">
          <div className="flex items-center gap-4">
            <input
              type="checkbox"
              checked={selectedUsers.length === (activeTab === 'active' ? users : deletedUsers).length && (activeTab === 'active' ? users : deletedUsers).length > 0}
              onChange={handleSelectAll}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm font-medium text-gray-700">
              {selectedUsers.length > 0 ? `${selectedUsers.length} selected` : 'Select all'}
            </span>
          </div>
        </div>

        {/* Users List */}
        <div className="divide-y divide-gray-200">
          <AnimatePresence>
            {(activeTab === 'active' ? users : deletedUsers).map((user) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => handleSelectUser(user.id)}
                    className="mt-1 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {getUserDisplayName(user)}
                        </h3>
                        <p className="text-gray-600">{user.email}</p>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                          user.role === 'volunteer' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role}
                        </span>
                        
                        {activeTab === 'active' ? (
                          <>
                            {user.isVerified && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                ✓ Verified
                              </span>
                            )}
                            
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </>
                        ) : (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.canRecover ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {user.canRecover ? 'Recoverable' : 'Non-recoverable'}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">{user.userType}</span>
                      </div>
                      
                      {user.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">{user.phone}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">
                          {activeTab === 'active' ? 'Joined' : 'Deleted'} {formatDate(activeTab === 'active' ? user.createdAt : user.deletedAt)}
                        </span>
                      </div>
                      
                      {activeTab === 'deleted' && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">
                            {user.daysSinceDeletion} days ago
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {activeTab === 'deleted' && (
                      <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
                        <span>{user.totalDonations} donations</span>
                        <span>{user.totalClaims} claims</span>
                        {user.deletionReason && (
                          <span className="text-red-600">Reason: {user.deletionReason}</span>
                        )}
                      </div>
                    )}
                    
                    <div className="flex items-center justify-end mt-4 gap-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      {activeTab === 'active' ? (
                        <>
                          <button className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                            <Shield className="h-4 w-4" />
                          </button>
                          
                          <button
                            onClick={() => setDeleteModal({
                              isOpen: true,
                              userId: user.id,
                              userName: getUserDisplayName(user)
                            })}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        user.canRecover && (
                          <button
                            onClick={() => setRecoverModal({
                              isOpen: true,
                              userId: user.id,
                              userName: getUserDisplayName(user)
                            })}
                            className="p-2 text-gray-400 hover:text-green-600 rounded-lg hover:bg-green-50 transition-colors"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        )
                      )}
                      
                      <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="border-t border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Page {pagination.currentPage} of {pagination.totalPages} • {pagination.total} total
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrev}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNext}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Soft Delete User
            </h3>
            
            <p className="text-gray-600 mb-4">
              Are you sure you want to soft delete &quot;{deleteModal.userName}&quot;? The user will be able to be recovered within 90 days.
            </p>
            
            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for deletion *
                </label>
                <textarea
                  value={deleteData.reason}
                  onChange={(e) => setDeleteData(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Enter reason for deletion..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={3}
                  required
                />
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="notifyUser"
                  checked={deleteData.notifyUser}
                  onChange={(e) => setDeleteData(prev => ({ ...prev, notifyUser: e.target.checked }))}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <label htmlFor="notifyUser" className="text-sm text-gray-700">
                  Notify user about account suspension
                </label>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setDeleteModal({ isOpen: false, userId: '', userName: '' });
                  setDeleteData({ reason: '', notifyUser: true });
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleSoftDelete}
                disabled={!deleteData.reason.trim()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Soft Delete User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recover Modal */}
      {recoverModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recover User
            </h3>
            
            <p className="text-gray-600 mb-4">
              Are you sure you want to recover &quot;{recoverModal.userName}&quot;? This will restore their account and access.
            </p>
            
            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recovery reason (optional)
                </label>
                <textarea
                  value={recoverData.recoveryReason}
                  onChange={(e) => setRecoverData(prev => ({ ...prev, recoveryReason: e.target.value }))}
                  placeholder="Enter reason for recovery..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={3}
                />
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="notifyUserRecover"
                  checked={recoverData.notifyUser}
                  onChange={(e) => setRecoverData(prev => ({ ...prev, notifyUser: e.target.checked }))}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <label htmlFor="notifyUserRecover" className="text-sm text-gray-700">
                  Notify user about account recovery
                </label>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setRecoverModal({ isOpen: false, userId: '', userName: '' });
                  setRecoverData({ recoveryReason: '', notifyUser: true });
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleRecover}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Recover User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action Modal */}
      {bulkActionModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Bulk {bulkActionModal.action}
            </h3>
            
            <p className="text-gray-600 mb-4">
              Are you sure you want to {bulkActionModal.action} {selectedUsers.length} users?
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason (optional)
              </label>
              <textarea
                value={bulkReason}
                onChange={(e) => setBulkReason(e.target.value)}
                placeholder="Enter reason for bulk action..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                rows={3}
              />
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setBulkActionModal({ isOpen: false, action: '' });
                  setBulkReason('');
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleBulkAction}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                Confirm {bulkActionModal.action}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;