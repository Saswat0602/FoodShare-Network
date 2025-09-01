// Admin Reports Types

export interface AdminReport {
  id: string;
  title: string;
  type: 'usage' | 'performance' | 'security' | 'financial' | 'user_activity' | 'content_analytics';
  generatedAt: string;
  generatedBy: string;
  status: 'generating' | 'completed' | 'failed' | 'cancelled';
  format: 'json' | 'csv' | 'pdf' | 'xlsx';
  data: Record<string, unknown>;
  fileUrl?: string;
  fileSize?: number;
  parameters: ReportParameters;
  error?: string;
  completedAt?: string;
}

export interface ReportParameters {
  startDate: string;
  endDate: string;
  filters?: {
    userTypes?: string[];
    categories?: string[];
    regions?: string[];
    statuses?: string[];
  };
  groupBy?: string[];
  metrics?: string[];
  includeDetails?: boolean;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: 'usage' | 'performance' | 'security' | 'financial' | 'user_activity' | 'content_analytics';
  defaultParameters: ReportParameters;
  isCustom: boolean;
  createdBy?: string;
  createdAt: string;
  lastUsed?: string;
}

export interface ReportSchedule {
  id: string;
  reportTemplateId: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  dayOfWeek?: number; // 0-6 for weekly
  dayOfMonth?: number; // 1-31 for monthly
  time: string; // HH:MM format
  isActive: boolean;
  recipients: string[];
  lastRun?: string;
  nextRun: string;
  createdBy: string;
  createdAt: string;
}

export interface ReportQuery {
  type?: string;
  status?: string;
  generatedBy?: string;
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ReportResponse {
  reports: AdminReport[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface ReportExportRequest {
  templateId?: string;
  parameters: ReportParameters;
  format: 'json' | 'csv' | 'pdf' | 'xlsx';
  includeCharts?: boolean;
  title?: string;
}

export interface ReportStats {
  totalReports: number;
  reportsThisMonth: number;
  popularTemplates: Array<{
    id: string;
    name: string;
    usageCount: number;
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    timestamp: string;
    reportTitle: string;
    generatedBy: string;
  }>;
}
