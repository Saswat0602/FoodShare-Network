'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  X,
  Eye,
  User,
  Calendar,
  MessageCircle
} from 'lucide-react';
import adminService from '../../../services/adminService';
import { AdminReport } from '../../../types/admin';

export default function AdminReports() {
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<AdminReport | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    type: '',
    status: ''
  });

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminService.getReports(
        pagination.page,
        pagination.limit,
        {
          type: filters.type || undefined,
          status: filters.status || undefined,
        }
      );
      setReports(response.data);
      setPagination(prev => ({
        ...prev,
        total: response.total,
        totalPages: response.totalPages
      }));
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleStatusUpdate = async (reportId: string, status: string, resolution?: string) => {
    try {
      await adminService.updateReportStatus(reportId, status, resolution);
      fetchReports(); // Refresh the list
      setSelectedReport(null);
    } catch (error) {
      console.error('Error updating report:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      PENDING: 'bg-warning/10 text-warning',
      UNDER_REVIEW: 'bg-info/10 text-info',
      RESOLVED: 'bg-success/10 text-success',
      DISMISSED: 'bg-muted text-muted-foreground'
    };
    return colors[status as keyof typeof colors] || 'bg-muted text-muted-foreground';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SAFETY_CONCERN':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case 'SPAM':
        return <X className="h-4 w-4 text-warning" />;
      case 'HARASSMENT':
        return <User className="h-4 w-4 text-destructive" />;
      default:
        return <MessageCircle className="h-4 w-4 text-info" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reports Management</h1>
        <p className="text-muted-foreground mt-1">
          Review and manage user reports and platform issues
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card p-6 rounded-lg shadow-sm border border-border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-warning">
                {(reports || []).filter(r => r.status === 'PENDING').length}
              </p>
            </div>
            <Clock className="h-8 w-8 text-warning" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card p-6 rounded-lg shadow-sm border border-border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Under Review</p>
              <p className="text-2xl font-bold text-info">
                {(reports || []).filter(r => r.status === 'UNDER_REVIEW').length}
              </p>
            </div>
            <Eye className="h-8 w-8 text-info" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card p-6 rounded-lg shadow-sm border border-border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Resolved</p>
              <p className="text-2xl font-bold text-success">
                {(reports || []).filter(r => r.status === 'RESOLVED').length}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-success" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card p-6 rounded-lg shadow-sm border border-border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Dismissed</p>
              <p className="text-2xl font-bold text-muted-foreground">
                {(reports || []).filter(r => r.status === 'DISMISSED').length}
              </p>
            </div>
            <X className="h-8 w-8 text-muted-foreground" />
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
        <div className="flex flex-col md:flex-row gap-4">
          <select
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
            className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
          >
            <option value="">All Types</option>
            <option value="INAPPROPRIATE_CONTENT">Inappropriate Content</option>
            <option value="FAKE_DONATION">Fake Donation</option>
            <option value="NO_SHOW">No Show</option>
            <option value="POOR_QUALITY">Poor Quality</option>
            <option value="SAFETY_CONCERN">Safety Concern</option>
            <option value="SPAM">Spam</option>
            <option value="HARASSMENT">Harassment</option>
            <option value="OTHER">Other</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
            className="px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="RESOLVED">Resolved</option>
            <option value="DISMISSED">Dismissed</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Report Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Reporter
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Reported User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-border">
                {(reports || []).map((report) => (
                  <motion.tr
                    key={report.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-muted"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getTypeIcon(report.type)}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-foreground">
                            {report.type.replace(/_/g, ' ')}
                          </div>
                          <div className="text-sm text-muted-foreground max-w-xs truncate">
                            {report.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {report.reporterName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {report.reportedUserName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                        {report.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {formatDate(report.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => setSelectedReport(report)}
                        className="text-primary hover:text-primary/80 font-medium"
                      >
                        Review
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-overlay flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">
                  Report Details
                </h3>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-2 hover:bg-muted rounded-lg"
                >
                  <X className="h-5 w-5 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Report Type
                  </label>
                  <div className="flex items-center gap-2">
                    {getTypeIcon(selectedReport.type)}
                    <span className="text-sm text-foreground">
                      {selectedReport.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Description
                  </label>
                  <p className="text-sm text-foreground bg-muted/50 p-3 rounded-lg">
                    {selectedReport.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Reporter
                    </label>
                    <p className="text-sm text-foreground">{selectedReport.reporterName}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Reported User
                    </label>
                    <p className="text-sm text-foreground">{selectedReport.reportedUserName}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Submitted
                    </label>
                    <p className="text-sm text-muted-foreground">{formatDate(selectedReport.createdAt)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Current Status
                    </label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedReport.status)}`}>
                      {selectedReport.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                {selectedReport.resolvedAt && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Resolved Date
                    </label>
                    <p className="text-sm text-muted-foreground">{formatDate(selectedReport.resolvedAt)}</p>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-border">
                <button
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-lg transition-colors"
                >
                  Close
                </button>

                {selectedReport.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleStatusUpdate(selectedReport.id, 'UNDER_REVIEW')}
                      className="px-4 py-2 text-sm font-medium text-info bg-info/10 hover:bg-info/20 rounded-lg transition-colors"
                    >
                      Mark Under Review
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(selectedReport.id, 'DISMISSED')}
                      className="px-4 py-2 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-lg transition-colors"
                    >
                      Dismiss
                    </button>
                  </>
                )}

                {selectedReport.status === 'UNDER_REVIEW' && (
                  <>
                    <button
                      onClick={() => handleStatusUpdate(selectedReport.id, 'RESOLVED')}
                      className="px-4 py-2 text-sm font-medium text-on-primary bg-success hover:bg-success/90 rounded-lg transition-colors"
                    >
                      Mark Resolved
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(selectedReport.id, 'DISMISSED')}
                      className="px-4 py-2 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-lg transition-colors"
                    >
                      Dismiss
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
