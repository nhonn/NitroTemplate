import { registerApp } from 'nitro-ui-renderer'
import { App } from './App'
import { configurePurchases } from './purchases'

configurePurchases()
registerApp(App)
