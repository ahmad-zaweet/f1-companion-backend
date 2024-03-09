import { registerAs } from '@nestjs/config';

export default registerAs('swagger', () => ({
  title: 'F1 Companion Backend API',
  description:
    'The F1 Companion Backend API, built with NestJS framework and leveraging Prisma for ORM, ' +
    'is designed to power the F1 Companion website, a comprehensive platform for Formula 1® enthusiasts.' +
    'This API provides data on F1 races, including detailed schedules, driver profiles, '+
    'constructor information, current standings and circuits information. ' +
    'Our API serves as your gateway to the thrilling world of Formula 1®.',
  version: '1.0.0',
}));
