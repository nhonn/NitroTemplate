import { useMemo } from 'react'
import { Image, type ImageProps } from 'nitro-ui-renderer'
import type { Layout } from '../ui'

export type GlyphProps = { image: NonNullable<ImageProps['image']>; size: number; color: number; layout?: Layout }

/** A single-color icon tinted with a raw color, for surfaces whose ink is not a theme role (blocks, chips). */
export function Glyph({ image, size, color, layout }: GlyphProps) {
  const style = useMemo(() => ({ tintColor: color }), [color])
  const sized = useMemo(() => ({ width: size, height: size, ...layout }), [size, layout])
  return <Image image={image} resizeMode="contain" layout={sized} style={style} />
}
