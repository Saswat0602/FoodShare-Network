// Admin Service Method Types
export interface AdminServiceMethods {
  // Moderation methods
  moderateContent: (
    itemId: string, 
    action: 'approve' | 'reject' | 'flag' | 'ban' | 'warn', 
    reason?: string, 
    options?: {
      notifyUser?: boolean;
      deleteContent?: boolean;
      suspendUser?: boolean;
      suspensionDuration?: number;
    }
  ) => Promise<void>;
  
  deleteContent: (itemId: string, reason: string) => Promise<void>;
  restoreContent: (itemId: string) => Promise<void>;
  
  // User management methods
  warnUser: (userId: string, reason: string) => Promise<void>;
  suspendUser: (userId: string, duration: number, reason: string) => Promise<void>;
  banUser: (userId: string, reason: string) => Promise<void>;
  
  // Analytics methods
  getAnalyticsOverview: (params?: Record<string, unknown>) => Promise<unknown>;
  getAnalyticsPerformance: (params?: Record<string, unknown>) => Promise<unknown>;
  getAnalyticsTrends: (params?: Record<string, unknown>) => Promise<unknown>;
  getAnalyticsComparison: (params?: Record<string, unknown>) => Promise<unknown>;
  getAnalyticsExport: (params?: Record<string, unknown>) => Promise<unknown>;
  
  // Content management
  updateContent: (id: string, data: Record<string, unknown>) => Promise<unknown>;
  getContent: (id: string) => Promise<unknown>;
  
  // Settings methods
  updateSettings: (settings: Record<string, unknown>) => Promise<unknown>;
  getSettings: () => Promise<unknown>;
  
  // Health methods
  getSystemHealth: () => Promise<unknown>;
  checkSystemStatus: () => Promise<unknown>;
  
  // Report methods
  generateReport: (type: string, params: Record<string, unknown>) => Promise<unknown>;
  exportData: (format: string, params: Record<string, unknown>) => Promise<unknown>;
}

// Admin Service Response Types
export interface FlagRatingResponse {
  success: boolean;
  message: string;
  ratingId: string;
  flaggedAt: string;
}

export interface SoftDeleteUserResponse {
  success: boolean;
  message: string;
  userId: string;
  deletedAt: string;
  deletedBy: string;
}

export interface RecoverUserResponse {
  success: boolean;
  message: string;
  userId: string;
  recoveredAt: string;
  recoveredBy: string;
}

// Type guard to check if service has a method
export function hasServiceMethod<K extends keyof AdminServiceMethods>(
  service: unknown,
  methodName: K
): service is Record<K, AdminServiceMethods[K]> {
  return service !== null && 
         typeof service === 'object' && 
         methodName in service && 
         typeof (service as Record<string, unknown>)[methodName] === 'function';
}

// Safe service method caller
export async function callServiceMethod(
  service: unknown,
  methodName: string,
  ...args: unknown[]
): Promise<unknown> {
  if (hasServiceMethod(service, methodName as keyof AdminServiceMethods)) {
    const typedService = service as Record<string, (...args: unknown[]) => Promise<unknown>>;
    return await typedService[methodName](...args);
  }
  throw new Error(`Service method '${methodName}' is not available`);
}
