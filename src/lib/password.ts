import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

/**
 * Password hashing utilities — zero external dependencies (node:crypto scrypt).
 *
 * Stored format:  scrypt$<N>$<saltHex>$<hashHex>
 *
 * Backward compatibility: accounts created before this treatment stored
 * plaintext passwords. `verifyPassword` accepts both, and login performs a
 * best-effort upgrade to a scrypt hash once the plaintext password is proven.
 */

const KEYLEN = 64
const SCRYPT_COST = 16384 // N

export function hashPassword(plain: string): string {
  const salt = randomBytes(16)
  const hash = scryptSync(plain, salt, KEYLEN, { N: SCRYPT_COST })
  return `scrypt$${SCRYPT_COST}$${salt.toString('hex')}$${hash.toString('hex')}`
}

export function isHashedPassword(stored: string | null | undefined): boolean {
  if (!stored) return false
  return stored.startsWith('scrypt$')
}

export function verifyPassword(
  plain: string,
  stored: string | null | undefined
): boolean {
  if (!stored) return false

  if (isHashedPassword(stored)) {
    try {
      const [scheme, costRaw, saltHex, hashHex] = stored.split('$')
      if (scheme !== 'scrypt' || !costRaw || !saltHex || !hashHex) return false
      const cost = parseInt(costRaw, 10)
      const salt = Buffer.from(saltHex, 'hex')
      const expected = Buffer.from(hashHex, 'hex')
      const actual = scryptSync(plain, salt, expected.length, { N: cost })
      // Constant-time compare to avoid timing attacks
      return expected.length === actual.length && timingSafeEqual(expected, actual)
    } catch {
      return false
    }
  }

  // Legacy plaintext account — exact comparison (previous behavior)
  return stored === plain
}
