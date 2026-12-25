import { FULL_WEEK } from '../full-week';
import { Loading } from '../loading';

/** Goes straight into the `Stage`: a week of meetings, one of them too many, while the game's code is on its way */
export function FullWeek() {
  return <Loading picture={FULL_WEEK} />;
}
