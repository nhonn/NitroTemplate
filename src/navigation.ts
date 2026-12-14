import { useNavigation, type StackNavigationProp } from 'nitro-ui-navigation'

export type RootRoutes = {
  Main: undefined
  HabitForm: { id?: string }
  DoneToday: undefined
  Pro: undefined
}

export function useRootNavigation() {
  return useNavigation<StackNavigationProp<RootRoutes>>()
}
