// BhairavX shared design tokens.
// Import this in every page/component so the whole app stays visually
// consistent. Change a value here and it updates everywhere.

export const C = {
  bg: "#F6F7FA",
  panel: "#FFFFFF",
  border: "#E7EAF0",
  borderSoft: "#EEF0F4",
  text: "#161C2C",
  textMuted: "#6B7280",
  textFaint: "#9AA1AE",
  brand: "#2F6FED",
  brandDim: "#EAF1FE",
  brandDark: "#1B4FC4",
  warning: "#F5A623",
  warningDim: "#FDF3E2",
  critical: "#EF4444",
  criticalDim: "#FDEAEA",
  success: "#16A34A",
  successDim: "#E8F7EE",
  purple: "#7C5CFC",
  purpleDim: "#F1EDFE",
};

// Maps a semantic tone name -> {fg, bg} pair, used by StatCard, AlertCard,
// Badge, and any icon-chip component across the app.
export const toneMap = {
  brand: { fg: C.brand, bg: C.brandDim },
  warning: { fg: C.warning, bg: C.warningDim },
  critical: { fg: C.critical, bg: C.criticalDim },
  success: { fg: C.success, bg: C.successDim },
  purple: { fg: C.purple, bg: C.purpleDim },
};

export const fontImport = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');`;