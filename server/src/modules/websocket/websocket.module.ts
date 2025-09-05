import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { CustomWebSocketGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';
import { WsJwtGuard } from './ws-jwt.guard';
import { PrismaService } from '../../shared/database/prisma.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  providers: [
    CustomWebSocketGateway,
    WebSocketService,
    WsJwtGuard,
    PrismaService,
  ],
  exports: [WebSocketService],
})
export class WebSocketModule {}
