import { Module } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { WebSocketService } from './websocket.service';
import { WebSocketGateway as CustomWebSocketGateway } from './websocket.gateway';

@Module({
  providers: [WebSocketService, CustomWebSocketGateway],
  exports: [WebSocketService],
})
export class WebSocketModule {} 