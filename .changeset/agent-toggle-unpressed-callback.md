---
"@ui-sdk/core": patch
---

In a single-select toggle group, an agent's `toggle` now runs the pressed toggle's own `onPressedChange` before unpressing it, so that toggle can cancel the change.
