---
'@sebald/blip-ui': patch
---

The pattern Filtered list (`blip docs filtered-list`): a list in columns, a filter and a search in a stacked window. In a `Picker` with `columns`, the columns' names stay at the top while the list scrolls, and `position` counts only the rows with values (`– of 10` on a filter, a Search or Back), as a screen reader's `aria-posinset` now does. An item's note hides while a `PickerWindow` is open. A `Picker` with `position` keeps its size as it is narrowed: it fills its window, which takes the stage's height in a `Screen`, its rail keeps its room when the list fits, and the groups after its rows are pinned to its bottom
