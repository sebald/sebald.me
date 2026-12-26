import { FULL_WEEK } from '../full-week';
import { Loading } from '../loading';

const LINES = [
  'Loading. This could be an email.',
  'Loading. Can everyone see this?',
  'Finding a free slot to load',
];

/** Lines under the picture that take turns, for a game that wants to be funny while it loads */
export function Lines() {
  return <Loading picture={FULL_WEEK} lines={LINES} />;
}
