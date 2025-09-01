// Core admin hooks
export { default as useAdminData, type UseAdminDataProps, type UseAdminDataReturn } from './useAdminData';
export { default as useBulkActions, type BulkActionConfig, type UseBulkActionsProps, type UseBulkActionsReturn } from './useBulkActions';
export { default as useModal, type ModalState, type UseModalReturn } from './useModal';

// Feature-specific admin hooks
export { default as useAdminDashboard, type UseAdminDashboardReturn } from './useAdminDashboard';
export { default as useAdminUsers, type UserFilters, type UseAdminUsersReturn } from './useAdminUsers';
export { default as useAdminContent, type UseAdminContentReturn } from './useAdminContent';
export { default as useAdminAnalytics, type UseAdminAnalyticsReturn } from './useAdminAnalytics';
export { default as useAdminReports, type ReportFilters, type UseAdminReportsReturn } from './useAdminReports';
export { default as useAdminExport, type ExportOptions, type UseAdminExportReturn } from './useAdminExport';
export { default as useAdminSettings, type UseAdminSettingsReturn } from './useAdminSettings';
export { default as useAdminHealth, type UseAdminHealthReturn } from './useAdminHealth';
export { default as useAdminModeration, type UseAdminModerationReturn } from './useAdminModeration';

// Re-export commonly used types from services
export type {
  AdminDashboardStats,
  UserAnalytics,
  DonationAnalytics,
  GeographicAnalytics,
  AdminUser,
  AdminReport
} from '../../services/completeAdminService';
