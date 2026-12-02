import { Box, type BoxProps } from './Box'

export type StackProps = Omit<BoxProps, 'direction'>

export function VStack(props: StackProps) {
  return <Box direction="column" {...props} />
}

export function HStack(props: StackProps) {
  return <Box direction="row" align="center" {...props} />
}
