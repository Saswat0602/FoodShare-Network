// Admin Content Moderation Types

export interface ContentModerationItem {
  id: string;
  type: 'post' | 'comment' | 'user_profile' | 'donation' | 'rating';
  contentId: string;
  reportedBy: string;
  reporterId?: string;
  reason: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'approved' | 'rejected' | 'deleted' | 'flagged';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
  content: {
    text?: string;
    images?: string[];
    metadata?: Record<string, unknown>;
  };
  reporter?: {
    id: string;
    name: string;
    email: string;
  };
  reviewNotes?: string;
}

export interface ModerationQuery {
  type?: string;
  status?: string;
  priority?: string;
  reportedBy?: string;
  reviewedBy?: string;
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ModerationResponse {
  items: ContentModerationItem[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface ModerationStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  deleted: number;
  flagged: number;
  byType: Array<{ type: string; count: number }>;
  byPriority: Array<{ priority: string; count: number }>;
  recentActivity: Array<{
    id: string;
    action: string;
    timestamp: string;
    itemId: string;
    reviewerName?: string;
  }>;
}

export interface ModerationAction {
  itemId: string;
  action: 'approve' | 'reject' | 'delete' | 'flag';
  reason?: string;
  notes?: string;
  notifyReporter?: boolean;
  notifyContentOwner?: boolean;
}

export interface BulkModerationAction {
  itemIds: string[];
  action: 'approve' | 'reject' | 'delete' | 'flag';
  reason?: string;
  notes?: string;
  notifyReporter?: boolean;
  notifyContentOwner?: boolean;
}
