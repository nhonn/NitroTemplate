// Semantic and component token layers. Both themes are built once at module load.
import type { BoxShadow, ColorSchemeName } from 'nitro-ui-renderer'
import { elevation, palette, radius, space, type TypeVariant } from './tokens'

export type ColorRoles = {
  background: number
  surface: number
  textPrimary: number
  /** At least 4.5:1 on background and surface. */
  textSecondary: number
  /** At least 3:1; large or non-essential text only. */
  textTertiary: number
  accent: number
  accentFill: number
  onAccent: number
  danger: number
  dangerFill: number
  onDanger: number
  success: number
  fill: number
  separator: number
  border: number
}
export type ColorRole = keyof ColorRoles

const light: ColorRoles = {
  background: palette.white,
  surface: palette.gray50,
  textPrimary: palette.black,
  textSecondary: palette.gray600,
  textTertiary: palette.gray500,
  accent: palette.blue700,
  accentFill: palette.blue600,
  onAccent: palette.white,
  danger: palette.red600,
  dangerFill: palette.red600,
  onDanger: palette.white,
  success: palette.green700,
  fill: palette.gray100,
  separator: palette.gray300,
  border: palette.gray200,
}

// DayBlock is dark only: the colored blocks are designed against a near-black board.
const dark: ColorRoles = {
  background: palette.ink950,
  surface: palette.ink850,
  textPrimary: palette.ink100,
  textSecondary: palette.ink300,
  textTertiary: palette.ink400,
  accent: palette.orange400,
  accentFill: palette.orange400,
  onAccent: palette.ink950,
  danger: palette.red300,
  dangerFill: palette.red700,
  onDanger: palette.white,
  success: palette.green300,
  fill: palette.ink800,
  separator: palette.ink800,
  border: palette.ink700,
}

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'glass'
export type ButtonSize = 'sm' | 'md' | 'lg'

export type Theme = {
  scheme: ColorSchemeName
  colors: ColorRoles
  components: {
    button: {
      variants: Record<ButtonVariant, { background?: number; label: number }>
      sizes: Record<ButtonSize, { height: number; paddingX: number; gap: number; radius: number; text: TypeVariant }>
    }
    card: { background: number; radius: number; padding: number; shadow: readonly BoxShadow[] }
    input: {
      background: number
      border: number
      borderInvalid: number
      radius: number
      height: number
      paddingX: number
    }
    divider: { color: number; thickness: number }
  }
}

function createTheme(scheme: ColorSchemeName, c: ColorRoles): Theme {
  return {
    scheme,
    colors: c,
    components: {
      button: {
        variants: {
          primary: { background: c.accentFill, label: c.onAccent },
          secondary: { background: c.fill, label: c.accent },
          ghost: { label: c.accent },
          danger: { background: c.dangerFill, label: c.onDanger },
          // Background applies only where liquid glass is unsupported.
          glass: { background: c.fill, label: c.textPrimary },
        },
        sizes: {
          sm: { height: 32, paddingX: space.md, gap: space.xs, radius: radius.md, text: 'subheadline' },
          md: { height: 44, paddingX: space.lg, gap: space.sm, radius: radius.lg, text: 'headline' },
          lg: { height: 52, paddingX: space.xl, gap: space.sm, radius: radius.xl, text: 'headline' },
        },
      },
      card: {
        background: c.surface,
        radius: radius.lg,
        padding: space.lg,
        shadow: scheme === 'light' ? elevation.low : [],
      },
      input: {
        background: c.surface,
        border: c.border,
        borderInvalid: c.danger,
        radius: radius.md,
        height: 44,
        paddingX: space.md,
      },
      divider: { color: c.separator, thickness: 1 },
    },
  }
}

export const themes: Record<ColorSchemeName, Theme> = {
  light: createTheme('light', light),
  dark: createTheme('dark', dark),
}
