import { Text } from '@sebald/blip-ui';

export const Letter = ({ read }: { read: boolean }) => (
  <>
    <span className="font-bold">Old Bess</span>
    <Text className={read ? '' : 'font-[600]'}>Come home.</Text>
    <Text className="tall:italic">Soon</Text>
    <p style={{ fontWeight: 700 }}>Now</p>
    <p style={{ fontStyle: 'italic' }}>Later</p>
    <Text>
      <strong>Two</strong> days, <em>no more</em>
    </Text>
    <Text className="font-[weight:700]">Take care.</Text>
  </>
);

// expect: F-TEXT-3 @ 5
// expect: F-TEXT-3 @ 6
// expect: F-TEXT-3 @ 7
// expect: F-TEXT-3 @ 8
// expect: F-TEXT-3 @ 9
// expect: F-TEXT-3 @ 11
// expect: F-TEXT-3 @ 11
// expect: F-TEXT-3 @ 13
