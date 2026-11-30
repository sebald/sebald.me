---
'@sebald/blip-ui': patch
---

The pattern Filtered list (`blip docs filtered-list`): a list in columns under tabs for its kinds, a Search over the columns' names whose name is typed in a stacked window, Back under the rows. In a `Picker` with `columns`, the columns' names stay at the top while the list scrolls, `position` counts only the rows with values (`– of 10` on a Search or Back), as a screen reader's `aria-posinset` now does, and the cursor starts on the first of them. A `Picker` with `position` keeps its size as it is narrowed: it fills its window, which takes the stage's height in a `Screen` (tabs too), and its rail keeps its room when the list fits. `PickerGroup` takes `pinned` (`top` or `bottom`) to keep a group in sight while the rows scroll. New: `PickerItemField`, a field's look in a row for what the row's window takes. An item's note hides while a `PickerWindow` is open
