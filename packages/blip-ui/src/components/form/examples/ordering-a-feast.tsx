import { useState } from 'react';

import { Button } from '../../button/button';
import {
  Notification,
  NotificationProvider,
  useNotify,
} from '../../notification/notification';
import { Actions, Content, Title } from '../../parts/parts';
import { Readout } from '../../readout/readout';
import { Stepper } from '../../stepper/stepper';
import { Legend, Window } from '../../window/window';
import { Form, FormError } from '../form';

const GUESTS = ['4', '8', '12'];
const COURSES = ['1', '2', '3'];
const GOLD = 20;

const FeastForm = () => {
  const notify = useNotify();
  const [guests, setGuests] = useState('8');
  const [courses, setCourses] = useState('3');
  const [gold, setGold] = useState(GOLD);
  const [refused, setRefused] = useState(false);
  const cost = Number(guests) * Number(courses);

  const order = () => {
    setRefused(cost > gold);
    if (cost > gold) return;
    setGold(gold - cost);
    notify(`Feast ordered for ${cost}g. ${gold - cost}g left.`);
  };

  return (
    <Window>
      <Title>Feast</Title>
      <Content>
        <Form onSubmit={order}>
          <Stepper values={GUESTS} value={guests} onValueChange={setGuests}>
            Guests
          </Stepper>
          <Stepper values={COURSES} value={courses} onValueChange={setCourses}>
            Courses
          </Stepper>
          <Readout value={cost}>Cost</Readout>
          <Readout value={gold} silent>
            Gold
          </Readout>
          {refused && cost > gold && (
            <FormError>Not enough gold. Invite fewer guests.</FormError>
          )}
          <Actions>
            <Button type="submit">Order</Button>
          </Actions>
        </Form>
      </Content>
      <Legend
        keys={[
          ['↑↓', 'row'],
          ['←→', 'change'],
        ]}
        touch="Tap a row to change it"
      />
    </Window>
  );
};

/**
 * Ordering a feast that costs more than the player has: no one field is
 * wrong, so a press on Order says why in a `FormError` above the button.
 * It goes once the order is within reach; an order that worked is told by
 * a `Notification`
 */
export function OrderingAFeast() {
  return (
    <NotificationProvider>
      <FeastForm />
      <Notification />
    </NotificationProvider>
  );
}
