/**
 * Represents a mocked Prisma model with standard CRUD methods.
 * Each method is a jest.fn() that can be configured with jest-when.
 */
export interface MockedPrismaModel {
  findMany: jest.Mock
  findUnique: jest.Mock
  findFirst: jest.Mock
  create: jest.Mock
  update: jest.Mock
  delete: jest.Mock
  count: jest.Mock
  aggregate: jest.Mock
  upsert: jest.Mock
  deleteMany: jest.Mock
  updateMany: jest.Mock
}

/**
 * A record mapping Prisma model names (lowercase, e.g. "user", "circuit")
 * to their mocked CRUD method implementations.
 */
export type MockedPrismaClient = Record<string, MockedPrismaModel>

/**
 * Creates a mocked PrismaService-compatible object with jest.fn() for all
 * standard model methods. The returned mock can be provided in place of
 * PrismaService in NestJS testing modules.
 *
 * Usage:
 * ```ts
 * const mockPrisma = createMockPrisma()
 *
 * // Configure a specific model method with jest-when
 * when(mockPrisma.client.user.findMany)
 *   .calledWith({})
 *   .mockResolvedValue([{ id: '1', username: 'test' }])
 *
 * // Provide in the testing module
 * providers: [{ provide: PrismaService, useValue: mockPrisma }]
 * ```
 *
 * @param models - Optional array of model names to initialize (e.g. ['user', 'circuit']).
 *                 Models are lazily created on first access, so this is optional but
 *                 can be useful for IDE auto-completion hints.
 * @returns An object with a `client` property that behaves as a mocked PrismaClient.
 */
export function createMockPrisma(models?: string[]): {
  client: MockedPrismaClient
} {
  const handler: ProxyHandler<MockedPrismaClient> = {
    get(target, prop: string) {
      if (!(prop in target)) {
        target[prop] = createMockedModel()
      }
      return target[prop]
    },
  }

  const client: MockedPrismaClient = new Proxy({}, handler)

  // Pre-initialize requested models
  if (models) {
    for (const model of models) {
      client[model]
    }
  }

  return { client }
}

/**
 * Creates a single mocked Prisma model with all standard CRUD methods as jest.fn().
 */
function createMockedModel(): MockedPrismaModel {
  return {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    aggregate: jest.fn(),
    upsert: jest.fn(),
    deleteMany: jest.fn(),
    updateMany: jest.fn(),
  }
}

/**
 * Shorthand to configure a mocked model method using jest-when syntax.
 * Returns the jest.fn() so it can be chained with `.calledWith()`.
 *
 * Usage:
 * ```ts
 * import { mockPrismaModel, createMockPrisma } from '@/test-utils/prisma-mock.factory'
 *
 * const mockPrisma = createMockPrisma()
 *
 * mockPrismaModel(mockPrisma, 'user', 'findMany')
 *   .calledWith({})
 *   .mockResolvedValue([{ id: '1' }])
 *   .calledWith({ where: { role: 'ADMIN' } })
 *   .mockResolvedValue([{ id: '2', role: 'ADMIN' }])
 * ```
 */
export function mockPrismaModel(
  mockPrisma: { client: MockedPrismaClient },
  model: string,
  method: keyof MockedPrismaModel,
): jest.Mock {
  return mockPrisma.client[model][method]
}
