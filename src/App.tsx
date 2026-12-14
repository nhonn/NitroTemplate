import { useRef, type ComponentRef } from 'react'
import { Linking } from 'nitro-links'
import { Platform } from 'nitro-ui-core'
import { createBottomTabNavigator, NavigationContainer } from 'nitro-ui-navigation'
import { Image } from 'nitro-ui-renderer'
import exploreIcon from './assets/icons/explore.svg'
import homeIcon from './assets/icons/home.svg'
import proIcon from './assets/icons/pro.svg'
import logo from './assets/logo.svg'
import { ProScreen } from './ProScreen'
import { trackScreen } from './screenTracking'
import { Button, Text, ThemeProvider, VStack } from './ui'

const Tab = createBottomTabNavigator()
const logoLayout = { width: 176, height: 80 }

function openDocs() {
  Linking.openURL('https://nitro-ui.com').catch(console.error)
}

function HomeScreen() {
  return (
    <VStack flex={1} justify="center" align="center" gap="sm" padding="lg" background="background">
      <Image image={logo} layout={logoLayout} />
      <Text variant="title">NitroUI</Text>
      <Text tone="secondary">Edit src/App.tsx to get started.</Text>
    </VStack>
  )
}

function ExploreScreen() {
  return (
    <VStack flex={1} justify="center" align="center" gap="lg" padding="lg" background="background">
      <Text tone="secondary">Add screens in src/App.tsx.</Text>
      <Button variant="glass" size="lg" label="Read the docs" onPress={openDocs} />
    </VStack>
  )
}

export function App() {
  const navigation = useRef<ComponentRef<typeof NavigationContainer>>(null)
  const onRouteChange = () => trackScreen(navigation.current?.getCurrentRoute()?.name)
  return (
    <ThemeProvider>
      <NavigationContainer ref={navigation} onReady={onRouteChange} onStateChange={onRouteChange}>
        <Tab.Navigator>
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{ tabBarIcon: Platform.select({ ios: { sfSymbol: 'house' }, android: homeIcon }) }}
          />
          <Tab.Screen
            name="Explore"
            component={ExploreScreen}
            options={{ tabBarIcon: Platform.select({ ios: { sfSymbol: 'safari' }, android: exploreIcon }) }}
          />
          <Tab.Screen
            name="Pro"
            component={ProScreen}
            options={{ tabBarIcon: Platform.select({ ios: { sfSymbol: 'star' }, android: proIcon }) }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  )
}
