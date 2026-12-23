import { Form } from '../../../components/form/form';
import { Content, Title } from '../../../components/parts/parts';
import { Screen } from '../../../components/screen/screen';
import { Stepper } from '../../../components/stepper/stepper';
import { Legend, Window } from '../../../components/window/window';
import { useSound } from '../../../providers/sound';

const SWITCH = ['Off', 'On'];

/**
 * The sound switches of an options screen, inside the game's
 * `SoundProvider`: Sound and Music count at once and are kept under the
 * provider's key, apart from the save. Stepping them plays the kit's own
 * sounds once sound is on, and M turns everything off and back on.
 */
export function SoundSwitches() {
  const { settings, setSettings } = useSound();
  const value = (on: boolean) => (on ? 'On' : 'Off');
  return (
    <Screen>
      <Window>
        <Title>Options</Title>
        <Content>
          <Form>
            <Stepper
              name="sound"
              values={SWITCH}
              value={value(settings.sound)}
              onValueChange={next =>
                setSettings({ ...settings, sound: next === 'On' })
              }
            >
              Sound
            </Stepper>
            <Stepper
              name="music"
              values={SWITCH}
              value={value(settings.music)}
              onValueChange={next =>
                setSettings({ ...settings, music: next === 'On' })
              }
            >
              Music
            </Stepper>
          </Form>
        </Content>
        <Legend
          keys={[
            ['↑↓', 'row'],
            ['←→', 'switch'],
            ['M', 'all off or on'],
          ]}
          touch="Tap a row"
        />
      </Window>
    </Screen>
  );
}
