'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  MapPin,
  Calendar,
  User,
  Package,
  AlertCircle,
  MoreHorizontal,
  RefreshCw
} from 'lucide-react';

import {
  AdminDonationQuery
} from '../../../types/admin';
import { useAdminContent } from '../../../hooks/admin';
import { enhancedAdminService } from '../../../services/enhancedAdminService';

const AdminDonationsPage: React.FC = () => {
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDonations, setSelectedDonations] = useState<string[]>([]);

  // Use the new admin content hook
  const {
    donations,
    donationsLoading: loading,
    donationsTotal: total,
    donationsTotalPages: totalPages,
    donationsQuery: filters,
    updateDonationsQuery: setFilters
  } = useAdminContent();

  // Pagination object for compatibility
  const pagination = {
    total,
    totalPages,
    currentPage: filters.page || 1,
    hasNext: (filters.page || 1) < totalPages,
    hasPrev: (filters.page || 1) > 1
  };
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    donationId: string;
    donationTitle: string;
  }>({
    isOpen: false,
    donationId: '',
    donationTitle: ''
  });
  const [deleteReason, setDeleteReason] = useState('');

  const statusOptions = ['ACTIVE', 'COMPLETED', 'CANCELLED', 'CLAIMED', 'EXPIRED'];
  const categoryOptions = [
    'FRUITS_VEGETABLES', 'DAIRY_EGGS', 'MEAT_POULTRY', 'SEAFOOD', 'GRAINS_CEREALS',
    'BAKED_GOODS', 'BEVERAGES', 'PREPARED_MEALS', 'CANNED_GOODS', 'FROZEN_FOODS'
  ];
  const urgencyOptions = ['LOW', 'MEDIUM', 'HIGH'];

  const loadDonations = async () => {
    // This function is handled by the useAdminContent hook
  };

  useEffect(() => {
    // Load donations is handled by the useAdminContent hook
  }, []);

  const handleFilterChange = (key: keyof AdminDonationQuery, value: string | number) => {
    setFilters({
      ...filters,
      [key]: value,
      page: key !== 'page' ? 1 : (typeof value === 'number' ? value : parseInt(value) || 1)
    });
  };

  const handleSearch = (searchTerm: string) => {
    setFilters({
      ...filters,
      search: searchTerm,
      page: 1
    });
  };

  const handlePageChange = (newPage: number) => {
    setFilters({
      ...filters,
      page: newPage
    });
  };

  const handleSelectDonation = (donationId: string) => {
    setSelectedDonations(prev =>
      prev.includes(donationId)
        ? prev.filter(id => id !== donationId)
        : [...prev, donationId]
    );
  };

  const handleSelectAll = () => {
    setSelectedDonations(
      selectedDonations.length === donations.length
        ? []
        : donations.map(d => d.id)
    );
  };

  const handleDeleteDonation = async () => {
    if (!deleteReason.trim()) return;

    try {
      await enhancedAdminService.deleteDonation(deleteModal.donationId, deleteReason);
      setDeleteModal({ isOpen: false, donationId: '', donationTitle: '' });
      setDeleteReason('');
      loadDonations();
    } catch (error) {
      console.error('Failed to delete donation:', error);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await enhancedAdminService.exportDonations('csv');
      enhancedAdminService.downloadFile(blob, 'donations-export.csv');
    } catch (error) {
      console.error('Failed to export donations:', error);
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatCategoryName = (category: string) => {
    return category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading && donations.length === 0) {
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
          <h1 className="text-2xl font-bold text-foreground">Donations Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage and review all platform donations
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
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          
          <button
            onClick={loadDonations}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search donations by title, description, or donor..."
                value={filters.search || ''}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
              />
            </div>
          </div>
          
          {showFilters && (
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
              
              <select
                value={filters.category || ''}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
              >
                <option value="">All Categories</option>
                {categoryOptions.map(category => (
                  <option key={category} value={category}>
                    {formatCategoryName(category)}
                  </option>
                ))}
              </select>
              
              <select
                value={filters.urgency || ''}
                onChange={(e) => handleFilterChange('urgency', e.target.value)}
                className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
              >
                <option value="">All Urgencies</option>
                {urgencyOptions.map(urgency => (
                  <option key={urgency} value={urgency}>{urgency}</option>
                ))}
              </select>
              
              <input
                type="date"
                value={filters.startDate || ''}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
              />
            </div>
          )}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-foreground">{pagination.total}</div>
          <div className="text-sm text-muted-foreground">Total Donations</div>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-success">
            {donations.filter(d => d.status === 'ACTIVE').length}
          </div>
          <div className="text-sm text-muted-foreground">Active</div>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-info">
            {donations.filter(d => d.status === 'COMPLETED').length}
          </div>
          <div className="text-sm text-muted-foreground">Completed</div>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <div className="text-2xl font-bold text-destructive">
            {donations.filter(d => d.status === 'CANCELLED').length}
          </div>
          <div className="text-sm text-muted-foreground">Cancelled</div>
        </div>
      </div>

      {/* Donations List */}
      <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
        {/* Table Header */}
        <div className="border-b border-border bg-muted px-6 py-3">
          <div className="flex items-center gap-4">
            <input
              type="checkbox"
              checked={selectedDonations.length === donations.length && donations.length > 0}
              onChange={handleSelectAll}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm font-medium text-foreground">
              {selectedDonations.length > 0 ? `${selectedDonations.length} selected` : 'Select all'}
            </span>
          </div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-border">
          {donations.map((donation) => (
            <motion.div
              key={donation.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 hover:bg-muted transition-colors"
            >
              <div className="flex items-start gap-4">
                                  <input
                    type="checkbox"
                    checked={selectedDonations.includes(donation.id)}
                    onChange={() => handleSelectDonation(donation.id)}
                    className="mt-1 rounded border-border text-primary focus:ring-primary"
                  />
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{donation.title}</h3>
                      <p className="text-muted-foreground mt-1 line-clamp-2">{donation.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        enhancedAdminService.getStatusBadgeColor(donation.status)
                      }`}>
                        {donation.status}
                      </span>
                      
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        enhancedAdminService.getUrgencyBadgeColor(donation.urgency || 'LOW')
                      }`}>
                        {donation.urgency || 'LOW'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {donation.quantity || 0} {donation.unit || 'units'} • {formatCategoryName(donation.category || 'unknown')}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {donation.donor?.name || 'Unknown Donor'}
                        {donation.donor?.isVerified && (
                          <span className="ml-1 text-success">✓</span>
                        )}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {donation.address?.city || 'Unknown'}, {donation.address?.state || 'Unknown'}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        Created {formatDate(donation.createdAt)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{donation.claimsCount || 0} claims</span>
                      <span>{donation.viewsCount || 0} views</span>
                      {donation.claimedBy && (
                        <span className="text-info">
                          Claimed by {typeof donation.claimedBy === 'string' ? donation.claimedBy : donation.claimedBy?.name || 'Unknown'}
                        </span>
                      )}
                      {donation.expiryDate && new Date(donation.expiryDate) < new Date() && (
                        <span className="flex items-center gap-1 text-destructive">
                          <AlertCircle className="h-4 w-4" />
                          Expired
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      <button
                        onClick={() => setDeleteModal({
                          isOpen: true,
                          donationId: donation.id,
                          donationTitle: donation.title
                        })}
                        className="p-2 text-muted-foreground hover:text-destructive rounded-lg hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      
                      <button className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors">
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
          <div className="border-t border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Page {pagination.currentPage} of {pagination.totalPages} • {pagination.total} total
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrev}
                  className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNext}
                  className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Delete Donation
            </h3>
            
            <p className="text-muted-foreground mb-4">
              Are you sure you want to delete &quot;{deleteModal.donationTitle}&quot;? This action cannot be undone.
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground mb-2">
                Reason for deletion *
              </label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Enter reason for deletion..."
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
                rows={3}
                required
              />
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setDeleteModal({ isOpen: false, donationId: '', donationTitle: '' });
                  setDeleteReason('');
                }}
                className="px-4 py-2 text-muted-foreground border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleDeleteDonation}
                disabled={!deleteReason.trim()}
                className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Delete Donation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDonationsPage;
