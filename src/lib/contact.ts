// Central contact configuration for FEETS BY ADJOA
// Update these values in one place to keep the whole site in sync.

export const CONTACT = {
  // WhatsApp — used for wa.me deep links and "open chat" CTAs
  whatsappDisplay: "+234 701 170 5075",
  whatsappNumber: "2347011705075", // E.164 without +, for wa.me links
  whatsappShortLink: "https://wa.link/9j9ifd", // Adjoa's personal wa.link

  // Instagram
  instagramHandle: "feetsbyadjoa",
  instagramUrl: "https://instagram.com/feetsbyadjoa",

  // Email
  email: "faithopara23@gmail.com",

  // Phone (for tel: links — same as WhatsApp for now)
  phoneDisplay: "+234 701 170 5075",
  phoneTel: "+2347011705075",

  // Workshop
  workshopLocation: "Port Harcourt, Rivers State, Nigeria",
  workshopHours: "Monday – Friday: 9am – 6pm · Saturday: 10am – 4pm · Sunday: closed",
} as const;

// Helper: build a wa.me deep link with a prefilled message
export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// Helper: build a mailto: link with subject + body
export function buildMailtoLink(subject: string, body: string): string {
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}
