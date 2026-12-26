import { Heading, Tag, Text } from '@sebald/blip-ui';

export const Letter = () => (
  <>
    <Heading level={3}>Old Bess</Heading>
    <Tag>New</Tag>
    <Text className="font-(family-name:--bui-font) not-italic">Come home.</Text>
    <p style={{ fontWeight: 'inherit', fontStyle: 'normal' }}>Soon</p>
    <h2 className="font-normal">Who took it?</h2>
    <p style={{ fontWeight: 400 }}>Later</p>
    <i className="icon-letter" />
  </>
);
