import { useEffect, useMemo, useRef, useState } from 'react'
import { hasActiveEntitlement, Purchases, type CustomerInfo, type Offering, type Package } from 'app-purchases'
import { isLiquidGlassSupported, LiquidGlassView } from 'nitro-ui-glass'
import { TapGestureRecognizer, Text, useColorScheme, View } from 'nitro-ui-renderer'
import { proEntitlement } from './purchases'

// Android and iOS before 26 have no glass, so buttons get a plain background there.
const buttonBackground = isLiquidGlassSupported ? undefined : 'rgba(120, 120, 128, 0.16)'

function Button({ title, onPress }: { title: string; onPress: () => void }) {
  const colorScheme = useColorScheme()
  const onPressRef = useRef(onPress)
  onPressRef.current = onPress
  const gestures = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = () => onPressRef.current()
    return [gesture]
  }, [])
  return (
    <LiquidGlassView
      interactive
      style={{ cornerRadius: 22, background: buttonBackground }}
      layout={{ marginTop: 12, paddingVertical: 12, paddingHorizontal: 20 }}
      gestureRecognizers={gestures}
    >
      <Text color={colorScheme === 'dark' ? 'white' : 'black'}>{title}</Text>
    </LiquidGlassView>
  )
}

export function ProScreen() {
  const colorScheme = useColorScheme()
  const [offering, setOffering] = useState<Offering>()
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>()
  const [message, setMessage] = useState<string>()

  useEffect(() => {
    if (!Purchases.isConfigured) return
    Purchases.getOfferings()
      .then((offerings) => setOffering(offerings.current))
      .catch((error) => setMessage(String(error)))
    Purchases.getCustomerInfo()
      .then(setCustomerInfo)
      .catch((error) => setMessage(String(error)))
    return Purchases.addCustomerInfoListener(setCustomerInfo)
  }, [])

  if (!Purchases.isConfigured) {
    return (
      <View layout={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <Text color={0x666666ff}>Add your RevenueCat API keys to src/config.ts.</Text>
      </View>
    )
  }

  const purchase = (pkg: Package) => {
    setMessage(undefined)
    Purchases.purchasePackage(pkg)
      .then((info) => {
        if (info) setCustomerInfo(info)
      })
      .catch((error) => setMessage(String(error)))
  }
  const restore = () => {
    setMessage(undefined)
    Purchases.restorePurchases()
      .then(setCustomerInfo)
      .catch((error) => setMessage(String(error)))
  }
  const showPaywall = () => {
    setMessage(undefined)
    Purchases.presentPaywall()
      .then((result) => {
        if (result === 'error') setMessage('The purchase did not go through.')
      })
      .catch((error) => setMessage(String(error)))
  }
  const manageSubscription = () => {
    setMessage(undefined)
    Purchases.presentCustomerCenter().catch((error) => setMessage(String(error)))
  }
  const isPro = customerInfo != null && hasActiveEntitlement(customerInfo, proEntitlement)

  return (
    <View layout={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      <Text fontSize={28} color={colorScheme === 'dark' ? 'white' : 'black'}>
        {isPro ? 'You are Pro' : 'Go Pro'}
      </Text>
      {!isPro &&
        offering?.packages.map((pkg) => (
          <Button
            key={pkg.identifier}
            title={`${pkg.product.title} · ${pkg.product.priceString}`}
            onPress={() => purchase(pkg)}
          />
        ))}
      {isPro ? (
        <Button title="Manage subscription" onPress={manageSubscription} />
      ) : (
        <Button title="See all plans" onPress={showPaywall} />
      )}
      <Button title="Restore purchases" onPress={restore} />
      {message != null && (
        <Text color={0xff3b30ff} layout={{ marginTop: 12 }}>
          {message}
        </Text>
      )}
    </View>
  )
}
