import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module.js';
import { MyLogger } from './logger/my.logger.js';

async function bootstrap() {
  // const app = await NestFactory.create(AppModule);
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new MyLogger(),
  });
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe());

  app.useStaticAssets(join(import.meta.dirname, '../uploads/'), {
    prefix: '/uploads',
  });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
