import { renderHook, act } from '@testing-library/react'
import { useAuth } from '@/hooks/useAuth'

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(),
  onAuthStateChanged: jest.fn((auth, cb) => {
    Promise.resolve().then(() => cb(null))
    return jest.fn()
  }),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}))

jest.mock('@/lib/firebase', () => ({ auth: {} }))

describe('useAuth', () => {
  it('starts with loading true then resolves to no user', async () => {
    const { result } = renderHook(() => useAuth())
    expect(result.current.loading).toBe(true)
    await act(async () => {})
    expect(result.current.user).toBeNull()
    expect(result.current.loading).toBe(false)
  })
})
