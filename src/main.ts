import { constants } from "node:zlib"
import {
  ClassSerializerInterceptor,
  ValidationPipe,
  VersioningType,
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { NestFactory, Reflector } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import { PrismaMariaDb } from "@prisma/adapter-mariadb"
import { PrismaSessionStore } from "@quixo3/prisma-session-store"
import * as compression from "compression"
import * as session from "express-session"
import helmet from "helmet"
import {
  utilities as nestWinstonModuleUtilities,
  WinstonModule,
} from "nest-winston"
import * as passport from "passport"
import { SwaggerTheme, SwaggerThemeName } from "swagger-themes"
import * as winston from "winston"
import { AppModule } from "@/app.module"
import { HttpExceptionFilter } from "@/common/filters/http-exception.filter"
import { LoggingInterceptor } from "@/common/interceptors/logging.interceptor"
import { correlationIdMiddleware } from "@/common/middleware/correlation-id.middleware"
import { PrismaClient } from "@/generated/prisma/client"

function createSessionPrismaClient() {
  const adapter = new PrismaMariaDb({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    connectionLimit: 5,
  })

  return new PrismaClient({ adapter })
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
    logger: WinstonModule.createLogger({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.ms(),
            nestWinstonModuleUtilities.format.nestLike("f1-companion-backend", {
              colors: true,
              prettyPrint: true,
            }),
          ),
        }),
      ],
    }),
  })
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(",") || "http://localhost:3000",
    credentials: true,
  })
  app.use(
    compression({
      brotli: {
        params: {
          [constants.BROTLI_PARAM_QUALITY]: 8,
        },
      },
    }),
  )
  app.setGlobalPrefix("api")
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  })
  app.use(correlationIdMiddleware)
  app.useGlobalFilters(new HttpExceptionFilter())
  app.useGlobalInterceptors(new LoggingInterceptor())
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      forbidUnknownValues: true,
      forbidNonWhitelisted: true,
    }),
  )
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)))

  app.enableShutdownHooks()
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    }),
  )

  const configService = app.get(ConfigService)

  app.use(
    session({
      secret: <string>configService.get("API_SECRET"),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
      },
      store: new PrismaSessionStore(createSessionPrismaClient(), {
        checkPeriod: 2 * 60 * 1000, //ms
        dbRecordIdIsSessionId: true,
        dbRecordIdFunction: undefined,
      }),
    }),
  )

  const swaggerConfig = new DocumentBuilder()
    .setTitle(configService.get("swagger.title") as string)
    .setDescription(configService.get("swagger.description") as string)
    .setVersion(configService.get("swagger.version") as string)
    .addTag(
      configService.get("swagger.authTag.name") as string,
      configService.get("swagger.authTag.description") as string,
    )
    .addTag(
      configService.get("swagger.competitionsTag.name") as string,
      configService.get("swagger.competitionsTag.description") as string,
    )
    .addTag(
      configService.get("swagger.circuitsTag.name") as string,
      configService.get("swagger.circuitsTag.description") as string,
    )
    .addTag(
      configService.get("swagger.driversStandingsTag.name") as string,
      configService.get("swagger.driversStandingsTag.description") as string,
    )
    .addTag(
      configService.get("swagger.teamsStandingsTag.name") as string,
      configService.get("swagger.teamsStandingsTag.description") as string,
    )
    .addTag(
      configService.get("swagger.teamsDriversLineupsTag.name") as string,
      configService.get("swagger.teamsDriversLineupsTag.description"),
    )
    .addTag(
      configService.get("swagger.analyticsTag.name") as string,
      configService.get("swagger.analyticsTag.description") as string,
    )
    .addTag(
      configService.get("swagger.usersTag.name") as string,
      configService.get("swagger.usersTag.description"),
    )
    .addCookieAuth("connect.sid")
    .build()

  const document = SwaggerModule.createDocument(app, swaggerConfig)
  const theme = new SwaggerTheme()
  const options = {
    explorer: false,
    customSiteTitle: "F1 Companion Backend API Swagger Docs",
    customCss: theme.getBuffer(<SwaggerThemeName>"dracula"),
  }
  SwaggerModule.setup("docs", app, document, options)

  app.use(passport.initialize())
  app.use(passport.session())

  await app.listen(3000)
}

bootstrap().catch((e) => {
  console.error(
    `Failed to bootstrap appliction due to the following error: ${e}`,
  )
})
