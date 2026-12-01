// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Checkbox, CheckboxGroup } from "../src/checkbox"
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

test("an agent's setValue keeps a disabled checkbox in a group checked", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <CheckboxGroup aria-label="Channels" defaultValue={["email"]}>
        <Checkbox value="email" aria-label="Email" disabled />
        <Checkbox value="push" aria-label="Push" />
      </CheckboxGroup>
    )
  )
  let ok: boolean | undefined
  await React.act(async () => {
    ok = (
      await createAgent().act({
        steps: [{ ref: "Channels", action: "setValue", args: [["push"]] }],
      })
    ).ok
  })
  const checked = [...document.querySelectorAll('[aria-checked="true"]')].map(
    (box) => box.getAttribute("aria-label")
  )
  expect({ ok, checked }).toEqual({ ok: false, checked: ["Email"] })
})

test("an agent's setValue([]) keeps a toggle pressed in a group that can't be emptied", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <ToggleGroup
        aria-label="Align"
        defaultValue={["left"]}
        deselectable={false}
      >
        <Toggle value="left">Left</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>
    )
  )
  let ok: boolean | undefined
  await React.act(async () => {
    ok = (
      await createAgent().act({
        steps: [{ ref: "Align", action: "setValue", args: [[]] }],
      })
    ).ok
  })
  const on = [...document.querySelectorAll('[aria-pressed="true"]')].map(
    (button) => button.textContent
  )
  expect({ ok, pressed: on }).toEqual({ ok: false, pressed: ["Left"] })
})

async function clearSecret(allow?: () => boolean) {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <div data-agent-secret="">
        <CheckboxGroup aria-label="Channels" defaultValue={["email"]}>
          <Checkbox value="email" aria-label="Email" disabled />
          <Checkbox value="push" aria-label="Push" />
        </CheckboxGroup>
      </div>
    )
  )
  let result: { ok: boolean; error?: { message: string } } | undefined
  await React.act(async () => {
    result = await createAgent({ allow }).act({
      steps: [{ ref: "Channels", action: "setValue", args: [[]] }],
    })
  })
  return { ok: result!.ok, message: result!.error?.message ?? "" }
}

test("an agent's setValue([]) on a secret group never names the disabled choice it keeps", async () => {
  const { ok, message } = await clearSecret()
  expect(ok).toBe(false)
  expect(message).not.toMatch(/email/i)
})

test("an agent's setValue([]) on a secret group hears no disabled choice when allow refuses", async () => {
  const { ok, message } = await clearSecret(() => false)
  expect(ok).toBe(false)
  expect(message).not.toMatch(/email|disabled/i)
})
