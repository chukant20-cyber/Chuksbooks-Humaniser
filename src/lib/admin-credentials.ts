// Shared admin credentials — imported by both client and server code.
// NOTE: These are intentionally in a non-"use client" file so they can be
// imported by API routes without losing the export.

export const ADMIN_CREDENTIALS = {
  username: "2347011705075", // Adjoa's phone number
  password: "oparafaith",
} as const;
