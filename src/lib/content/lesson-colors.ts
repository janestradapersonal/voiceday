/** Tailwind classes for each lesson colour (full strings so Tailwind keeps them). */
export const LESSON_COLORS = {
  sun: { hero: "from-sun-400 to-sun-600", soft: "bg-sun-50 ring-sun-200", ink: "text-sun-700" },
  grape: { hero: "from-grape-400 to-grape-600", soft: "bg-grape-50 ring-grape-200", ink: "text-grape-700" },
  leaf: { hero: "from-leaf-400 to-leaf-600", soft: "bg-leaf-50 ring-leaf-200", ink: "text-leaf-700" },
  coral: { hero: "from-coral-400 to-coral-500", soft: "bg-coral-100/50 ring-coral-100", ink: "text-coral-500" },
  sky: { hero: "from-sky-400 to-grape-500", soft: "bg-sky-100/60 ring-sky-100", ink: "text-grape-700" },
} as const;
