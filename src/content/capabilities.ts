/**
 * Capabilities network. Copy matches the v2 mock. No specs, and no
 * recognition stills.
 */

export const capabilities = {
  eyebrow: "Capabilities",
  headline: ["Sleep soundly.", "Stillward is awake."] as const,
  pillars: [
    {
      id: "ai",
      label: "AI",
      title: "Knows what matters.",
      body: "Understands the scene, and lets pets, curtains and shadows be.",
    },
    {
      id: "sensors",
      label: "Smart sensors",
      title: "Sees in the dark.",
      body: "Night camera, lidar, cliff sensors and a microphone, working as one.",
    },
    {
      id: "recognition",
      label: "Recognition",
      title: "Family or stranger.",
      body: "Knows your household. Notices anyone it doesn’t.",
    },
    {
      id: "alerts",
      label: "Smart alerts",
      title: "Only when it matters.",
      body: "A snapshot on your phone. Then light, and the siren if you’re away.",
      status: true,
    },
  ],
  minors: [
    { id: "camera", label: "Camera" },
    { id: "lights", label: "Lights" },
    { id: "siren", label: "Siren" },
    { id: "post", label: "The Post" },
  ],
} as const;
