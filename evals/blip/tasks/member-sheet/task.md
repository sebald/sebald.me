# Look at one member

The party screen shows a few numbers for each member and that's all. Choosing
one should show everything about them. Change the party screen
(`src/screens/party.tsx`); don't add a new one.

- For the member chosen: role, level, HP, MP, the experience they have and what
  the next level needs (`xp`, `xpNext`), and any status (`statuses`; `STATUSES`
  in `src/game/data.ts` has what each is called).
- From there the player gets back to the list.
- Works with the keyboard and on a touch screen.

It opens with `?screen=party`, as it does now; `?screen=party&state=fight` has
someone poisoned.
