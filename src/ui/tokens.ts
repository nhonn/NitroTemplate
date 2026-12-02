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
} as const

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
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: 'bold' },
  title: { fontSize: 28, lineHeight: 34, fontWeight: 'bold' },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: 'semibold' },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: 'semibold' },
  body: { fontSize: 17, lineHeight: 22, fontWeight: 'regular' },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: 'regular' },
  subheadline: { fontSize: 15, lineHeight: 20, fontWeight: 'regular' },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: 'regular' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: 'regular' },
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
