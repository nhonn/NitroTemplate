import { Platform } from 'nitro-ui-core'
import { Purchases } from 'app-purchases'
import { revenueCatApiKeys } from './config'

// Purchases stay disabled while the key is empty.
const apiKey = Platform.select(revenueCatApiKeys)

/** The RevenueCat entitlement that unlocks the paid features. */
export const proEntitlement = 'pro'

export function configurePurchases() {
  if (apiKey) Purchases.configure(apiKey)
}
