import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common"
import { PrismaMariaDb } from "@prisma/adapter-mariadb"
import { PrismaClient } from "@/generated/prisma/client"

function createAdapter() {
  return new PrismaMariaDb({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    connectionLimit: 5,
  })
}

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public client: PrismaClient
  public $connect: PrismaClient["$connect"]
  public $disconnect: PrismaClient["$disconnect"]

  constructor() {
    this.client = new PrismaClient({
      adapter: createAdapter(),
    })
    this.$connect = this.client.$connect.bind(this.client)
    this.$disconnect = this.client.$disconnect.bind(this.client)
  }

  async onModuleInit() {
    await this.$connect()
  }

  async onModuleDestroy() {
    await this.$disconnect()
  }
}
