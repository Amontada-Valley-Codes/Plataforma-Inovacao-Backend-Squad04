import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SeedService } from './modules/seed/seed.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors()
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const seedService = app.get(SeedService);
  await seedService.run();

  // const password = process.env.SWAGGER_PASSWORD
  // if (!password) {
  //   throw new Error('SWAGGER_PASSWORD não definida');
  // }
  // app.use(['/api'], basicAuth({ challenge: true, users: { 'admin': password } }))
  const config = new DocumentBuilder()
    .setTitle('Documentação da API do PIAC')
    .setDescription('')
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'Authorization',
      in: 'header'
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  const port = process.env.PORT || 3002;
  await app.listen(port, '0.0.0.0');
  Logger.log(`🚀 Server running on port http://localhost:${port}/api`);
}
bootstrap();

