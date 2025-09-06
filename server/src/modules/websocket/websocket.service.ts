import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class WebSocketService {
  private server: Server;

  constructor(private prisma: PrismaService) {}

  setServer(server: Server) {
    this.server = server;
  }

  // Notification broadcasting
  async broadcastNotification(notification: any) {
    if (!this.server) return;

    const socketIds = await this.getUserSocketIds(notification.userId);
    if (socketIds.length > 0) {
      this.server.to(socketIds).emit('notification', notification);
    }
  }

  // Donation broadcasting
  async broadcastNewDonation(donation: any) {
    if (!this.server) return;

    // Notify nearby charities and volunteers
    const nearbyUsers = await this.getNearbyUsers(
      donation.address.latitude,
      donation.address.longitude,
      10, // 10km radius
    );

    const socketIds = await this.getUsersSocketIds(
      nearbyUsers.map((u) => u.id),
    );
    if (socketIds.length > 0) {
      this.server.to(socketIds).emit('new_donation', donation);
    }
  }

  // Pickup status updates
  async broadcastPickupUpdate(pickup: any) {
    if (!this.server) return;

    // Notify donor and volunteer
    const userIds = [pickup.claim.donorId, pickup.volunteerId].filter(Boolean);
    const socketIds = await this.getUsersSocketIds(userIds);

    if (socketIds.length > 0) {
      this.server.to(socketIds).emit('pickup_update', pickup);
    }

    // Notify pickup room
    this.server.to(`pickup_${pickup.id}`).emit('pickup_status_changed', pickup);
  }

  // Emergency notifications
  async broadcastEmergencyNotification(emergency: any) {
    if (!this.server) return;

    // Notify all volunteers in the area
    const nearbyVolunteers = await this.getNearbyVolunteers(
      emergency.latitude,
      emergency.longitude,
      5, // 5km radius
    );

    const socketIds = await this.getUsersSocketIds(
      nearbyVolunteers.map((v) => v.id),
    );
    if (socketIds.length > 0) {
      this.server.to(socketIds).emit('emergency_notification', emergency);
    }
  }

  // Chat messages
  async broadcastChatMessage(message: any) {
    if (!this.server) return;

    // Notify recipient
    const recipientSocketIds = await this.getUserSocketIds(message.recipientId);
    if (recipientSocketIds.length > 0) {
      this.server.to(recipientSocketIds).emit('chat_message', message);
    }

    // Notify sender (for confirmation)
    const senderSocketIds = await this.getUserSocketIds(message.senderId);
    if (senderSocketIds.length > 0) {
      this.server.to(senderSocketIds).emit('message_sent', message);
    }
  }

  // System announcements
  async broadcastSystemAnnouncement(announcement: any) {
    if (!this.server) return;

    // Broadcast to all connected users
    this.server.emit('system_announcement', announcement);
  }

  // Role-specific notifications
  async broadcastToRole(role: string, event: string, data: any) {
    if (!this.server) return;

    this.server.to(`role_${role.toLowerCase()}`).emit(event, data);
  }

  // Location-based notifications
  async broadcastToLocation(
    latitude: number,
    longitude: number,
    event: string,
    data: any,
  ) {
    if (!this.server) return;

    const locationRoom = this.getLocationRoom(latitude, longitude);
    this.server.to(locationRoom).emit(event, data);
  }

  // Private methods
  private async getUserSocketIds(userId: string): Promise<string[]> {
    // This would typically query a Redis store or in-memory map
    // For now, we'll return an empty array as a placeholder
    return [];
  }

  private async getUsersSocketIds(userIds: string[]): Promise<string[]> {
    // This would typically query a Redis store or in-memory map
    // For now, we'll return an empty array as a placeholder
    return [];
  }

  private async getNearbyUsers(
    latitude: number,
    longitude: number,
    radiusKm: number,
  ) {
    // Use raw SQL for geospatial query
    const users = await this.prisma.$queryRaw`
      SELECT u.id, u.role, u.user_type, up.first_name, up.last_name, up.display_name,
             a.latitude, a.longitude,
             (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
             * cos(radians(a.longitude) - radians(${longitude}))
             + sin(radians(${latitude})) * sin(radians(a.latitude)))) AS distance
      FROM users u
      INNER JOIN user_profiles up ON u.id = up.user_id
      INNER JOIN addresses a ON u.id = a.user_id
      WHERE u.is_active = true
        AND a.is_default = true
      HAVING distance < ${radiusKm}
      ORDER BY distance ASC
    `;

    return users as any[];
  }

  private async getNearbyVolunteers(
    latitude: number,
    longitude: number,
    radiusKm: number,
  ) {
    // Get volunteers specifically
    const volunteers = await this.prisma.$queryRaw`
      SELECT u.id, u.role, u.user_type, up.first_name, up.last_name, up.display_name,
             a.latitude, a.longitude,
             (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
             * cos(radians(a.longitude) - radians(${longitude}))
             + sin(radians(${latitude})) * sin(radians(a.latitude)))) AS distance
      FROM users u
      INNER JOIN user_profiles up ON u.id = up.user_id
      INNER JOIN addresses a ON u.id = a.user_id
      WHERE u.is_active = true
        AND u.role = 'VOLUNTEER'
        AND up.can_volunteer = true
        AND a.is_default = true
      HAVING distance < ${radiusKm}
      ORDER BY distance ASC
    `;

    return volunteers as any[];
  }

  private getLocationRoom(latitude: number, longitude: number): string {
    // Create location-based rooms using geohashing or grid system
    const latGrid = Math.floor(latitude * 100); // ~1km precision
    const lonGrid = Math.floor(longitude * 100);
    return `location_${latGrid}_${lonGrid}`;
  }
}
