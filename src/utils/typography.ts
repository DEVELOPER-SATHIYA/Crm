
export const fonts = {
  heading: '"Space Grotesk", sans-serif',
  body: '"Inter", sans-serif',
  mono: '"JetBrains Mono", monospace',
} as const;

export const typography = {
  h1: {
    fontSize: "clamp(2.5rem, 6vw, 5rem)",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.04em",
  },

  h2: {
    fontSize: "clamp(2rem, 4vw, 3.5rem)",
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: "-0.03em",
  },

  h3: {
    fontSize: "1.5rem",
    fontWeight: 600,
    lineHeight: 1.3,
  },

  body: {
    fontSize: "1rem",
    fontWeight: 400,
    lineHeight: 1.7,
  },

  small: {
    fontSize: "0.875rem",
    fontWeight: 400,
    lineHeight: 1.5,
  },

  code: {
    fontSize: "0.875rem",
    fontWeight: 400,
    lineHeight: 1.6,
  },
} as const;
