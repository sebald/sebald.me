import { Content, Ledger, LedgerRow, Text, Title, Window } from '@sebald/blip-ui';

export const Found = ({ items }: { items: string[] }) => (
  <Window>
    <Title>Found</Title>
    <Content>
      {items.length === 0 ? (
        <Text>No items.</Text>
      ) : (
        <Ledger>
          {items.map(item => (
            <LedgerRow key={item} label={item}>×1</LedgerRow>
          ))}
        </Ledger>
      )}
      {!items.length && <LedgerRow label="Items">None</LedgerRow>}
      {items.length > 0 ? <Text>{items.join(', ')}</Text> : <p>Nothing.</p>}
    </Content>
  </Window>
);

// expect: C-EMPTY-1 @ 8
// expect: C-EMPTY-1 @ 16
// expect: C-EMPTY-1 @ 17
