// import { useState, useCallback, useEffect } from 'react';
// import { notificationsService } from '../services/notificationsService';
// import { NotificationFilters, Notification } from '../types';

// export const useNotificationsWeb = () => {
//   const [notifications, setNotifications] = useState<Notification[]>([]);
//   const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [filters, setFilters] = useState<NotificationFilters>({});
//   const [stats, setStats] = useState<Record<string, unknown> | null>(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [pagination, setPagination] = useState({
//     page: 1,
//     limit: 20,
//     total: 0,
//     totalPages: 0,
//   });



//   // Fetch notifications with filters
//   const getNotifications = useCallback(async (newFilters?: NotificationFilters) => {
//     try {
//       setIsLoading(true);
//       setError(null);
//       const filtersToUse = newFilters || filters;
//       const response = await notificationsService.getNotifications(filtersToUse);
//       setNotifications(response.notifications);
//       setFilteredNotifications(response.notifications);
//       setPagination(response.pagination);
      
//       // Update unread count
//       const unread = response.notifications.filter(n => !n.isRead).length;
//       setUnreadCount(unread);
//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : 'Failed to fetch notifications';
//       setError(errorMessage);
//     } finally {
//       setIsLoading(false);
//     }
//   }, [filters]);

//   // Mark notification as read
//   const markAsRead = useCallback(async (notificationId: string) => {
//     try {
//       setError(null);
//       await notificationsService.markAsRead(notificationId);
      
//       // Update local state
//       setNotifications(prev => prev.map(n => 
//         n.id === notificationId ? { ...n, isRead: true } : n
//       ));
//       setFilteredNotifications(prev => prev.map(n => 
//         n.id === notificationId ? { ...n, isRead: true } : n
//       ));
//       setUnreadCount(prev => Math.max(0, prev - 1));
      
//       return { success: true };
//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : 'Failed to mark notification as read';
//       setError(errorMessage);
//       throw err;
//     }
//   }, []);

//   // Mark all notifications as read
//   const markAllAsRead = useCallback(async () => {
//     try {
//       setError(null);
//       await notificationsService.markAllAsRead();
      
//       // Update local state
//       setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
//       setFilteredNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
//       setUnreadCount(0);
      
//       return { success: true };
//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : 'Failed to mark all notifications as read';
//       setError(errorMessage);
//       throw err;
//     }
//   }, []);

//   // Delete notification
//   const deleteNotificationAction = useCallback(async (notificationId: string) => {
//     try {
//       setError(null);
//       await notificationsService.deleteNotification(notificationId);
      
//       // Update local state
//       setNotifications(prev => prev.filter(n => n.id !== notificationId));
//       setFilteredNotifications(prev => prev.filter(n => n.id !== notificationId));
      
//       // Update unread count if deleted notification was unread
//       const deletedNotification = notifications.find(n => n.id === notificationId);
//       if (deletedNotification && !deletedNotification.isRead) {
//         setUnreadCount(prev => Math.max(0, prev - 1));
//       }
      
//       return { success: true };
//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : 'Failed to delete notification';
//       setError(errorMessage);
//       throw err;
//     }
//   }, [notifications]);

//   // Get notification statistics
//   const getNotificationStats = useCallback(async () => {
//     try {
//       setIsLoading(true);
//       setError(null);
//       const statsData = await notificationsService.getNotificationStats();
//       setStats(statsData);
//       return statsData;
//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : 'Failed to fetch notification stats';
//       setError(errorMessage);
//       throw err;
//     } finally {
//       setIsLoading(false);
//     }
//   }, []);

//   // Update notification preferences
//   const updatePreferences = useCallback(async (preferences: Record<string, unknown>) => {
//     try {
//       setError(null);
//       const response = await notificationsService.updateNotificationPreferences(preferences);
//       return response;
//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : 'Failed to update preferences';
//       setError(errorMessage);
//       throw err;
//     }
//   }, []);

//   // Set filters
//   const applyFilters = useCallback((newFilters: NotificationFilters) => {
//     setFilters(newFilters);
    
//     // Apply filters to current notifications
//     let filtered = [...notifications];
    
//     if (newFilters.type) {
//       filtered = filtered.filter(n => n.type === newFilters.type);
//     }
    
//     if (newFilters.isRead !== undefined) {
//       filtered = filtered.filter(n => n.isRead === newFilters.isRead);
//     }
    
//     if (newFilters.dateFrom) {
//       filtered = filtered.filter(n => new Date(n.createdAt) >= new Date(newFilters.dateFrom!));
//     }
    
//     if (newFilters.dateTo) {
//       filtered = filtered.filter(n => new Date(n.createdAt) <= new Date(newFilters.dateTo!));
//     }
    
//     setFilteredNotifications(filtered);
//   }, [notifications]);

//   // Clear filters
//   const resetFilters = useCallback(() => {
//     setFilters({});
//     setFilteredNotifications(notifications);
//   }, [notifications]);

//   // Add new notification (for real-time updates)
//   const addNewNotification = useCallback((notification: Notification) => {
//     setNotifications(prev => [notification, ...prev]);
//     setFilteredNotifications(prev => [notification, ...prev]);
    
//     if (!notification.isRead) {
//       setUnreadCount(prev => prev + 1);
//     }
//   }, []);

//   // Clear error
//   const clearNotificationsError = useCallback(() => {
//     setError(null);
//   }, []);

//   // Get unread notifications
//   const getUnreadNotifications = useCallback(() => {
//     return notifications.filter(notification => !notification.isRead);
//   }, [notifications]);

//   // Get notifications by type
//   const getNotificationsByType = useCallback((type: string) => {
//     return notifications.filter(notification => notification.type === type);
//   }, [notifications]);

//   // Auto-fetch notifications on mount
//   useEffect(() => {
//     if (notifications.length === 0 && !isLoading) {
//       getNotifications();
//     }
//   }, [notifications.length, isLoading, getNotifications]);

//   // Set up real-time notification listening for web (WebSocket or Server-Sent Events)
//   useEffect(() => {
//     // For web, you might want to set up WebSocket connection or Server-Sent Events
//     // to receive real-time notifications
    
//     // Example WebSocket setup (uncomment and configure as needed):
//     // const ws = new WebSocket('ws://your-websocket-endpoint');
//     // ws.onmessage = (event) => {
//     //   const notification = JSON.parse(event.data);
//     //   addNewNotification(notification);
//     // };
    
//     // return () => {
//     //   ws.close();
//     // };
//   }, [addNewNotification]);

//   return {
//     // State
//     notifications,
//     filteredNotifications,
//     unreadCount,
//     filters,
//     stats,
//     isLoading,
//     error,
//     pagination,

//     // Actions
//     getNotifications,
//     markAsRead,
//     markAllAsRead,
//     deleteNotificationAction,
//     getNotificationStats,
//     updatePreferences,
//     applyFilters,
//     resetFilters,
//     addNewNotification,
//     clearNotificationsError,

//     // Computed values
//     getUnreadNotifications,
//     getNotificationsByType,
//   };
// };

// export default useNotificationsWeb;
