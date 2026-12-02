import { ErrorReporting } from 'app-errorreporting'

// Set in .env (see .env.example). Error reporting stays disabled while the key is missing.
const apiKey = process.env.NITRO_PUBLIC_BUGSNAG_API_KEY

export function startErrorReporting() {
  if (apiKey) ErrorReporting.start(apiKey)
}

let currentScreen: string | undefined

/** Records a navigation breadcrumb and labels later events with the screen. */
export function trackScreen(name: string | undefined) {
  if (name === undefined || name === currentScreen) return
  const metadata: Record<string, string> =
    currentScreen === undefined ? { to: name } : { from: currentScreen, to: name }
  ErrorReporting.leaveBreadcrumb(`Navigated to ${name}`, 'navigation', metadata)
  ErrorReporting.setContext(name)
  currentScreen = name
}
