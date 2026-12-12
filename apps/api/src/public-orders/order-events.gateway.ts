import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
})
export class OrderEventsGateway {
  private readonly logger = new Logger(OrderEventsGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private jwt: JwtService,
    private config: ConfigService,
    private prisma: PrismaService,
  ) {}

  /**
   * Only a logged-in member can join their own restaurant's room.
   */
  @SubscribeMessage('join')
  async handleJoin(
    @MessageBody() data: { room: string },
    @ConnectedSocket() client: Socket,
  ) {
    const restaurantId = await this.getRestaurantId(client);
    if (!restaurantId || data?.room !== `restaurant:${restaurantId}`) {
      return { ok: false };
    }
    client.join(data.room);
    this.logger.log(`Client ${client.id} joined room: ${data.room}`);
    return { ok: true, room: data.room };
  }

  private async getRestaurantId(client: Socket): Promise<string | null> {
    const token = client.handshake.headers.cookie
      ?.split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith('restaurant_access_token='))
      ?.split('=')[1];
    if (!token) return null;

    try {
      const payload = await this.jwt.verifyAsync(token, {
        secret: this.config.getOrThrow<string>('RESTAURANT_JWT_SECRET'),
      });
      if (payload.type !== 'restaurant') return null;

      const member = await this.prisma.restaurantMember.findUnique({
        where: { id: payload.memberId },
        include: { restaurant: true, user: true },
      });
      if (
        !member?.isActive ||
        !member.user.isActive ||
        member.restaurant.status !== 'ACTIVE'
      ) {
        return null;
      }
      return member.restaurant.id;
    } catch {
      return null;
    }
  }
  emitNewOrder(restaurantId: string, order: any) {
    this.logger.log(
      `📢 Emitting order.created → restaurant:${restaurantId} (${order.orderNumber})`,
    );
    this.server
      .to(`restaurant:${restaurantId}`)
      .emit('order.created', order);
  }

  emitOrderStatusChange(
    restaurantId: string,
    orderId: string,
    status: string,
  ) {
    this.logger.log(
      `📢 Emitting order.status_changed → restaurant:${restaurantId} (${orderId} → ${status})`,
    );
    this.server.to(`restaurant:${restaurantId}`).emit('order.status_changed', {
      orderId,
      status,
    });
  }
}