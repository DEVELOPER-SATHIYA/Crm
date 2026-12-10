
export const colors = {
  background: "#0B0F14",
  surface: "#121922",
  border: "#202B36",

  text: "#F4F7FA",
  accent: "#69D9C6",
  muted: "#94A3B8",
  secondary: "#8B9EFF",
  highlight: "#E8B86D",
} as const;

export const theme = {
  colors,
} as const;

export type ThemeColors = keyof typeof colors;
