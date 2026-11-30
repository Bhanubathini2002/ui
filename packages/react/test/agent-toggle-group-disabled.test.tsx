// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Toggle, ToggleGroup } from "../src/toggle"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

async function run(pressed: string[], action: string, value: unknown) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <ToggleGroup multiple aria-label="Formats" defaultValue={pressed}>
        <Toggle value="bold" disabled>
          Bold
        </Toggle>
        <Toggle value="italic">Italic</Toggle>
      </ToggleGroup>
    )
  )
  let ok: boolean | undefined
  await React.act(async () => {
    ok = (
      await createAgent().act({
        steps: [{ ref: "Formats", action, args: [value] }],
      })
    ).ok
  })
  const on = [...document.querySelectorAll('[aria-pressed="true"]')].map(
    (button) => button.textContent
  )
  return { ok, pressed: on }
}

test.each([
  ["setValue", []],
  ["setValue", ["italic"]],
])(
  "an agent's %s(%j) keeps a disabled toggle pressed",
  async (action, value) => {
    expect(await run(["bold"], action, value)).toEqual({
      ok: false,
      pressed: ["Bold"],
    })
  }
)

test("an agent's setValue still releases an enabled toggle beside a disabled one", async () => {
  expect(await run(["bold", "italic"], "setValue", ["bold"])).toEqual({
    ok: true,
    pressed: ["Bold"],
  })
})
