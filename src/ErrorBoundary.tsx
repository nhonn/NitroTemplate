import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ErrorReporting } from 'app-errorreporting'
import { Button, Text, VStack } from './ui'

type Props = { children: ReactNode }
type State = { failed: boolean }

/** Reports render errors to Bugsnag and shows a retry screen instead of an empty window. Sits above the theme provider, so the fallback uses the default theme. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    ErrorReporting.notify(error, {
      unhandled: true,
      metadata: info.componentStack ? { componentStack: info.componentStack } : undefined,
    })
  }

  retry = () => this.setState({ failed: false })

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <VStack flex={1} justify="center" align="center" gap="lg" padding="lg" background="background">
        <Text variant="title">Something went wrong</Text>
        <Button label="Try again" onPress={this.retry} />
      </VStack>
    )
  }
}
