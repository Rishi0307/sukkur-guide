// ✏️ Put your team's details here. They are used on the Contact page and the Coming Soon page.

// WhatsApp number in international format: country code + number, no "+", spaces or dashes.
// Example: 0300 1234567 becomes '923001234567'
export const WHATSAPP_NUMBER = '923213800569'

export const EMAIL = 'exploreindus@gmail.com'

export const TEAM_NAME = 'Indus Explorer team'
export const ORGANISATION = 'Sukkur IBA University'
export const LOCATION = 'Sukkur, Sindh, Pakistan'

// Message that is already typed when someone opens WhatsApp
export const WHATSAPP_MESSAGE = 'Assalam o Alaikum! I have a question about the Indus Explorer Sukkur guide.'

export function whatsappLink(message = WHATSAPP_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function emailLink(subject = 'Indus Explorer – Sukkur guide') {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`
}

// Shows a phone number nicely, e.g. 923001234567 -> +92 300 1234567
export function prettyNumber() {
  const n = WHATSAPP_NUMBER
  if (n.startsWith('92') && n.length === 12) return `+92 ${n.slice(2, 5)} ${n.slice(5)}`
  return `+${n}`
}
