import { Text as NativeText, View } from 'nitro-ui-renderer'
import { SectionLabel } from '../components/Form'
import { Glyph } from '../components/Glyph'
import { TabPage } from '../components/Page'
import { ProgressBar } from '../components/ProgressBar'
import { icons } from '../habits/icons'
import { trophies, type Trophy } from '../habits/stats'
import { useAppState, useToday } from '../habits/store'
import { fonts, palette } from '../ui'

function TrophyRow({ trophy }: { trophy: Trophy }) {
  const unlocked = trophy.progress >= 1
  return (
    <View
      layout={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}
      style={{ background: palette.ink850, cornerRadius: 18, cornerCurve: 'continuous' }}
    >
      <View
        layout={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
        style={{
          background: unlocked ? palette.orange400 : palette.ink800,
          cornerRadius: 14,
          cornerCurve: 'continuous',
        }}
      >
        <Glyph
          image={unlocked ? icons.workspacePremium : icons.lock}
          size={24}
          color={unlocked ? palette.ink950 : palette.ink400}
        />
      </View>
      <View layout={{ flex: 1, gap: 4 }}>
        <NativeText font={fonts.semibold} fontSize={16} color={unlocked ? palette.ink100 : palette.ink300}>
          {trophy.title}
        </NativeText>
        <NativeText font={fonts.regular} fontSize={13} color={palette.ink400}>
          {trophy.detail}
        </NativeText>
        {unlocked ? null : (
          <View layout={{ marginTop: 4 }}>
            <ProgressBar value={trophy.progress} height={3} />
          </View>
        )}
      </View>
    </View>
  )
}

export function TrophiesScreen() {
  const state = useAppState()
  const today = useToday()
  const all = trophies(state, today)
  const unlocked = all.filter((trophy) => trophy.progress >= 1)
  const locked = all.filter((trophy) => trophy.progress < 1)
  return (
    <TabPage title="Trophies">
      <NativeText font={fonts.medium} fontSize={15} color={palette.ink300} layout={{ marginTop: 4 }}>
        {`${unlocked.length} of ${all.length} unlocked`}
      </NativeText>
      {unlocked.length > 0 ? <SectionLabel>Unlocked</SectionLabel> : null}
      <View layout={{ gap: 8 }}>
        {unlocked.map((trophy) => (
          <TrophyRow key={trophy.id} trophy={trophy} />
        ))}
      </View>
      {locked.length > 0 ? <SectionLabel>Next up</SectionLabel> : null}
      <View layout={{ gap: 8 }}>
        {locked.map((trophy) => (
          <TrophyRow key={trophy.id} trophy={trophy} />
        ))}
      </View>
    </TabPage>
  )
}
