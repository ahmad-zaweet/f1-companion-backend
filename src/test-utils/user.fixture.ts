import { Role, User } from "@/generated/prisma/client"

/**
 * Factory function to create a test user fixture.
 *
 * @param overrides - Partial User object to override default values.
 * @returns A User object suitable for tests.
 *
 * Usage:
 * ```ts
 * const regularUser = createTestUser()
 * const adminUser = createTestUser({ role: Role.ADMIN, username: 'admin_user' })
 * const userWithCustomId = createTestUser({ id: 'custom-uuid' })
 * ```
 */
export function createTestUser(overrides: Partial<User> = {}): User {
  return {
    id: "550e8400-e29b-41d4-a716-446655440000",
    username: "test_user",
    password: "hashed_test_password",
    name: "Test User",
    role: Role.USER,
    createdAt: new Date("2024-01-01T00:00:00.000Z"),
    updatedAt: new Date("2024-01-01T00:00:00.000Z"),
    ...overrides,
  }
}

/**
 * Pre-built fixture for a regular (non-admin) user.
 */
export const regularUserFixture: User = createTestUser()

/**
 * Pre-built fixture for an admin user.
 */
export const adminUserFixture: User = createTestUser({
  id: "660e8400-e29b-41d4-a716-446655440001",
  username: "admin_user",
  name: "Admin User",
  role: Role.ADMIN,
})

/**
 * Pre-built fixtures for multiple regular users, useful for testing
 * findMany, pagination, and filtering scenarios.
 */
export const usersFixture: User[] = [
  regularUserFixture,
  createTestUser({
    id: "770e8400-e29b-41d4-a716-446655440002",
    username: "jane_doe",
    name: "Jane Doe",
    role: Role.USER,
  }),
  createTestUser({
    id: "880e8400-e29b-41d4-a716-446655440003",
    username: "john_smith",
    name: "John Smith",
    role: Role.USER,
  }),
  adminUserFixture,
]
