import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { useColorScheme, useRootContext, type ColorSchemeName } from 'nitro-ui-renderer'
import { themes, type Theme } from './theme'
import { breakpoints, typeScale, type Breakpoint, type TypeStyle, type TypeVariant } from './tokens'

export type Typography = Record<TypeVariant, TypeStyle>

const typographyByScale = new Map<number, Typography>()

/** Type scale multiplied by an in-app text size preference, built once per scale. */
function getTypography(scale: number): Typography {
  let typography = typographyByScale.get(scale)
  if (typography === undefined) {
    typography = {} as Typography
    for (const variant of Object.keys(typeScale) as TypeVariant[]) {
      const base = typeScale[variant]
      typography[variant] = {
        fontSize: Math.round(base.fontSize * scale),
        lineHeight: Math.round(base.lineHeight * scale),
        fontWeight: base.fontWeight,
      }
    }
    typographyByScale.set(scale, typography)
  }
  return typography
}

type ThemeContextValue = { theme: Theme; typography: Typography }

const ThemeContext = createContext<ThemeContextValue>({ theme: themes.light, typography: getTypography(1) })
// Separate context so breakpoint changes re-render only components that read them.
const BreakpointContext = createContext<Breakpoint>('compact')

function breakpointFor(width: number): Breakpoint {
  if (width >= breakpoints.expanded) return 'expanded'
  if (width >= breakpoints.medium) return 'medium'
  return 'compact'
}

function useWindowBreakpoint(): Breakpoint {
  const controller = useRootContext()
  const store = useMemo(() => {
    let current = breakpointFor(controller.view.getFrame().width)
    return {
      getSnapshot: () => current,
      subscribe: (onChange: () => void) => {
        const subscription = controller.addOnSizeChangedListener((size) => {
          const next = breakpointFor(size.width)
          if (next !== current) {
            current = next
            onChange()
          }
        })
        return subscription.remove
      },
    }
  }, [controller])
  return useSyncExternalStore(store.subscribe, store.getSnapshot)
}

export type ThemeProviderProps = {
  children: ReactNode
  /** Forces a color scheme. Defaults to the system scheme. */
  scheme?: ColorSchemeName
  /**
   * In-app text size multiplier applied to every type style.
   * NitroUI 0.2.1 does not expose the system text size: Android already scales
   * fontSize with the system setting; iOS has no Dynamic Type.
   */
  fontScale?: number
}

export function ThemeProvider({ children, scheme, fontScale = 1 }: ThemeProviderProps) {
  const systemScheme = useColorScheme()
  const theme = themes[scheme ?? systemScheme]
  const typography = getTypography(fontScale)
  const value = useMemo(() => ({ theme, typography }), [theme, typography])
  const breakpoint = useWindowBreakpoint()
  return (
    <ThemeContext.Provider value={value}>
      <BreakpointContext.Provider value={breakpoint}>{children}</BreakpointContext.Provider>
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}

export function useBreakpoint(): Breakpoint {
  return useContext(BreakpointContext)
}
