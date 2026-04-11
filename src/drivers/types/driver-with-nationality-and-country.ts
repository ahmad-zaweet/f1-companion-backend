import { Prisma } from "@/generated/prisma/client"

export type DriverWithNationalityAndCountry = Prisma.DriverGetPayload<{
  include: {
    country: true
    nationality: true
  }
}>
