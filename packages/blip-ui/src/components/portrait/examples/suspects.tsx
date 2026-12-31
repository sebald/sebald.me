import { Nameplate, NameplateInfo } from '../../nameplate/nameplate';
import { Content } from '../../parts/parts';
import { Window } from '../../window/window';
import {
  NamedPortrait,
  Portrait,
  PortraitFallback,
  PortraitList,
} from '../portrait';

const SUSPECTS = [
  { name: 'Jo', job: 'PM' },
  { name: 'Nadia', job: 'Designer' },
  { name: 'Walter', job: 'Boss' },
  { name: 'Leni', job: 'Office dog' },
];

/**
 * Who a case is about, to look at and not to press. The plates are hidden from
 * a screen reader, so each name and job is there once more in words. The large one is
 * named in the question beside it
 */
export function Suspects() {
  return (
    <Window>
      <Content className="grid gap-section">
        <div className="flex items-center gap-section">
          <NamedPortrait>
            <Portrait size="large">
              <PortraitFallback>YO</PortraitFallback>
            </Portrait>
            <Nameplate variant="special">Yoghurt</Nameplate>
          </NamedPortrait>
          <span>Who took the yoghurt?</span>
        </div>
        <PortraitList aria-label="Suspects">
          {SUSPECTS.map(({ name, job }) => (
            <li key={name}>
              <NamedPortrait>
                <Portrait className="tall:size-[calc(var(--px)*40)]">
                  <PortraitFallback>{name.slice(0, 2)}</PortraitFallback>
                </Portrait>
                <Nameplate>
                  {name}
                  <NameplateInfo>{job}</NameplateInfo>
                </Nameplate>
                <span className="sr-only">
                  {name}, {job}
                </span>
              </NamedPortrait>
            </li>
          ))}
        </PortraitList>
      </Content>
    </Window>
  );
}
