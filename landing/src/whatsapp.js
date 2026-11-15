// ⚠️ Put your WhatsApp number here: country code + number, no "+" or spaces.
export const WHATSAPP_NUMBER = '918848133032'

// Builds a WhatsApp link with a pre-filled message naming the package.
export function whatsappLink(packageName) {
  const message = `Hi! I'd like to order the ${packageName} package for my wedding invitation website.`
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
