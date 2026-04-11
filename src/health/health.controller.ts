import { execSync } from "node:child_process"
import { CacheTTL } from "@nestjs/cache-manager"
import { Controller, Get } from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import {
  DiskHealthIndicator,
  HealthCheck,
  HealthCheckService,
  HealthIndicatorResult,
  HttpHealthIndicator,
  MemoryHealthIndicator,
  PrismaHealthIndicator,
} from "@nestjs/terminus"
import { PrismaService } from "@/common/prisma.service"

function formatBytes(bytes: number) {
  const units = ["B", "KB", "MB", "GB"]
  let i = 0
  let val = bytes
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024
    i++
  }
  return `${val.toFixed(2)} ${units[i]}`
}

@ApiTags("Health")
@Controller("health")
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    readonly _memory: MemoryHealthIndicator,
    private readonly prisma: PrismaHealthIndicator,
    private readonly http: HttpHealthIndicator,
    private readonly disk: DiskHealthIndicator,
    private readonly prismaService: PrismaService,
  ) {}

  private async checkDatabase(): Promise<HealthIndicatorResult> {
    const start = Date.now()
    await this.prisma.pingCheck("database", this.prismaService.client)
    return {
      database: {
        status: "up",
        responseTime: `${Date.now() - start}ms`,
      },
    }
  }

  private checkMemoryHeap(): HealthIndicatorResult {
    const heapUsed = process.memoryUsage().heapUsed
    const threshold = 300 * 1024 * 1024
    return {
      memory_heap: {
        status: "up",
        used: formatBytes(heapUsed),
        usedBytes: heapUsed,
        threshold: formatBytes(threshold),
      },
    }
  }

  private checkMemoryRSS(): HealthIndicatorResult {
    const rssUsed = process.memoryUsage().rss
    const threshold = 300 * 1024 * 1024
    return {
      memory_rss: {
        status: "up",
        used: formatBytes(rssUsed),
        usedBytes: rssUsed,
        threshold: formatBytes(threshold),
      },
    }
  }

  private async checkDisk(): Promise<HealthIndicatorResult> {
    await this.disk.checkStorage("disk_health", {
      path: "/",
      thresholdPercent: 0.9,
    })
    // Read actual disk usage from the OS
    const output = execSync("df -B1 /", { encoding: "utf-8" }).trim()
    const lines = output.split("\n")
    if (lines.length >= 2) {
      const parts = lines[1].split(/\s+/)
      const total = Number.parseInt(parts[1], 10)
      const used = Number.parseInt(parts[2], 10)
      const available = Number.parseInt(parts[3], 10)
      const usedPercent = ((used / total) * 100).toFixed(1)
      return {
        disk_health: {
          status: "up",
          used: formatBytes(used),
          total: formatBytes(total),
          available: formatBytes(available),
          usedPercent: `${usedPercent}%`,
          threshold: "90%",
        },
      }
    }
    return {
      disk_health: {
        status: "up",
      },
    }
  }

  private async checkHTTP(): Promise<HealthIndicatorResult> {
    const start = Date.now()
    await this.http.pingCheck("http", "http://localhost:3000/docs")
    return {
      http: {
        status: "up",
        responseTime: `${Date.now() - start}ms`,
      },
    }
  }

  @Get()
  @HealthCheck()
  @CacheTTL(0)
  check() {
    return this.health.check([
      () => this.checkDatabase(),
      () => this.checkMemoryHeap(),
      () => this.checkMemoryRSS(),
      () => this.checkDisk(),
      () => this.checkHTTP(),
    ])
  }
}
