import { useEffect, useRef, useState } from 'react';

import { Button } from '../../../components/button/button';
import { Form } from '../../../components/form/form';
import { Actions, Content, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';
import { usePixels } from '../../../providers/pixels';
import { focusPart } from '../../../utils/stops';
import { KINDS, KindPages, useOptions } from './settings';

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
 * (`Pages`). Each change counts at once. Put it on a `Stage`
 */
export function OptionsMenu({ onLeave = noop }: OptionsMenuProps) {
  const [kind, setKind] = useState(KINDS[0]!.name);
  // Which window the player moved the keys to: none until they do, so
  // opening the screen takes no focus
  const [keys, setKeys] = useState<'menu' | 'settings' | null>(null);
  const editing = keys === 'settings';
  const { options, set, reset } = useOptions();
  // Upright there is room for one window: the menu, then the settings
  // of the kind picked in its place, as a phone's settings go
  const { tall } = usePixels();
  const menu = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  // The focus follows the keys once the window is there; again for
  // another kind tapped while its settings have them
  useEffect(() => {
    if (keys) focusPart(keys === 'menu' ? menu.current : form.current);
  }, [keys, kind]);
  useKeys({ Escape: () => (editing ? setKeys('menu') : onLeave()) });

  return (
    // No screen title: the menu's names the screen, and upright the two
    // windows need the room
    <Screen variant="split">
      {(!tall || !editing) && (
        <Window>
          <Title>Options</Title>
          {/* The kind open beside it keeps a hollow cursor while its
              settings have the keys */}
          <Picker ref={menu} initial={kind} opened={editing ? kind : undefined}>
            {KINDS.map(each => (
              <PickerItem
                key={each.name}
                id={each.name}
                onSelect={() => {
                  setKind(each.name);
                  setKeys('settings');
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
          <Title>{kind}</Title>
          <Content>
            <Form ref={form}>
              <KindPages kind={kind} options={options} onChange={set} />
              <Actions>
                {/* Upright the menu is not in sight: back to it, for a
                    finger, as Esc does */}
                {tall && <Button onClick={() => setKeys('menu')}>Back</Button>}
                <Button variant="secondary" onClick={() => reset(kind)}>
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
