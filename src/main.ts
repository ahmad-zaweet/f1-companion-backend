import { NestFactory, Reflector } from '@nestjs/core';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PrismaClient } from '@prisma/client';
import helmet from 'helmet';
import * as session from 'express-session';
import * as passport from 'passport';
import { PrismaSessionStore } from '@quixo3/prisma-session-store';
import { SwaggerTheme, SwaggerThemeName } from 'swagger-themes';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      forbidUnknownValues: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  app.enableShutdownHooks();
  app.use(helmet());

  const configService = app.get(ConfigService);

  app.use(
    session({
      secret: <string>configService.get('API_SECRET'),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
      },
      store: new PrismaSessionStore(new PrismaClient(), {
        checkPeriod: 2 * 60 * 1000, //ms
        dbRecordIdIsSessionId: true,
        dbRecordIdFunction: undefined,
      }),
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle(<string>configService.get('swagger.title'))
    .setDescription(<string>configService.get('swagger.description'))
    .setVersion(<string>configService.get('swagger.version'))
    .addTag(<string>configService.get('swagger.tags'))
    .addCookieAuth('connect.sid')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  const theme = new SwaggerTheme();
  const options = {
    explorer: false,
    customSiteTitle: 'F1 Companion Backend API Swagger Docs',
    customCss: theme.getBuffer(<SwaggerThemeName>'dracula'),
  };
  SwaggerModule.setup('api', app, document, options);

  app.use(passport.initialize());
  app.use(passport.session());

  await app.listen(3000);
}

bootstrap();
