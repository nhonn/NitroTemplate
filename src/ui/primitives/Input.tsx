import { useMemo } from 'react'
import { TextInput, type TextInputProps } from 'nitro-ui-renderer'
import { compose, type Layout } from '../compose'
import { useTheme } from '../ThemeProvider'
import { minTapTarget, opacity } from '../tokens'

export type InputProps = TextInputProps & {
  invalid?: boolean
  disabled?: boolean
}

export function Input({ invalid = false, disabled = false, layout, style, ...rest }: InputProps) {
  const { theme } = useTheme()
  const input = theme.components.input
  const baseLayout = useMemo<Layout>(
    () => ({
      minHeight: Math.max(input.height, minTapTarget),
      paddingHorizontal: input.paddingX,
      borderWidth: 1,
    }),
    [input],
  )
  // Order: base → state.
  const baseStyle = useMemo<NonNullable<TextInputProps['style']>>(
    () => ({
      background: input.background,
      cornerRadius: input.radius,
      borderColor: invalid ? input.borderInvalid : input.border,
      opacity: disabled ? opacity.disabled : 1,
    }),
    [input, invalid, disabled],
  )
  return (
    <TextInput
      {...rest}
      isUserInteractionEnabled={!disabled}
      layout={compose(baseLayout, layout)}
      style={compose(baseStyle, style)}
    />
  )
}
