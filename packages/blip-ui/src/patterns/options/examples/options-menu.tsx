import { useEffect, useRef, useState } from 'react';

import { Button } from '../../../components/button/button';
import { FormPage, FormPages } from '../../../components/form-pages/form-pages';
import { Form } from '../../../components/form/form';
import { Actions, Content, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { Stepper } from '../../../components/stepper/stepper';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';
import { usePixels } from '../../../providers/pixels';
import { focusPart } from '../../../utils/stops';

/** A volume, low to high: a range, which stops at its ends */
const VOLUME = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
const SWITCH = ['Off', 'On'];

interface Setting {
  name: string;
  label: string;
  values: readonly string[];
  /** What a new player has, which Defaults puts back */
  initial: string;
  range?: boolean;
  description?: string;
}

/**
 * A game's options by kind, three to a kind: what fits the smallest wide
 * stage (2.25x) in a window with its buttons. A fourth goes in a kind
 */
const KINDS: { name: string; settings: Setting[] }[] = [
  {
    name: 'Sound',
    settings: [
      {
        name: 'music',
        label: 'Music',
        values: VOLUME,
        initial: '7',
        range: true,
      },
      {
        name: 'effects',
        label: 'Effects',
        values: VOLUME,
        initial: '7',
        range: true,
      },
      {
        name: 'away',
        label: 'Away',
        values: ['Play', 'Mute'],
        initial: 'Mute',
        description: 'When the game is not in front.',
      },
    ],
  },
  {
    name: 'Display',
    settings: [
      {
        name: 'speed',
        label: 'Text',
        values: ['Slow', 'Normal', 'Fast'],
        initial: 'Normal',
      },
      { name: 'shake', label: 'Shake', values: SWITCH, initial: 'On' },
      {
        name: 'flashes',
        label: 'Flashes',
        values: ['Full', 'Fewer'],
        initial: 'Full',
        description: 'Fewer for eyes that flashes hurt.',
      },
    ],
  },
  {
    name: 'Game',
    settings: [
      {
        name: 'mode',
        label: 'Mode',
        values: ['Easy', 'Normal', 'Hard'],
        initial: 'Normal',
      },
      { name: 'hints', label: 'Hints', values: SWITCH, initial: 'On' },
      { name: 'autosave', label: 'Autosave', values: SWITCH, initial: 'On' },
    ],
  },
];

/** Each setting's value as a new player has it */
const initial = (settings: Setting[]) =>
  Object.fromEntries(settings.map(setting => [setting.name, setting.initial]));

/** A kind's settings, by its name */
const settingsOf = (kind: string) =>
  KINDS.find(each => each.name === kind)?.settings ?? [];

const noop = () => {};

export interface OptionsMenuProps {
  /** Where Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * The options as a menu of kinds and a window of settings beside it, as
 * an RPG's config: the menu picks the kind (Sound, Display, Game), Enter
 * takes the keys into its settings, Esc back to the menu, and Esc there
 * leaves. Side by side on the wide stage; upright one at a time, the
 * menu, then the settings in its place. The menu's title names the
 * screen. The settings window keeps its size as the kind changes
 * (`FormPages`). Each change counts at once. Put it on a `Stage`
 */
export function OptionsMenu({ onLeave = noop }: OptionsMenuProps) {
  const [kind, setKind] = useState(KINDS[0]!.name);
  // Whether the settings have the focus, kept as it moves (Enter, Esc, a
  // tap, Tab), so Esc always does what is in sight
  const [editing, setEditing] = useState(false);
  // A move of the focus asked for: each one its own, so Enter on the kind
  // already open moves it again. None at first: opening takes no focus
  const [move, setMove] = useState<{ to: 'menu' | 'settings' } | null>(null);
  const go = (to: 'menu' | 'settings') => {
    setEditing(to === 'settings');
    setMove({ to });
  };
  const [options, setOptions] = useState(() =>
    initial(KINDS.flatMap(each => each.settings)),
  );
  const set = (name: string, value: string) =>
    setOptions(all => ({ ...all, [name]: value }));
  // Defaults: the open kind's settings as a new player has them
  const reset = () =>
    setOptions(all => ({ ...all, ...initial(settingsOf(kind)) }));
  // Upright there is room for one window: the menu, then the settings
  // of the kind picked in its place, as a phone's settings go
  const { tall } = usePixels();
  const menu = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  // The focus where it was asked to go, once that window is there
  useEffect(() => {
    if (move) focusPart(move.to === 'menu' ? menu.current : form.current);
  }, [move]);
  // Moved by a tap or Tab instead: the window it is in has the keys
  useEffect(() => {
    const follow = (event: FocusEvent) => {
      const target = event.target as Node;
      if (menu.current?.contains(target)) setEditing(false);
      else if (form.current?.contains(target)) setEditing(true);
    };
    document.addEventListener('focusin', follow);
    return () => document.removeEventListener('focusin', follow);
  }, []);
  useKeys({ Escape: () => (editing ? go('menu') : onLeave()) });

  return (
    // No screen title: the menu's names the screen, and upright the two
    // windows need the room
    <Screen variant="split">
      {(!tall || !editing) && (
        <Window>
          <Title>Options</Title>
          <Actions>
            {/* The kind open beside it keeps a hollow cursor while its
                settings have the keys */}
            <Picker
              ref={menu}
              initial={kind}
              opened={editing ? kind : undefined}
            >
              {KINDS.map(each => (
                <PickerItem
                  key={each.name}
                  id={each.name}
                  onSelect={() => {
                    setKind(each.name);
                    go('settings');
                  }}
                >
                  {each.name}
                </PickerItem>
              ))}
              <PickerGroup>
                <PickerItem id="back" variant="back" onSelect={onLeave}>
                  Back
                </PickerItem>
              </PickerGroup>
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'open'],
              ['Esc', 'back'],
            ]}
            touch="Tap a kind"
          />
        </Window>
      )}
      {(!tall || editing) && (
        <Window>
          {/* Upright alone on the screen: it names the screen too */}
          <Title>{tall ? `Options: ${kind}` : kind}</Title>
          <Content>
            <Form ref={form}>
              <FormPages value={kind}>
                {KINDS.map(each => (
                  <FormPage key={each.name} value={each.name}>
                    {each.settings.map(setting => (
                      <Stepper
                        key={setting.name}
                        name={setting.name}
                        values={setting.values}
                        range={setting.range}
                        value={options[setting.name]}
                        onValueChange={value => set(setting.name, value)}
                        description={setting.description}
                      >
                        {setting.label}
                      </Stepper>
                    ))}
                  </FormPage>
                ))}
              </FormPages>
              <Actions>
                {/* Upright the menu is not in sight: back to it, for a
                    finger, as Esc does */}
                {tall && <Button onClick={() => go('menu')}>Back</Button>}
                <Button variant="secondary" onClick={reset}>
                  Defaults
                </Button>
              </Actions>
            </Form>
          </Content>
          <Legend
            keys={[
              ['↑↓', 'row'],
              ['←→', 'change'],
              ['Esc', 'kinds'],
            ]}
            touch="Tap a row"
          />
        </Window>
      )}
    </Screen>
  );
}
