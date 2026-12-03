import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TicketModule } from './ticket/ticket.module.js';
import { OrderModule } from './order/order.module.js';

@Module({
  imports: [TicketModule, OrderModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
