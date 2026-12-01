---
"@ui-sdk/solid": patch
---

A server-rendered Select, Combobox, Listbox, Menu, Dialog or Tooltip hydrates when its root's props come through a wrapper that spreads `omit(props)` beside a prop of its own. The root now takes the same path on the server and the client whatever props it's given.
