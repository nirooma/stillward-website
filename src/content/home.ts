/** Landing copy. Matches website_v2/src/index.html. */

export const home = {
  meta: {
    title: "Stillward · Someone’s always home.",
    description: "Stillward One watches over your space at night, and tells your phone only what matters.",
  },
  nav: [
    { href: "#stillward", label: "Stillward One" },
    { href: "#night", label: "How it works" },
    { href: "#app", label: "App" },
    { href: "#post", label: "The Post" },
    { href: "#privacy", label: "Privacy" },
  ],
  cta: "Join the waitlist",
  hero: {
    status: "On guard",
    title: "Someone’s always home.",
    support: "Stillward One watches over your space at night, and tells your phone only what matters.",
    secondary: "See how it works",
    imageAlt: "Stillward One, front view, light bar on",
  },
  turn: {
    eyebrow: "Stillward One",
    title: "From every angle.",
    angles: [
      { id: "front", label: "01 Front", alt: "Stillward One, front view" },
      { id: "three-quarter", label: "02 Three-quarter", alt: "Stillward One, front three-quarter view" },
      { id: "side", label: "03 Side", alt: "Stillward One, side view" },
      { id: "rear", label: "04 Rear", alt: "Stillward One, rear view" },
    ],
  },
  night: {
    eyebrow: "How it works",
    title: "One night with Stillward.",
    steps: [
      {
        id: "wake",
        kicker: "01 · Wake",
        title: "Leaves the Post.",
        body: "Set it on guard from your phone, and it heads out.",
      },
      {
        id: "patrol",
        kicker: "02 · Patrol",
        title: "Looks around.",
        body: "Rooms, hallways, the garden. Quietly, in the dark.",
      },
      {
        id: "alert",
        kicker: "03 · Alert",
        title: "Tells you first.",
        body: "Something wrong? A snapshot on your phone. Otherwise, silence.",
      },
      {
        id: "rest",
        kicker: "04 · Rest",
        title: "Back by morning.",
        body: "It returns to the Post and charges for the next night.",
      },
    ],
  },
  app: {
    eyebrow: "The app",
    title: "Calm, in your pocket.",
    lede: "Set it up, put it on guard, and hear from it only when it counts.",
    screens: [
      { id: "sign-in", label: "Sign in", alt: "Stillward app, welcome screen" },
      { id: "on-guard", label: "On guard", alt: "Stillward app, on guard screen" },
      { id: "setup", label: "Setup", alt: "Stillward app, connection checks during setup" },
    ],
  },
  post: {
    eyebrow: "The Post",
    title: "Home base.",
    body: "Stillward rests and charges on the Post, and goes back to it after every patrol.",
    imageAlt: "Stillward One resting on the Post at dawn",
  },
  privacy: {
    eyebrow: "Privacy",
    title: "Yours to control.",
    facts: [
      {
        title: "Camera off during setup.",
        body: "Setup runs over your Wi-Fi only. The camera stays off.",
      },
      {
        title: "You choose the household.",
        body: "Only the people you add are known as family.",
      },
      {
        title: "One owner, one app.",
        body: "Sign in with Apple, Google or your phone number.",
      },
    ],
  },
  closing: {
    eyebrow: "Stillward One",
    title: "Someone’s always home.",
    field: "Email address",
    note: "Concept · waitlist not live yet",
    imageAlt: "Stillward One by the pool at dusk",
  },
  footer: {
    rights: "© 2026 Stillward",
    concept: "Visuals are concept renders.",
    privacy: "Privacy",
    terms: "Terms",
    contact: "Contact",
  },
} as const;
