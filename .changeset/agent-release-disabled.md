---
"@ui-sdk/core": patch
---

Refuse an agent's `setValue` that releases a disabled toggle or checkbox, or empties a toggle group with `deselectable={false}`, which a person can't do.
