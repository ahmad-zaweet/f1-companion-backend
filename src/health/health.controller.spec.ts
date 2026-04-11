import * as childProcess from "node:child_process"
import {
  DiskHealthIndicator,
  HealthCheckService,
  HttpHealthIndicator,
  MemoryHealthIndicator,
  PrismaHealthIndicator,
} from "@nestjs/terminus"
import { Test, TestingModule } from "@nestjs/testing"
import { PrismaService } from "@/common/prisma.service"
import { HealthController } from "./health.controller"

jest.mock("node:child_process", () => ({
  execSync: jest.fn(),
}))

describe("HealthController", () => {
  let controller: HealthController

  const mockHealthCheckService = {
    check: jest.fn(async (checks) => {
      const results = await Promise.all(
        checks.map((fn: () => Promise<Record<string, unknown>>) => fn()),
      )
      return {
        status: "ok",
        info: results.reduce((acc, r) => Object.assign(acc, r), {}),
        error: {},
        details: results.reduce((acc, r) => Object.assign(acc, r), {}),
      }
    }),
  }
  const mockMemoryHealthIndicator = {
    checkHeap: jest.fn().mockResolvedValue({ memory_heap: { status: "up" } }),
    checkRSS: jest.fn().mockResolvedValue({ memory_rss: { status: "up" } }),
  }
  const mockPrismaHealthIndicator = {
    pingCheck: jest.fn().mockResolvedValue({ database: { status: "up" } }),
  }
  const mockHttpHealthIndicator = {
    pingCheck: jest.fn().mockResolvedValue({ http: { status: "up" } }),
  }
  const mockDiskHealthIndicator = {
    checkStorage: jest.fn().mockResolvedValue({
      disk_health: { status: "up" },
    }),
  }
  const mockPrismaService = { client: {} }

  beforeEach(async () => {
    jest.clearAllMocks()
    ;(childProcess.execSync as jest.Mock).mockReturnValue(
      "Filesystem     1B-blocks      Used Available Use% Mounted on\n/dev/sda1   107374182400 53687091200 53687091200  50% /\n",
    )
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: HealthCheckService, useValue: mockHealthCheckService },
        { provide: MemoryHealthIndicator, useValue: mockMemoryHealthIndicator },
        { provide: PrismaHealthIndicator, useValue: mockPrismaHealthIndicator },
        { provide: HttpHealthIndicator, useValue: mockHttpHealthIndicator },
        { provide: DiskHealthIndicator, useValue: mockDiskHealthIndicator },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile()
    controller = module.get<HealthController>(HealthController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })

  describe("check", () => {
    it("should call pingCheck on database with the Prisma client", async () => {
      await controller.check()

      expect(mockPrismaHealthIndicator.pingCheck).toHaveBeenCalledWith(
        "database",
        mockPrismaService.client,
      )
    })

    it("should include responseTime in database check", async () => {
      const result = (await controller.check()) as unknown as Record<
        string,
        Record<string, unknown>
      >
      const database = result.details.database as Record<string, unknown>

      expect(database.status).toBe("up")
      expect(database.responseTime).toMatch(/^\d+ms$/)
    })

    it("should include heap usage numbers in memory_heap check", async () => {
      const result = (await controller.check()) as unknown as Record<
        string,
        Record<string, unknown>
      >
      const heap = result.details.memory_heap as Record<string, unknown>

      expect(heap.status).toBe("up")
      expect(heap.used).toBeDefined()
      expect(heap.usedBytes).toEqual(expect.any(Number))
      expect(heap.threshold).toBeDefined()
    })

    it("should include RSS usage numbers in memory_rss check", async () => {
      const result = (await controller.check()) as unknown as Record<
        string,
        Record<string, unknown>
      >
      const rss = result.details.memory_rss as Record<string, unknown>

      expect(rss.status).toBe("up")
      expect(rss.used).toBeDefined()
      expect(rss.usedBytes).toEqual(expect.any(Number))
      expect(rss.threshold).toBeDefined()
    })

    it("should include disk usage numbers in disk_health check", async () => {
      const result = (await controller.check()) as unknown as Record<
        string,
        Record<string, unknown>
      >
      const disk = result.details.disk_health as Record<string, unknown>

      expect(disk.status).toBe("up")
      expect(disk.used).toBeDefined()
      expect(disk.total).toBeDefined()
      expect(disk.available).toBeDefined()
      expect(disk.usedPercent).toBe("50.0%")
      expect(disk.threshold).toBe("90%")
    })

    it("should include responseTime in http check", async () => {
      const result = (await controller.check()) as unknown as Record<
        string,
        Record<string, unknown>
      >
      const http = result.details.http as Record<string, unknown>

      expect(http.status).toBe("up")
      expect(http.responseTime).toMatch(/^\d+ms$/)
    })

    it("should invoke HealthCheckService.check with all indicators", async () => {
      await controller.check()

      expect(mockHealthCheckService.check).toHaveBeenCalled()
    })
  })
})
