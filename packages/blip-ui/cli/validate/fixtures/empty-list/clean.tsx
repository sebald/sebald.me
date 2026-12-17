import { Content, Empty, Ledger, LedgerRow, Title, Window } from '@sebald/blip-ui';

const Camp = () => null;

export const Found = ({ items }: { items: string[] }) => (
  <Window>
    <Title>Found</Title>
    <Content>
      {items.length === 0 ? (
        <Empty why="Nothing found." />
      ) : (
        <Ledger>
          {items.map(item => (
            <LedgerRow key={item} label={item}>×1</LedgerRow>
          ))}
        </Ledger>
      )}
    </Content>
  </Window>
);

// Another screen of the game's own when there is nothing
export const Spoils = ({ items }: { items: string[] }) =>
  items.length === 0 ? <Camp /> : <Found items={items} />;
