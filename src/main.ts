import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DatabaseExceptionFilter } from './shared/filters/database.filter';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );
  app.useGlobalFilters(new DatabaseExceptionFilter());
  app.setGlobalPrefix(process.env.API_GLOBAL_PREFIX);

  // Configure Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('TMDB API Integration')
    .setDescription('A NestJS application that integrates with TMDB API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Configure static file serving
  app.useStaticAssets(join(__dirname, '..', 'assets'), {
    prefix: '/assets',
  });

  const port = process.env.PORT || 8080;
  await app.listen(port);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
