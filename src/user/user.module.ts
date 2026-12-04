import { Module } from '@nestjs/common';
import { DbModule } from '../db/db.module.js';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';

@Module({
  imports: [DbModule.register({ path: 'user.json' })],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
