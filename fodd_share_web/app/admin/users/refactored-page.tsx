'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  UserCheck,
  UserX,
  AlertTriangle,
  Eye,
  Trash2,
  RotateCcw,
  Shield,
  Mail,
  Phone,
  Calendar,
  MoreHorizontal
} from 'lucide-react';

import {
  AdminStatsOverview,
  DeletedUser,
  SoftDeleteUser,
  RecoverUser,
  BulkAction
} from '../../../types/admin';
import { enhancedAdminService } from '../../../services/enhancedAdminService';
import { adminService } from '../../../services/adminService';

// Shared Components
import DataTable, { Column } from '../../../components/admin/shared/tables/DataTable';
import Pagination from '../../../components/admin/shared/tables/Pagination';
import SearchInput from '../../../components/admin/shared/filters/SearchInput';
import StatusFilter from '../../../components/admin/shared/filters/StatusFilter';
import StatCard from '../../../components/admin/shared/stats/StatCard';
import ConfirmModal from '../../../components/admin/shared/modals/ConfirmModal';
import ReasonModal from '../../../components/admin/shared/modals/ReasonModal';

// Custom Hooks
import useAdminData from '../../../hooks/admin/useAdminData';
import useBulkActions from '../../../hooks/admin/useBulkActions';
import useModal from '../../../hooks/admin/useModal';

interface UserFilters {
  page: number;
  limit: number;
  role: string;
  userType: string;
  isVerified: string;
  isActive: string;
  search: string;
}

const RefactoredUsersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'active' | 'deleted'>('active');
  const [stats, setStats] = useState<AdminStatsOverview | null>(null);

  // Active Users Data
  const activeUsersData = useAdminData<AdminUser, UserFilters>({
    fetchFn: adminService.getUserManagement,
    initialQuery: { role: '', userType: '', isVerified: '', isActive: '', search: '' }
  });

  // Deleted Users Data  
  const deletedUsersData = useAdminData<DeletedUser, { page: number; limit: number }>({
    fetchFn: ({ page, limit }) => enhancedAdminService.getDeletedUsers(page, limit),
    initialQuery: {}
  });

  // Current data based on active tab
  const currentData = activeTab === 'active' ? activeUsersData : deletedUsersData;

  // Bulk Actions Configuration
  const bulkActions = {
    active: [
      { id: 'verify', label: 'Verify', color: 'success' as const },
      { id: 'deactivate', label: 'Deactivate', color: 'warning' as const },
      { id: 'delete', label: 'Delete', color: 'danger' as const, requiresReason: true }
    ],
    deleted: [
      { id: 'recover', label: 'Recover', color: 'success' as const }
    ]
  };

  const bulkActionsHandler = useBulkActions({
    actions: bulkActions[activeTab],
    onAction: async (actionId, selectedIds, reason) => {
      const bulkAction: BulkAction = {
        ids: selectedIds,
        action: actionId as 'delete' | 'suspend' | 'activate' | 'verify',
        reason
      };
      await enhancedAdminService.performBulkAction(bulkAction);
      currentData.refresh();
    }
  });

  // Modals
  const deleteModal = useModal<{ userId: string; userName: string }>();
  const recoverModal = useModal<{ userId: string; userName: string }>();

  // User Actions
  const handleSoftDelete = async (reason: string, notifyUser: boolean = true) => {
    if (!deleteModal.data) return;
    
    await enhancedAdminService.softDeleteUser(deleteModal.data.userId, {
      reason,
      notifyUser
    });
    
    deleteModal.close();
    activeUsersData.refresh();
  };

  const handleRecover = async (reason: string = '', notifyUser: boolean = true) => {
    if (!recoverModal.data) return;
    
    await enhancedAdminService.recoverUser(recoverModal.data.userId, {
      recoveryReason: reason,
      notifyUser
    });
    
    recoverModal.close();
    deletedUsersData.refresh();
  };

  // Table Columns Configuration
  const activeUserColumns: Column<AdminUser>[] = [
    {
      key: 'profile',
      title: 'User',
      render: (_, user) => (
        <div>
          <div className="font-semibold text-gray-900">
            {user.profile?.firstName && user.profile?.lastName
              ? `${user.profile.firstName} ${user.profile.lastName}`
              : user.profile?.organizationName || user.email
            }
          </div>
          <div className="text-sm text-gray-600">{user.email}</div>
        </div>
      )
    },
    {
      key: 'role',
      title: 'Role & Type',
      render: (_, user) => (
        <div className="space-y-1">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
          }`}>
            {user.role}
          </span>
          <div className="text-xs text-gray-500">{user.userType}</div>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (_, user) => (
        <div className="space-y-1">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {user.isActive ? 'Active' : 'Inactive'}
          </div>
          {user.isVerified && (
            <div className="text-xs text-green-600">✓ Verified</div>
          )}
        </div>
      )
    },
    {
      key: 'createdAt',
      title: 'Joined',
      render: (createdAt) => (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="h-4 w-4" />
          {new Date(createdAt).toLocaleDateString()}
        </div>
      )
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, user) => (
        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => deleteModal.open({ userId: user.id, userName: user.email })}
            className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      )
    }
  ];

  const deletedUserColumns: Column<DeletedUser>[] = [
    {
      key: 'profile',
      title: 'User',
      render: (_, user) => (
        <div>
          <div className="font-semibold text-gray-900">
            {user.profile?.firstName && user.profile?.lastName
              ? `${user.profile.firstName} ${user.profile.lastName}`
              : user.profile?.organizationName || user.email
            }
          </div>
          <div className="text-sm text-gray-600">{user.email}</div>
        </div>
      )
    },
    {
      key: 'deletionInfo',
      title: 'Deletion Info',
      render: (_, user) => (
        <div className="space-y-1">
          <div className="text-sm text-red-600">
            Deleted {user.daysSinceDeletion} days ago
          </div>
          <div className="text-xs text-gray-500">
            {user.totalDonations} donations, {user.totalClaims} claims
          </div>
        </div>
      )
    },
    {
      key: 'canRecover',
      title: 'Status',
      render: (canRecover) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          canRecover ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
        }`}>
          {canRecover ? 'Recoverable' : 'Non-recoverable'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, user) => (
        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <Eye className="h-4 w-4" />
          </button>
          {user.canRecover && (
            <button
              onClick={() => recoverModal.open({ userId: user.id, userName: user.email })}
              className="p-2 text-gray-400 hover:text-green-600 rounded-lg hover:bg-green-50 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      )
    }
  ];

  // Filter Options
  const roleOptions = [
    { value: 'donor', label: 'Donor' },
    { value: 'recipient', label: 'Recipient' },
    { value: 'organization', label: 'Organization' },
    { value: 'charity', label: 'Charity' },
    { value: 'volunteer', label: 'Volunteer' },
    { value: 'admin', label: 'Admin' }
  ];

  const userTypeOptions = [
    { value: 'individual', label: 'Individual' },
    { value: 'organization', label: 'Organization' },
    { value: 'business', label: 'Business' }
  ];

  const verificationOptions = [
    { value: 'true', label: 'Verified' },
    { value: 'false', label: 'Unverified' }
  ];

  const statusOptions = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' }
  ];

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
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={Users}
            color="#3B82F6"
          />
          <StatCard
            title="Active Users"
            value={stats.activeUsers}
            icon={UserCheck}
            color="#10B981"
          />
          <StatCard
            title="Deleted Users"
            value={stats.deletedUsers}
            icon={UserX}
            color="#EF4444"
          />
          <StatCard
            title="Pending Verification"
            value={stats.pendingVerifications}
            icon={AlertTriangle}
            color="#F59E0B"
          />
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

      {/* Filters */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
          <SearchInput
            value={currentData.query.search || ''}
            onChange={(value) => currentData.updateQuery({ search: value })}
            placeholder="Search users..."
            className="lg:col-span-2"
          />
          
          {activeTab === 'active' && (
            <>
              <StatusFilter
                value={currentData.query.role || ''}
                onChange={(value) => currentData.updateQuery({ role: value })}
                options={roleOptions}
                placeholder="All Roles"
              />
              
              <StatusFilter
                value={currentData.query.userType || ''}
                onChange={(value) => currentData.updateQuery({ userType: value })}
                options={userTypeOptions}
                placeholder="All Types"
              />
              
              <StatusFilter
                value={currentData.query.isVerified || ''}
                onChange={(value) => currentData.updateQuery({ isVerified: value })}
                options={verificationOptions}
                placeholder="All Verification"
              />
              
              <StatusFilter
                value={currentData.query.isActive || ''}
                onChange={(value) => currentData.updateQuery({ isActive: value })}
                options={statusOptions}
                placeholder="All Status"
              />
            </>
          )}
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {bulkActionsHandler.selectedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-blue-800 font-medium">
              {bulkActionsHandler.selectedCount} users selected
            </span>
            
            <div className="flex items-center gap-2">
              {bulkActions[activeTab].map((action) => (
                <button
                  key={action.id}
                  onClick={() => bulkActionsHandler.openActionModal(action.id)}
                  className={`px-3 py-1 text-white rounded-md text-sm transition-colors ${
                    action.color === 'danger' ? 'bg-red-600 hover:bg-red-700' :
                    action.color === 'warning' ? 'bg-yellow-600 hover:bg-yellow-700' :
                    action.color === 'success' ? 'bg-green-600 hover:bg-green-700' :
                    'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Data Table */}
      <DataTable
        data={currentData.data}
        columns={activeTab === 'active' ? activeUserColumns : deletedUserColumns}
        loading={currentData.loading}
        selectable
        selectedItems={bulkActionsHandler.selectedItems}
        onSelectionChange={(selectedIds) => {
          selectedIds.forEach(id => {
            if (!bulkActionsHandler.isSelected(id)) {
              bulkActionsHandler.selectItem(id);
            }
          });
        }}
        onSelectAll={() => bulkActionsHandler.selectAll(currentData.data.map(item => item.id))}
        getItemId={(item) => item.id}
        emptyMessage={`No ${activeTab} users found`}
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentData.query.page}
        totalPages={currentData.totalPages}
        total={currentData.total}
        limit={currentData.query.limit}
        onPageChange={(page) => currentData.updateQuery({ page })}
        onLimitChange={(limit) => currentData.updateQuery({ limit })}
      />

      {/* Delete Modal */}
      <ReasonModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleSoftDelete}
        title="Soft Delete User"
        message={`Are you sure you want to soft delete "${deleteModal.data?.userName}"? The user will be able to be recovered within 90 days.`}
        reasonLabel="Reason for deletion"
        reasonPlaceholder="Enter reason for deletion..."
        confirmText="Soft Delete User"
        showNotifyOption
        notifyLabel="Notify user about account suspension"
        required
      />

      {/* Recover Modal */}
      <ReasonModal
        isOpen={recoverModal.isOpen}
        onClose={recoverModal.close}
        onConfirm={handleRecover}
        title="Recover User"
        message={`Are you sure you want to recover "${recoverModal.data?.userName}"? This will restore their account and access.`}
        reasonLabel="Recovery reason (optional)"
        reasonPlaceholder="Enter reason for recovery..."
        confirmText="Recover User"
        showNotifyOption
        notifyLabel="Notify user about account recovery"
        required={false}
      />

      {/* Bulk Action Modal */}
      {bulkActionsHandler.showActionModal && bulkActionsHandler.currentAction && (
        <ReasonModal
          isOpen={bulkActionsHandler.showActionModal}
          onClose={bulkActionsHandler.closeActionModal}
          onConfirm={(reason) => bulkActionsHandler.executeAction(reason)}
          title={`Bulk ${bulkActionsHandler.currentAction.label}`}
          message={`Are you sure you want to ${bulkActionsHandler.currentAction.label.toLowerCase()} ${bulkActionsHandler.selectedCount} users?`}
          reasonLabel="Reason (optional)"
          reasonPlaceholder="Enter reason for bulk action..."
          confirmText={`Confirm ${bulkActionsHandler.currentAction.label}`}
          required={bulkActionsHandler.currentAction.requiresReason || false}
          loading={bulkActionsHandler.executing}
        />
      )}
    </div>
  );
};

export default RefactoredUsersPage;
