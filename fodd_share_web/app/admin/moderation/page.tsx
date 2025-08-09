'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  Flag,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  Trash2,
  Clock,
  User,
  FileText,
  Star,
  MessageSquare,
  RefreshCw,
  Filter,
  Search,
  MoreHorizontal
} from 'lucide-react';
import { useAdminModeration } from '../../../hooks/admin/useAdminModeration';

const AdminModerationPage: React.FC = () => {
  const {
    items,
    loading,
    error,
    total,
    totalPages,
    query,
    updateQuery,
    refreshItems,
    approveItem,
    rejectItem,
    flagItem,
    bulkModerate,
    deleteContent,
    restoreContent,
    getStats,
    actionLoading
  } = useAdminModeration();

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    type: 'approve' | 'reject' | 'flag' | 'delete';
    itemId?: string;
    itemTitle?: string;
  }>({
    isOpen: false,
    type: 'approve'
  });

  const stats = getStats();

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'donation': return <FileText className="w-4 h-4" />;
      case 'claim': return <Shield className="w-4 h-4" />;
      case 'rating': return <Star className="w-4 h-4" />;
      case 'comment': return <MessageSquare className="w-4 h-4" />;
      case 'profile': return <User className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'flagged': return <Flag className="w-4 h-4 text-orange-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleItemSelection = (itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSelectAll = () => {
    setSelectedItems(
      selectedItems.length === items.length
        ? []
        : items.map(item => item.id)
    );
  };

  const handleAction = async (action: 'approve' | 'reject' | 'flag', itemId: string, reason?: string) => {
    try {
      switch (action) {
        case 'approve':
          await approveItem(itemId, reason);
          break;
        case 'reject':
          await rejectItem(itemId, reason || 'Content does not meet community guidelines');
          break;
        case 'flag':
          await flagItem(itemId, reason || 'Content flagged for review');
          break;
      }
      setActionModal({ isOpen: false, type: 'approve' });
    } catch (error) {
      console.error('Action failed:', error);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedItems.length === 0) return;

    try {
      await bulkModerate(selectedItems, {
        action: action as any,
        reason: `Bulk ${action} by admin`,
        notifyUser: true
      });
      setSelectedItems([]);
    } catch (error) {
      console.error('Bulk action failed:', error);
    }
  };

  if (loading && items.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Content Moderation</h1>
          <p className="text-gray-600 mt-1">
            Review and moderate platform content for community standards
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              showFilters 
                ? 'bg-primary text-white'
                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          
          <button
            onClick={refreshItems}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-gray-900">{stats.pending}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-green-600">{stats.approved}</div>
              <div className="text-sm text-gray-600">Approved</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-red-600">{stats.rejected}</div>
              <div className="text-sm text-gray-600">Rejected</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Flag className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-orange-600">{stats.flagged}</div>
              <div className="text-sm text-gray-600">Flagged</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-blue-600">{stats.processed}</div>
              <div className="text-sm text-gray-600">Processed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
              <select
                value={query.type || ''}
                onChange={(e) => updateQuery({ type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Types</option>
                <option value="donation">Donations</option>
                <option value="claim">Claims</option>
                <option value="rating">Ratings</option>
                <option value="comment">Comments</option>
                <option value="profile">Profiles</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={query.status || ''}
                onChange={(e) => updateQuery({ status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="flagged">Flagged</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                value={query.priority || ''}
                onChange={(e) => updateQuery({ priority: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Priorities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={query.search || ''}
                  onChange={(e) => updateQuery({ search: e.target.value })}
                  placeholder="Search content..."
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Bulk Actions */}
      {selectedItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-blue-800">
                {selectedItems.length} item(s) selected
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkAction('approve')}
                disabled={actionLoading}
                className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                Approve All
              </button>
              <button
                onClick={() => handleBulkAction('reject')}
                disabled={actionLoading}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                Reject All
              </button>
              <button
                onClick={() => handleBulkAction('flag')}
                disabled={actionLoading}
                className="px-3 py-1 bg-orange-600 text-white rounded text-sm hover:bg-orange-700 disabled:opacity-50 transition-colors"
              >
                Flag All
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Content List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Moderation Queue</h2>
            
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={selectedItems.length === items.length && items.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-gray-300"
                />
                Select All
              </label>
              
              <span className="text-sm text-gray-600">
                {total} total items
              </span>
            </div>
          </div>
        </div>
        
        {items.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => handleItemSelection(item.id)}
                    className="mt-1 rounded border-gray-300"
                  />
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(item.type)}
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {item.content.title || `${item.type} Content`}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {item.content.description}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(item.priority)}`}>
                          {item.priority}
                        </span>
                        {getStatusIcon(item.status)}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center gap-4">
                        <span>Reporter: {item.reporter.name}</span>
                        <span>Reported: {item.reported.name}</span>
                        <span>Reason: {item.reason}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        
                        {item.status === 'pending' && (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleAction('approve', item.id)}
                              disabled={actionLoading}
                              className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors"
                              title="Approve"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleAction('reject', item.id)}
                              disabled={actionLoading}
                              className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                              title="Reject"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleAction('flag', item.id)}
                              disabled={actionLoading}
                              className="p-1 text-orange-600 hover:bg-orange-100 rounded transition-colors"
                              title="Flag"
                            >
                              <Flag className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                        
                        <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Content to Moderate</h3>
            <p className="text-gray-600">
              {query.status || query.type || query.search 
                ? 'No content matches your current filters.'
                : 'All content has been reviewed. Great job!'
              }
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {((query.page || 1) - 1) * (query.limit || 10) + 1} to{' '}
            {Math.min((query.page || 1) * (query.limit || 10), total)} of {total} results
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateQuery({ page: (query.page || 1) - 1 })}
              disabled={(query.page || 1) <= 1}
              className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            
            <span className="px-3 py-1 text-sm">
              Page {query.page || 1} of {totalPages}
            </span>
            
            <button
              onClick={() => updateQuery({ page: (query.page || 1) + 1 })}
              disabled={(query.page || 1) >= totalPages}
              className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminModerationPage;
