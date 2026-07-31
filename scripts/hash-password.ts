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

if (password.length < 8) {
  console.error("Choose a password of at least 8 characters.");
  process.exit(1);
}

if (password.length < 12) {
  console.warn(
    "Warning: under 12 characters. The dashboard holds customer names, " +
      "phone numbers and photos, so longer is worth it."
  );
}

console.log(hashPassword(password));
