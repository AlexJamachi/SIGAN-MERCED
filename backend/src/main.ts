import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const apiPrefix = process.env.API_PREFIX || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('SIGAN-MERCED API — U.E. "La Merced B"')
    .setDescription(
      'API RESTful en NestJS + TypeORM + PostgreSQL 16 para la gestión académica de Secundaria (RUE: 80730166, Turno Tarde).',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT || 3000);
  await app.listen(port);
  console.log(`SIGAN-MERCED Backend escuchando en http://localhost:${port}/${apiPrefix}`);
  console.log(`Swagger OpenAPI 3.0 disponible en http://localhost:${port}/api/docs`);
}

bootstrap();
