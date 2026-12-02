import { Platform } from 'nitro-ui-core'
import { Purchases } from 'app-purchases'

// Set in .env (see .env.example). Purchases stay disabled while the key is missing.
const apiKey = Platform.select({
  ios: process.env.NITRO_PUBLIC_REVENUECAT_IOS_API_KEY,
  android: process.env.NITRO_PUBLIC_REVENUECAT_ANDROID_API_KEY,
})

/** The RevenueCat entitlement that unlocks the paid features. */
export const proEntitlement = 'pro'

export function configurePurchases() {
  if (apiKey) Purchases.configure(apiKey)
}
