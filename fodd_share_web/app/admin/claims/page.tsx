'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Filter,
  Trash2,
  Eye,
  MapPin,
  Calendar,
  User,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  RefreshCw
} from 'lucide-react';

import {
  AdminClaim,
  AdminClaimQuery
} from '../../../types/admin';
import { enhancedAdminService } from '../../../services/enhancedAdminService';

const AdminClaimsPage: React.FC = () => {
  const [claims, setClaims] = useState<AdminClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    hasNext: false,
    hasPrev: false
  });

  const [filters, setFilters] = useState<AdminClaimQuery>({
    page: 1,
    limit: 10,
    status: '',
    claimantId: '',
    donationId: '',
    startDate: '',
    endDate: ''
  });

  const [showFilters, setShowFilters] = useState(false);
  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    claimId: string;
    donationTitle: string;
  }>({
    isOpen: false,
    claimId: '',
    donationTitle: ''
  });
  const [deleteReason, setDeleteReason] = useState('');

  const statusOptions = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

  const loadClaims = useCallback(async () => {
    try {
      setLoading(true);
      const response = await enhancedAdminService.getClaims(filters);
      setClaims(response.claims || response.data || []);
      setPagination({
        total: response.total,
        totalPages: response.totalPages,
        currentPage: filters.page || 1,
        hasNext: (filters.page || 1) < response.totalPages,
        hasPrev: (filters.page || 1) > 1
      });
    } catch (error) {
      console.error('Failed to load claims:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleFilterChange = (key: keyof AdminClaimQuery, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : (typeof value === 'number' ? value : parseInt(value) || 1)
    }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  const handleSelectClaim = (claimId: string) => {
    setSelectedClaims(prev =>
      prev.includes(claimId)
        ? prev.filter(id => id !== claimId)
        : [...prev, claimId]
    );
  };

  const handleSelectAll = () => {
    setSelectedClaims(
      selectedClaims.length === claims.length
        ? []
        : claims.map(c => c.id)
    );
  };

  const handleDeleteClaim = async () => {
    if (!deleteReason.trim()) return;

    try {
      await enhancedAdminService.deleteClaim(deleteModal.claimId, deleteReason);
      setDeleteModal({ isOpen: false, claimId: '', donationTitle: '' });
      setDeleteReason('');
      loadClaims();
    } catch (error) {
      console.error('Failed to delete claim:', error);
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'CANCELLED':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'IN_PROGRESS':
        return <Clock className="h-4 w-4 text-blue-600" />;
      case 'PENDING':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  if (loading && claims.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="w-48 h-8 bg-muted rounded animate-pulse"></div>
          <div className="flex gap-4">
            <div className="w-32 h-10 bg-muted rounded animate-pulse"></div>
            <div className="w-24 h-10 bg-muted rounded animate-pulse"></div>
          </div>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-card rounded-lg p-6 h-32 animate-pulse">
              <div className="flex items-center justify-between mb-4">
                <div className="w-48 h-6 bg-muted rounded"></div>
                <div className="w-20 h-6 bg-muted rounded"></div>
              </div>
              <div className="w-full h-16 bg-muted/50 rounded"></div>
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
          <h1 className="text-2xl font-bold text-foreground">Claims Management</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and manage donation claims across the platform
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors"
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
          
          <button
            onClick={loadClaims}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <select
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
            >
              <option value="">All Statuses</option>
              {statusOptions.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              placeholder="Start Date"
              className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
            />
            
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              placeholder="End Date"
              className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
            />
            
            <input
              type="text"
              value={filters.claimantId || ''}
              onChange={(e) => handleFilterChange('claimantId', e.target.value)}
              placeholder="Claimant ID"
              className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
            />
          </div>
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-foreground">{pagination.total}</div>
          <div className="text-sm text-muted-foreground">Total Claims</div>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-warning">
            {claims.filter(c => c.status === 'PENDING').length}
          </div>
          <div className="text-sm text-muted-foreground">Pending</div>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-info">
            {claims.filter(c => c.status === 'IN_PROGRESS').length}
          </div>
          <div className="text-sm text-muted-foreground">In Progress</div>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-success">
            {claims.filter(c => c.status === 'COMPLETED').length}
          </div>
          <div className="text-sm text-muted-foreground">Completed</div>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-destructive">
            {claims.filter(c => c.status === 'CANCELLED').length}
          </div>
          <div className="text-sm text-muted-foreground">Cancelled</div>
        </div>
      </div>

      {/* Claims List */}
      <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
        {/* Table Header */}
        <div className="border-b border-border bg-muted px-6 py-3">
          <div className="flex items-center gap-4">
            <input
              type="checkbox"
              checked={selectedClaims.length === claims.length && claims.length > 0}
              onChange={handleSelectAll}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm font-medium text-foreground">
              {selectedClaims.length > 0 ? `${selectedClaims.length} selected` : 'Select all'}
            </span>
          </div>
        </div>

        {/* Claims List */}
        <div className="divide-y divide-gray-200">
          {claims.map((claim) => (
            <motion.div
              key={claim.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start gap-4">
                <input
                  type="checkbox"
                  checked={selectedClaims.includes(claim.id)}
                  onChange={() => handleSelectClaim(claim.id)}
                  className="mt-1 rounded border-gray-300 text-primary focus:ring-primary"
                />
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {claim.donation?.title || 'Unknown Donation'}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {claim.donation?.quantity || 0} {claim.donation?.unit || 'units'} of {claim.donation?.category || 'unknown category'}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {getStatusIcon(claim.status)}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        enhancedAdminService.getStatusBadgeColor(claim.status)
                      }`}>
                        {claim.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        Claimant: {claim.claimant?.name || 'Unknown'}
                        {claim.claimant?.isVerified && (
                          <span className="ml-1 text-green-600">✓</span>
                        )}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        Donor: {claim.donor?.name || 'Unknown'}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        Claimed {formatDate(claim.createdAt)}
                      </span>
                    </div>
                  </div>
                  
                  {claim.scheduledPickupTime && (
                    <div className="mb-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-blue-400" />
                        <span className="text-blue-600">
                          Scheduled pickup: {formatDate(claim.scheduledPickupTime!)}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {claim.completedAt && (
                    <div className="mb-3">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-400" />
                        <span className="text-green-600">
                          Completed: {formatDate(claim.completedAt)}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {claim.notes && (
                    <div className="mb-3">
                      <div className="text-sm text-gray-600">
                        <strong>Notes:</strong> {claim.notes}
                      </div>
                    </div>
                  )}
                  
                  {claim.pickupLocation && (
                    <div className="mb-3">
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">
                          Pickup location: {claim.pickupLocation!}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Claim ID: {claim.id}</span>
                      <span>Donation ID: {claim.donation?.id || 'N/A'}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      <button
                        onClick={() => setDeleteModal({
                          isOpen: true,
                          claimId: claim.id,
                          donationTitle: claim.donation?.title || 'Unknown Donation'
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
              Delete Claim
            </h3>
            
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete the claim for &quot;{deleteModal.donationTitle}&quot;? This action cannot be undone.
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
                  setDeleteModal({ isOpen: false, claimId: '', donationTitle: '' });
                  setDeleteReason('');
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleDeleteClaim}
                disabled={!deleteReason.trim()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Delete Claim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminClaimsPage;
