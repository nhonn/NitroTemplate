import { registerApp } from 'nitro-ui-renderer'
import { App } from './App'
import { ErrorBoundary } from './ErrorBoundary'
import { startErrorReporting } from './errorReporting'
import { configurePurchases } from './purchases'

function Root() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  )
}

startErrorReporting()
configurePurchases()
registerApp(Root)
