// ESM mock for the ESM-only uuid package
export const v4 = jest.fn(() => "00000000-0000-0000-0000-000000000000")
export const v1 = jest.fn(() => "00000000-0000-1000-8000-000000000000")
export const validate = jest.fn(() => true)
export const version = jest.fn(() => 4)
export const NIL = "00000000-0000-0000-0000-000000000000"
export const parse = jest.fn()
export const stringify = jest.fn()
export const v3 = jest.fn()
export const v5 = jest.fn()
