import { Prisma } from '@prisma/client';

export type DriverWithNationalityAndCountry = Prisma.DriverGetPayload<{
  include: {
    country: true;
    nationality: true;
  };
}>;
