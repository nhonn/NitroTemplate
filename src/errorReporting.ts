import { ErrorReporting } from 'app-errorreporting'
import { bugsnagApiKey } from './config'

export function startErrorReporting() {
  if (bugsnagApiKey) ErrorReporting.start(bugsnagApiKey)
}

/** Records a navigation breadcrumb and labels later events with the screen. */
export function recordScreenChange(from: string | undefined, to: string) {
  ErrorReporting.leaveBreadcrumb(`Navigated to ${to}`, 'navigation', from === undefined ? { to } : { from, to })
  ErrorReporting.setContext(to)
}
