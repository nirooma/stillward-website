/**
 * Single contact address for the whole site.
 * Placeholder until a real Stillward inbox exists. Every contact
 * action builds its mailto from this constant.
 */
export const CONTACT_EMAIL = "hello@example.com";

export function contactHref(subject = "Stillward") {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
