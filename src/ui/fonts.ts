import type { FontAsset, FontWeight } from 'nitro-ui-renderer'
import alloBold from '../assets/fonts/Allo-Bold.otf'
import alloMedium from '../assets/fonts/Allo-Medium.otf'
import alloRegular from '../assets/fonts/Allo-Regular.otf'
import alloSemiBold from '../assets/fonts/Allo-SemiBold.otf'

/** Allo (SIL OFL 1.1, src/assets/fonts/OFL.txt). A bundled face carries its own weight, so each weight is a file. */
export const fonts: Record<FontWeight, FontAsset> = {
  regular: alloRegular,
  medium: alloMedium,
  semibold: alloSemiBold,
  bold: alloBold,
}
