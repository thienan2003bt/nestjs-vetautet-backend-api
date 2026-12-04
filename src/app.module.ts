import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DbModule } from './db/db.module.js';
import { OrderModule } from './order/order.module.js';
import { TicketModule } from './ticket/ticket.module.js';
import { UserModule } from './user/user.module.js';

@Module({
  imports: [TicketModule, OrderModule, UserModule, DbModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
