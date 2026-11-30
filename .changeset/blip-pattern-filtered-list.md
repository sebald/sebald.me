---
'@sebald/blip-ui': patch
---

The pattern Filtered list (`blip docs filtered-list`): a list in columns, a filter and a search in a stacked window. In a `Picker` with `columns`, the columns' names stay at the top while the list scrolls, and `position` counts only the rows with values (`– of 10` on a filter, a Search or Back), as a screen reader's `aria-posinset` now does. An item's note hides while a `PickerWindow` is open
