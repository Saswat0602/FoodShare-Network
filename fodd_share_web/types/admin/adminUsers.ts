// Admin User Management Types

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
  isVerified?: boolean;
  userType?: string;
  totalDonations?: number;
  totalClaims?: number;
  phone?: string;
}

export interface AdminUserQuery {
  search?: string;
  role?: string;
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown;
}

export interface AdminUserResponse {
  users: AdminUser[];
  data?: AdminUser[]; // Alternative property name
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface DeletedUser {
  id: string;
  email: string;
  name: string;
  role?: string;
  isVerified?: boolean;
  isActive?: boolean;
  userType?: string;
  createdAt?: string;
  totalDonations?: number;
  totalClaims?: number;
  deletedAt: string;
  daysSinceDeletion?: number;
  deletionReason?: string;
  phone?: string;
  canRecover?: boolean;
}

export interface DeletedUserResponse {
  users: DeletedUser[];
  total: number;
}

export interface SoftDeleteUser {
  reason: string;
  notifyUser?: boolean;
  deleteData?: boolean;
}

export interface RecoverUser {
  recoveryReason?: string;
  notifyUser?: boolean;
}

export interface BulkAction {
  action: string;
  userIds: string[];
  reason?: string;
  notifyUsers?: boolean;
}

export interface BulkActionResult {
  success: boolean;
  processed: number;
  failed: number;
  errors?: string[];
}

export interface UserFilters {
  search?: string;
  role?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
