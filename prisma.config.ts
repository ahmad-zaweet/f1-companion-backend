import { defineConfig } from 'prisma/config';
import 'dotenv/config';

export default defineConfig({
  schema: './prisma/schema/', // Path to your schema file
  migrations: {
    path: 'prisma/migrations', // Custom migration directory
    seed: 'tsx prisma/seed.ts', // Seed script path
  },
});
