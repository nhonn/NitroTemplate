import { useState } from 'react'
import { Text as NativeText, View } from 'nitro-ui-renderer'
import { Card, RowButton, SectionLabel, Segmented, Separator } from '../components/Form'
import { TabPage } from '../components/Page'
import { shortDate } from '../habits/dates'
import { challengeLengths } from '../habits/model'
import { challengeProgress, gems, perfectDaysPerGem } from '../habits/stats'
import { eraseEverything, restartChallenge, setChallengeLength, useAppState, useToday } from '../habits/store'
import { useRootNavigation } from '../navigation'
import { fonts, palette } from '../ui'

type Length = `${(typeof challengeLengths)[number]}`

export function ProfileScreen() {
  const state = useAppState()
  const today = useToday()
  const navigation = useRootNavigation()
  const [confirm, setConfirm] = useState<'restart' | 'erase'>()
  const progress = challengeProgress(state, today)

  const confirmThen = (kind: 'restart' | 'erase', action: () => void) => {
    if (confirm !== kind) {
      setConfirm(kind)
      return
    }
    setConfirm(undefined)
    action()
  }

  return (
    <TabPage title="Profile">
      <SectionLabel>Challenge</SectionLabel>
      <Card>
        <View layout={{ padding: 12, gap: 4 }}>
          <NativeText font={fonts.semibold} fontSize={17} color={palette.ink100}>
            {progress.finished
              ? `${progress.length}-day challenge complete`
              : `Day ${progress.day} of ${progress.length}`}
          </NativeText>
          <NativeText font={fonts.regular} fontSize={13} color={palette.ink400}>
            {`Started ${shortDate(state.challenge.startedOn)}`}
          </NativeText>
        </View>
        <View layout={{ paddingHorizontal: 4, paddingBottom: 4 }}>
          <Segmented<Length>
            options={challengeLengths.map((length) => ({ value: `${length}` as Length, label: `${length} days` }))}
            value={`${state.challenge.length}` as Length}
            onChange={(value) => setChallengeLength(Number(value))}
          />
        </View>
        <Separator />
        <RowButton
          label={confirm === 'restart' ? 'Tap again to restart from today' : 'Restart challenge'}
          tone="accent"
          onPress={() => confirmThen('restart', restartChallenge)}
        />
      </Card>
      <NativeText font={fonts.regular} fontSize={13} color={palette.ink400} layout={{ marginTop: 6 }}>
        Restarting sets today as Day 1. Your habits and history stay.
      </NativeText>

      <SectionLabel>Gems</SectionLabel>
      <Card>
        <View layout={{ padding: 12, gap: 4 }}>
          <NativeText font={fonts.semibold} fontSize={17} color={palette.ink100}>
            {`${gems(state)} available`}
          </NativeText>
          <NativeText font={fonts.regular} fontSize={13} color={palette.ink400}>
            {`Earn one for every ${perfectDaysPerGem} clean boards. When you miss a whole day, spend a gem from the Today tab the next day to keep your streaks.`}
          </NativeText>
        </View>
      </Card>

      <SectionLabel>DayBlock</SectionLabel>
      <Card>
        <RowButton label="DayBlock Pro" onPress={() => navigation.push('Pro')} />
        <Separator />
        <RowButton
          label={confirm === 'erase' ? 'Tap again to erase everything' : 'Erase all data'}
          tone="danger"
          onPress={() => confirmThen('erase', eraseEverything)}
        />
      </Card>
      <NativeText
        font={fonts.regular}
        fontSize={12}
        color={palette.ink400}
        textAlign="center"
        layout={{ marginTop: 20 }}
      >
        Set in Allo by Josh Puckett (SIL Open Font License).
      </NativeText>
    </TabPage>
  )
}
