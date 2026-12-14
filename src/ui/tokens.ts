// Raw token layer: plain values with no meaning attached.
// Semantic roles (theme.ts) and component tokens reference these; screens should not.
import { AnimationCurve, type FontWeight } from 'nitro-ui-renderer'

/** sRGB colors as 0xRRGGBBAA. */
export const palette = {
  white: 0xffffffff,
  black: 0x000000ff,
  transparent: 0x00000000,

  gray50: 0xf2f2f7ff,
  gray100: 0xe5e5eaff,
  gray200: 0xd1d1d6ff,
  gray300: 0xc6c6c8ff,
  gray500: 0x8e8e93ff,
  gray600: 0x6c6c70ff,
  gray700: 0x48484aff,
  gray750: 0x38383aff,
  gray800: 0x2c2c2eff,
  gray900: 0x1c1c1eff,
  gray950: 0x121214ff,

  blue300: 0x64aaffff,
  blue600: 0x0066ccff,
  blue700: 0x0058b0ff,

  red300: 0xff6961ff,
  red600: 0xd70015ff,
  red700: 0xb50012ff,

  green300: 0x30db5bff,
  green600: 0x248a3dff,
  green700: 0x1e7b34ff,

  // DayBlock surfaces: a warm near-black board with slightly lifted cells and chips.
  ink950: 0x161616ff,
  ink900: 0x1f1f1fff,
  ink850: 0x262626ff,
  ink800: 0x2e2e2eff,
  ink700: 0x3a3a3aff,
  ink400: 0x8a8a8aff,
  ink300: 0xa8a8a8ff,
  ink100: 0xf2f2f2ff,

  orange400: 0xf5a524ff,
  orange500: 0xee9620ff,
  orange900: 0x4a2a00ff,
} as const

/** A block color: its fill and the ink drawn on top of it. */
export type BlockSwatch = { fill: number; ink: number; inkMuted: number }

/** Habit block colors. The ink is a deep shade of the fill, except on the saturated blue. */
export const blockSwatches = {
  blue: { fill: 0x2f3df0ff, ink: 0xd6dcffff, inkMuted: 0xa9b2ffff },
  sky: { fill: 0xa3d5f2ff, ink: 0x11476bff, inkMuted: 0x3a6f92ff },
  yellow: { fill: 0xf2c84eff, ink: 0x6b4708ff, inkMuted: 0x93702aff },
  salmon: { fill: 0xef9d7cff, ink: 0x7d2a0dff, inkMuted: 0xa55134ff },
  pink: { fill: 0xf1b9ebff, ink: 0x8f1780ff, inkMuted: 0xae4aa2ff },
  green: { fill: 0x93d99dff, ink: 0x165a26ff, inkMuted: 0x3f7d4cff },
  sand: { fill: 0xe8d7bcff, ink: 0x6a5233ff, inkMuted: 0x8d7556ff },
  lilac: { fill: 0xb9b2f5ff, ink: 0x352a8fff, inkMuted: 0x5a50acff },
} as const satisfies Record<string, BlockSwatch>
export type BlockColor = keyof typeof blockSwatches

/** The color a block turns while its completion is celebrated. */
export const doneSwatch: BlockSwatch = { fill: palette.orange500, ink: palette.orange900, inkMuted: 0x7a4a10ff }

export const space = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
} as const
export type SpaceToken = keyof typeof space

export const radius = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 22,
  full: 9999,
} as const
export type RadiusToken = keyof typeof radius

export type TypeStyle = { fontSize: number; lineHeight: number; fontWeight: FontWeight }

/** Mirrors the iOS text styles at the default content size. */
export const typeScale = {
  display: { fontSize: 44, lineHeight: 48, fontWeight: 'semibold' },
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: 'bold' },
  title: { fontSize: 28, lineHeight: 34, fontWeight: 'bold' },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: 'semibold' },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: 'semibold' },
  body: { fontSize: 17, lineHeight: 22, fontWeight: 'regular' },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: 'regular' },
  subheadline: { fontSize: 15, lineHeight: 20, fontWeight: 'regular' },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: 'regular' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: 'regular' },
  micro: { fontSize: 11, lineHeight: 14, fontWeight: 'medium' },
} as const satisfies Record<string, TypeStyle>
export type TypeVariant = keyof typeof typeScale

export const iconSize = { sm: 16, md: 20, lg: 24, xl: 28 } as const
export type IconSize = keyof typeof iconSize

export const opacity = { disabled: 0.4, pressed: 0.7 } as const

/** Durations are in seconds, as View.animate expects. */
export const motion = {
  duration: { fast: 0.12, normal: 0.22, slow: 0.35 },
  curve: {
    standard: AnimationCurve.EaseInOut,
    enter: AnimationCurve.EaseOut,
    exit: AnimationCurve.EaseIn,
    linear: AnimationCurve.Linear,
  },
  spring: {
    snappy: { duration: 0.3, dampingRatio: 0.85 },
    bouncy: { duration: 0.45, dampingRatio: 0.6 },
  },
} as const

/** Minimum width in points for each window size class (Material 3). */
export const breakpoints = { compact: 0, medium: 600, expanded: 840 } as const
export type Breakpoint = keyof typeof breakpoints

/** Apple HIG minimum hit target, in points. */
export const minTapTarget = 44

export const elevation = {
  low: [{ offsetX: 0, offsetY: 1, blurRadius: 3, color: 0x0000001f }],
  high: [{ offsetX: 0, offsetY: 6, blurRadius: 16, color: 0x00000029 }],
} as const
