export const theme = {
  colors: {
    background: "#0b0b0f",
    surface: "#16161d",
    surfaceAlt: "#1f1f29",
    border: "#2c2c3a",
    text: "#f4f4f6",
    textMuted: "#a0a0b2",
    primary: "#1db954",
    primaryHover: "#1ed760",
    onPrimary: "#04140a",
    success: "#1db954",
    warning: "#f5a524",
    danger: "#f31260",
    focus: "#7c9cff",
  },
  radii: {
    sm: "6px",
    md: "10px",
    lg: "16px",
    pill: "999px",
  },
  spacing: (factor: number) => `${factor * 4}px`,
  fonts: {
    body: "var(--font-geist-sans), system-ui, sans-serif",
    mono: "var(--font-geist-mono), ui-monospace, monospace",
  },
  breakpoints: {
    sm: "640px",
    md: "900px",
  },
} as const;

export type AppTheme = typeof theme;
