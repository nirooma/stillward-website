/** Floor-plan beats. Copy is the capabilities prototype. No specs. */

export const capabilities = {
  steps: [
    {
      id: "post",
      eyebrow: "The Post",
      title: "Leaves the Post.",
      body: "Set it on guard from your phone, and it heads out on its night route.",
    },
    {
      id: "navigation",
      eyebrow: "Navigation",
      title: "Maps every room in the dark.",
      body: "A 360° lidar measures the walls and furniture around it, and builds the floor plan from them.",
    },
    {
      id: "safety",
      eyebrow: "Safety",
      title: "Stops at the edge.",
      body: "Cliff sensors check the floor ahead, so it never drives off a step.",
    },
    {
      id: "camera",
      eyebrow: "Night camera · On-device AI",
      title: "Knows what matters.",
      body: "The night camera sees motion. On-device AI lets a pet or a curtain be.",
    },
    {
      id: "recognition",
      eyebrow: "Recognition",
      title: "Family or stranger.",
      body: "Knows your household at the entry. Notices anyone it doesn’t.",
    },
    {
      id: "alerts",
      eyebrow: "Alerts",
      title: "Only when it matters.",
      body: "A phone alert, then the light bar, and the siren if you’re away. Then it goes back to the Post to charge.",
    },
  ],
  note: "The diagram shows a complete night route, at rest. Motion is reduced, so nothing animates.",
  planLabel: "Floor plan",
  planLabelLong: "Top-down floor plan of a home, with Stillward One on its night route",
} as const;
