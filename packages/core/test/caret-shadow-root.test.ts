// @vitest-environment jsdom
import { expect, test } from "vitest"
import { textFieldAdapter } from "../src/foundation/text/caret"

test("a field inside a shadow root still reads as focused", () => {
  const host = document.body.appendChild(document.createElement("div"))
  const root = host.attachShadow({ mode: "open" })
  const field = root.appendChild(document.createElement("textarea"))
  field.value = "hi @"
  field.focus()
  field.setSelectionRange(4, 4)
  const adapter = textFieldAdapter(field)
  // The document sees the host; only the shadow root sees the field.
  expect(document.activeElement).toBe(host)
  expect(root.activeElement).toBe(field)
  // Before the fix both of these are null: focused() reads
  // field.ownerDocument.activeElement, which is the host.
  expect(adapter.selection()).toEqual({ start: 4, end: 4 })
  expect(adapter.textBefore(4)).toEqual({ text: "hi @", offset: 0 })
  host.remove()
})
