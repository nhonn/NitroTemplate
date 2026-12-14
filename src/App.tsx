import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { createStackNavigator, NavigationContainer } from 'nitro-ui-navigation'
import { View } from 'nitro-ui-renderer'
import { ScreenHeader } from './components/ScreenHeader'
import { TabBar, type TabItem } from './components/TabBar'
import { icons } from './habits/icons'
import { useRootNavigation, type RootRoutes } from './navigation'
import { ProScreen } from './ProScreen'
import { DoneTodayScreen } from './screens/DoneTodayScreen'
import { HabitFormScreen } from './screens/HabitFormScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { StatsScreen } from './screens/StatsScreen'
import { TodayScreen } from './screens/TodayScreen'
import { TrophiesScreen } from './screens/TrophiesScreen'
import { trackScreen } from './screenTracking'
import { palette, ThemeProvider } from './ui'

const Stack = createStackNavigator<RootRoutes>()

type TabName = 'Today' | 'Stats' | 'Trophies' | 'Profile'
const tabs: (TabItem<TabName> & { component: () => React.JSX.Element })[] = [
  { name: 'Today', label: 'Today', icon: icons.today, component: TodayScreen },
  { name: 'Stats', label: 'Stats', icon: icons.barChart, component: StatsScreen },
  { name: 'Trophies', label: 'Trophies', icon: icons.emojiEvents, component: TrophiesScreen },
  { name: 'Profile', label: 'Profile', icon: icons.person, component: ProfileScreen },
]

// The native tab bar cannot be restyled, so tabs live inside one stack screen behind a custom bar.
let currentTab: TabName = 'Today'

const fill = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } as const
const hidden = { opacity: 0 }
const shown = { opacity: 1 }

function MainScreen() {
  const [tab, setTab] = useState<TabName>(currentTab)
  useEffect(() => {
    currentTab = tab
    trackScreen(tab)
  }, [tab])
  return (
    <View layout={{ flex: 1 }} style={{ background: palette.ink950 }}>
      {/* Every tab stays mounted so its scroll position and the board's state survive switching. */}
      {tabs.map(({ name, component: Screen }) => (
        <View key={name} layout={fill} style={name === tab ? shown : hidden} isUserInteractionEnabled={name === tab}>
          <Screen />
        </View>
      ))}
      <TabBar tabs={tabs} current={tab} onSelect={setTab} />
    </View>
  )
}

function ProRoute() {
  const navigation = useRootNavigation()
  return (
    <View layout={{ flex: 1 }} style={{ background: palette.ink950 }}>
      <ScreenHeader title="DayBlock Pro" onBack={() => navigation.goBack()} />
      <ProScreen />
    </View>
  )
}

const screenOptions = { headerShown: false }

export function App() {
  const navigation = useRef<ComponentRef<typeof NavigationContainer>>(null)
  const onRouteChange = () => {
    const route = navigation.current?.getCurrentRoute()?.name
    trackScreen(route === 'Main' ? currentTab : route)
  }
  return (
    <ThemeProvider scheme="dark">
      <NavigationContainer ref={navigation} onReady={onRouteChange} onStateChange={onRouteChange}>
        <Stack.Navigator initialRouteName="Main" screenOptions={screenOptions}>
          <Stack.Screen name="Main" component={MainScreen} />
          <Stack.Screen name="HabitForm" component={HabitFormScreen} />
          <Stack.Screen name="DoneToday" component={DoneTodayScreen} />
          <Stack.Screen name="Pro" component={ProRoute} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  )
}
