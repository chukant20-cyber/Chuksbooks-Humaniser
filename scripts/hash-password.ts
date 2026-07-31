/**
 * Generate an ADMIN_PASSWORD_HASH value.
 *
 *   bun run scripts/hash-password.ts 'your-new-password'
 *
 * Paste the output into .env as ADMIN_PASSWORD_HASH.
 */
import { hashPassword } from "../src/lib/server-crypto";

const password = process.argv[2];

if (!password) {
  console.error("Usage: bun run scripts/hash-password.ts '<password>'");
  process.exit(1);
}

if (password.length < 12) {
  console.error("Choose a password of at least 12 characters.");
  process.exit(1);
}

console.log(hashPassword(password));
