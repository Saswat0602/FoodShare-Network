import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../shared/database/prisma.service';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from './ws-jwt.guard';

// Interface for JWT payload
interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : [
          'http://localhost:3000', // Next.js default
          'http://localhost:3001', // Alternative Next.js port
          'http://localhost:3002', // Another alternative
          'http://127.0.0.1:3000', // IP version
          'http://127.0.0.1:3001', // IP version
          'http://127.0.0.1:3002', // IP version
        ],
    credentials: true,
  },
  namespace: '/',
})
@UseGuards(WsJwtGuard)
export class CustomWebSocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private connectedUsers = new Map<string, string>(); // socketId -> userId

  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      const userId = payload.sub;

      this.connectedUsers.set(client.id, userId);

      // Join user-specific room
      client.join(`user_${userId}`);

      // Join role-specific rooms
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (user) {
        client.join(`role_${user.role.toLowerCase()}`);

        // Join location-based rooms for nearby updates
        const addresses = await this.prisma.address.findMany({
          where: { userId },
        });

        addresses.forEach((address) => {
          const locationRoom = this.getLocationRoom(
            address.latitude,
            address.longitude,
          );
          client.join(locationRoom);
        });
      }

      console.log(`User ${userId} connected`);
    } catch (error) {
      console.error('WebSocket connection error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = this.connectedUsers.get(client.id);
    if (userId) {
      this.connectedUsers.delete(client.id);
      console.log(`User ${userId} disconnected`);
    }
  }

  @SubscribeMessage('join_pickup_room')
  handleJoinPickupRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { pickupId: string },
  ) {
    client.join(`pickup_${data.pickupId}`);
    return { event: 'joined_pickup_room', pickupId: data.pickupId };
  }

  @SubscribeMessage('update_location')
  async handleLocationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { latitude: number; longitude: number; pickupId?: string },
  ) {
    const userId = this.connectedUsers.get(client.id);

    if (data.pickupId) {
      // Broadcast to pickup room for real-time tracking
      this.server.to(`pickup_${data.pickupId}`).emit('volunteer_location', {
        volunteerId: userId,
        latitude: data.latitude,
        longitude: data.longitude,
        timestamp: new Date(),
      });
    }

    return { event: 'location_updated' };
  }

  @SubscribeMessage('join_donation_room')
  handleJoinDonationRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { donationId: string },
  ) {
    client.join(`donation_${data.donationId}`);
    return { event: 'joined_donation_room', donationId: data.donationId };
  }

  // Utility methods for broadcasting
  notifyUser(userId: string, event: string, data: any) {
    this.server.to(`user_${userId}`).emit(event, data);
  }

  notifyRole(role: string, event: string, data: any) {
    this.server.to(`role_${role.toLowerCase()}`).emit(event, data);
  }

  notifyLocation(
    latitude: number,
    longitude: number,
    event: string,
    data: any,
  ) {
    const locationRoom = this.getLocationRoom(latitude, longitude);
    this.server.to(locationRoom).emit(event, data);
  }

  notifyDonation(donationId: string, event: string, data: any) {
    this.server.to(`donation_${donationId}`).emit(event, data);
  }

  notifyPickup(pickupId: string, event: string, data: any) {
    this.server.to(`pickup_${pickupId}`).emit(event, data);
  }

  private getLocationRoom(latitude: number, longitude: number): string {
    // Create location-based rooms using geohashing or grid system
    const latGrid = Math.floor(latitude * 100); // ~1km precision
    const lonGrid = Math.floor(longitude * 100);
    return `location_${latGrid}_${lonGrid}`;
  }
}
