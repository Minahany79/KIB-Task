import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DatabaseExceptionFilter } from './shared/filters/database.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );
  app.useGlobalFilters(new DatabaseExceptionFilter());
  app.setGlobalPrefix(process.env.API_GLOBAL_PREFIX);

  // Configure static file serving
  app.useStaticAssets(join(__dirname, '..', 'assets'), {
    prefix: '/assets',
  });

  await app.listen(process.env.PORT);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
