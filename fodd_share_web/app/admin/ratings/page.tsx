'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Filter,
  Trash2,
  Eye,
  Star,
  Flag,
  User,
  Calendar,
  MessageCircle,
  AlertTriangle,
  MoreHorizontal,
  RefreshCw
} from 'lucide-react';

import {
  AdminRating,
  AdminRatingQuery
} from '../../../types/admin';
import { enhancedAdminService } from '../../../services/enhancedAdminService';

const AdminRatingsPage: React.FC = () => {
  const [ratings, setRatings] = useState<AdminRating[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    hasNext: false,
    hasPrev: false
  });

  const [filters, setFilters] = useState<AdminRatingQuery>({
    page: 1,
    limit: 10,
    type: '',
    minScore: undefined,
    maxScore: undefined,
    flaggedOnly: false,
    fromUserId: '',
    toUserId: ''
  });

  const [showFilters, setShowFilters] = useState(false);
  const [selectedRatings, setSelectedRatings] = useState<string[]>([]);
  
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    ratingId: string;
    fromUser: string;
    toUser: string;
  }>({
    isOpen: false,
    ratingId: '',
    fromUser: '',
    toUser: ''
  });
  
  const [flagModal, setFlagModal] = useState<{
    isOpen: boolean;
    ratingId: string;
    fromUser: string;
    toUser: string;
  }>({
    isOpen: false,
    ratingId: '',
    fromUser: '',
    toUser: ''
  });
  
  const [deleteReason, setDeleteReason] = useState('');
  const [flagReason, setFlagReason] = useState('');

  const typeOptions = ['DONOR', 'RECIPIENT', 'GENERAL'];

  const loadRatings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await enhancedAdminService.getRatings(filters);
      setRatings(response.ratings || response.data || []);
      setPagination({
        total: response.total,
        totalPages: response.totalPages,
        currentPage: filters.page || 1,
        hasNext: (filters.page || 1) < response.totalPages,
        hasPrev: (filters.page || 1) > 1
      });
    } catch (error) {
      console.error('Failed to load ratings:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  const handleFilterChange = (key: keyof AdminRatingQuery, value: string | number | boolean) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : (typeof value === 'number' ? value : parseInt(String(value)) || 1)
    }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  const handleSelectRating = (ratingId: string) => {
    setSelectedRatings(prev =>
      prev.includes(ratingId)
        ? prev.filter(id => id !== ratingId)
        : [...prev, ratingId]
    );
  };

  const handleSelectAll = () => {
    setSelectedRatings(
      selectedRatings.length === ratings.length
        ? []
        : ratings.map(r => r.id)
    );
  };

  const handleDeleteRating = async () => {
    if (!deleteReason.trim()) return;

    try {
      await enhancedAdminService.deleteRating(deleteModal.ratingId, deleteReason);
      setDeleteModal({ isOpen: false, ratingId: '', fromUser: '', toUser: '' });
      setDeleteReason('');
      loadRatings();
    } catch (error) {
      console.error('Failed to delete rating:', error);
    }
  };

  const handleFlagRating = async () => {
    if (!flagReason.trim()) return;

    try {
      await enhancedAdminService.flagRating(flagModal.ratingId, flagReason);
      setFlagModal({ isOpen: false, ratingId: '', fromUser: '', toUser: '' });
      setFlagReason('');
      loadRatings();
    } catch (error) {
      console.error('Failed to flag rating:', error);
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (score: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < score
            ? 'text-yellow-400 fill-current'
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-green-600';
    if (score >= 3) return 'text-yellow-600';
    if (score >= 2) return 'text-orange-600';
    return 'text-red-600';
  };

  if (loading && ratings.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="w-48 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="flex gap-4">
            <div className="w-32 h-10 bg-gray-200 rounded animate-pulse"></div>
            <div className="w-24 h-10 bg-gray-200 rounded animate-pulse"></div>
          </div>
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
          <h1 className="text-2xl font-bold text-gray-900">Ratings Management</h1>
          <p className="text-gray-600 mt-1">
            Monitor and manage user ratings and feedback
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
            onClick={loadRatings}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <select
              value={filters.type || ''}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">All Types</option>
              {typeOptions.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            
            <input
              type="number"
              min="1"
              max="5"
              value={filters.minScore || ''}
              onChange={(e) => handleFilterChange('minScore', parseInt(e.target.value) || 0)}
              placeholder="Min Score"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            
            <input
              type="number"
              min="1"
              max="5"
              value={filters.maxScore || ''}
              onChange={(e) => handleFilterChange('maxScore', parseInt(e.target.value) || 5)}
              placeholder="Max Score"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="flaggedOnly"
                checked={filters.flaggedOnly}
                onChange={(e) => handleFilterChange('flaggedOnly', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="flaggedOnly" className="text-sm text-gray-700">
                Flagged Only
              </label>
            </div>
            
            <input
              type="text"
              value={filters.fromUserId || ''}
              onChange={(e) => handleFilterChange('fromUserId', e.target.value)}
              placeholder="From User ID"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{pagination.total}</div>
          <div className="text-sm text-gray-600">Total Ratings</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-green-600">
            {ratings.filter(r => (r.score || r.rating || 0) >= 4).length}
          </div>
          <div className="text-sm text-gray-600">High Rated (4-5★)</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600">
            {ratings.filter(r => (r.score || r.rating || 0) === 3).length}
          </div>
          <div className="text-sm text-gray-600">Average (3★)</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-red-600">
            {ratings.filter(r => (r.score || r.rating || 0) <= 2).length}
          </div>
          <div className="text-sm text-gray-600">Low Rated (1-2★)</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="text-2xl font-bold text-orange-600">
            {ratings.filter(r => r.isFlagged).length}
          </div>
          <div className="text-sm text-gray-600">Flagged</div>
        </div>
      </div>

      {/* Ratings List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Table Header */}
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-3">
          <div className="flex items-center gap-4">
            <input
              type="checkbox"
              checked={selectedRatings.length === ratings.length && ratings.length > 0}
              onChange={handleSelectAll}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm font-medium text-gray-700">
              {selectedRatings.length > 0 ? `${selectedRatings.length} selected` : 'Select all'}
            </span>
          </div>
        </div>

        {/* Ratings List */}
        <div className="divide-y divide-gray-200">
          {ratings.map((rating) => (
            <motion.div
              key={rating.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start gap-4">
                <input
                  type="checkbox"
                  checked={selectedRatings.includes(rating.id)}
                  onChange={() => handleSelectRating(rating.id)}
                  className="mt-1 rounded border-gray-300 text-primary focus:ring-primary"
                />
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-1">
                          {renderStars(rating.score || rating.rating || 0)}
                        </div>
                        <span className={`text-lg font-semibold ${getScoreColor(rating.score || rating.rating || 0)}`}>
                          {rating.score || rating.rating || 0}/5
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          rating.type === 'DONOR' ? 'bg-blue-100 text-blue-800' :
                          rating.type === 'RECIPIENT' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {rating.type}
                        </span>
                      </div>
                      
                      {rating.comment && (
                        <div className="bg-gray-50 rounded-lg p-3 mb-3">
                          <div className="flex items-start gap-2">
                            <MessageCircle className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                            <p className="text-gray-700 text-sm">{rating.comment}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {rating.isFlagged && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                          <Flag className="h-3 w-3" />
                          Flagged
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        From: {rating.fromUser?.name || 'Unknown'}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        To: {rating.toUser?.name || 'Unknown'}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        {formatDate(rating.createdAt)}
                      </span>
                    </div>
                  </div>
                  
                  {rating.isFlagged && rating.flagReason && (
                    <div className="mb-3">
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-sm font-medium text-red-800">Flag Reason:</div>
                            <div className="text-sm text-red-700">{rating.flagReason}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Rating ID: {rating.id}</span>
                      {rating.relatedDonationId && (
                        <span>Donation: {rating.relatedDonationId}</span>
                      )}
                      {rating.relatedClaimId && (
                        <span>Claim: {rating.relatedClaimId}</span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      {!rating.isFlagged && (
                        <button
                          onClick={() => setFlagModal({
                            isOpen: true,
                            ratingId: rating.id,
                            fromUser: rating.fromUser?.name || 'Unknown',
                            toUser: rating.toUser?.name || 'Unknown'
                          })}
                          className="p-2 text-gray-400 hover:text-orange-600 rounded-lg hover:bg-orange-50 transition-colors"
                        >
                          <Flag className="h-4 w-4" />
                        </button>
                      )}
                      
                      <button
                        onClick={() => setDeleteModal({
                          isOpen: true,
                          ratingId: rating.id,
                          fromUser: rating.fromUser?.name || 'Unknown',
                          toUser: rating.toUser?.name || 'Unknown'
                        })}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      
                      <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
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
              Delete Rating
            </h3>
            
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete the rating from &quot;{deleteModal.fromUser}&quot; to &quot;{deleteModal.toUser}&quot;? This action cannot be undone.
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for deletion *
              </label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Enter reason for deletion..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                rows={3}
                required
              />
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setDeleteModal({ isOpen: false, ratingId: '', fromUser: '', toUser: '' });
                  setDeleteReason('');
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleDeleteRating}
                disabled={!deleteReason.trim()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Delete Rating
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Flag Modal */}
      {flagModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Flag Rating
            </h3>
            
            <p className="text-gray-600 mb-4">
              Flag the rating from &quot;{flagModal.fromUser}&quot; to &quot;{flagModal.toUser}&quot; as inappropriate.
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for flagging *
              </label>
              <textarea
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                placeholder="Enter reason for flagging..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                rows={3}
                required
              />
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setFlagModal({ isOpen: false, ratingId: '', fromUser: '', toUser: '' });
                  setFlagReason('');
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleFlagRating}
                disabled={!flagReason.trim()}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Flag Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRatingsPage;
