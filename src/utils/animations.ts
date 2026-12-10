
export const transitions = {
  fast: "all 150ms ease",
  normal: "all 250ms ease",
  smooth: "all 400ms cubic-bezier(0.22, 1, 0.36, 1)",
  slow: "all 600ms ease",
} as const;

export const animations = {
  fadeIn: {
    opacity: 0,
    animation: "fadeIn 0.6s ease forwards",
  },

  slideUp: {
    opacity: 0,
    transform: "translateY(30px)",
    animation: "slideUp 0.7s ease forwards",
  },

  scaleIn: {
    opacity: 0,
    transform: "scale(0.95)",
    animation: "scaleIn 0.5s ease forwards",
  },
} as const;

export const hoverEffects = {
  lift: {
    transform: "translateY(-5px)",
    transition: transitions.smooth,
  },

  glow: {
    boxShadow: "0 0 25px rgba(105, 217, 198, 0.15)",
    transition: transitions.normal,
  },
} as const;

export const revealConfig = {
  threshold: 0.15,
  rootMargin: "0px 0px -50px 0px",
  once: true,
} as const;
