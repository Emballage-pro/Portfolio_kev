/** Teintes de la nébuleuse (valeurs linéaires RVB). Leurs noms affichés sont dans src/i18n (ctf.tints). */
export const PALETTES = {
  // « Rosé » : vieux rose et pêche sur un fond prune presque noir, poches bleu ardoise pour la profondeur
  rose: { swatch: '#D98BA0', deep: [0.08, 0.015, 0.04], mid: [0.58, 0.14, 0.30], hot: [1.0, 0.62, 0.70], cool: [0.07, 0.06, 0.18], void: [0.012, 0.005, 0.009] },
  glacier: { swatch: '#9FB4C8', deep: [0.02, 0.03, 0.05], mid: [0.16, 0.20, 0.26], hot: [0.70, 0.78, 0.86], cool: [0.05, 0.10, 0.20], void: [0.006, 0.007, 0.010] },
  braise: { swatch: '#B0384A', deep: [0.07, 0.01, 0.025], mid: [0.34, 0.05, 0.10], hot: [0.95, 0.50, 0.42], cool: [0.04, 0.05, 0.14], void: [0.009, 0.004, 0.006] },
  aurore: { swatch: '#5FB8A8', deep: [0.01, 0.03, 0.06], mid: [0.04, 0.22, 0.26], hot: [0.55, 0.85, 0.60], cool: [0.30, 0.07, 0.30], void: [0.004, 0.007, 0.012] },
  emeraude: { swatch: '#2E8C6E', deep: [0.012, 0.06, 0.06], mid: [0.03, 0.26, 0.20], hot: [0.40, 0.80, 0.62], cool: [0.22, 0.05, 0.12], void: [0.004, 0.010, 0.010] },
  cuivre: { swatch: '#B4693A', deep: [0.09, 0.025, 0.02], mid: [0.40, 0.13, 0.05], hot: [0.85, 0.47, 0.17], cool: [0.03, 0.12, 0.17], void: [0.010, 0.006, 0.006] },
  abysse: { swatch: '#2D4C9A', deep: [0.02, 0.05, 0.16], mid: [0.06, 0.18, 0.48], hot: [0.10, 0.42, 0.62], cool: [0.20, 0.09, 0.36], void: [0.006, 0.008, 0.016] },
} as const;
export type PaletteName = keyof typeof PALETTES;
export type Palette = (typeof PALETTES)[PaletteName];
