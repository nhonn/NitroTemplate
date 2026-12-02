---
name: nanalytics
description: Use when logging Google Analytics (GA4) events with nanalytics in a React Native, Expo or NitroUI app: logEvent, recommended vs custom events, event params and GA4 limits, default event params, user ID/properties, and asserting events in Jest.
---

# nanalytics: event tracking

`logEvent` and every setter are synchronous, fire-and-forget JSI calls; native work runs on a background serial queue, so call order is preserved. No init call and no `await`. Assumes the package is already installed and configured; without Firebase config files, calls are silent no-ops.

```ts
import { logEvent, setDefaultEventParameters, setUserId, setUserProperties } from 'nanalytics'

logEvent('login', { method: 'google' }) // recommended: params typed, required ones enforced
logEvent('purchase', { transaction_id: 'T1', currency: 'USD', value: 9.99, items: [{ item_id: 'sku_1', quantity: 1 }] })
logEvent('tutorial_complete') // no params
logEvent('plan_upgraded', { plan: 'pro', seats: 3 }) // custom event

setDefaultEventParameters({ app_variant: 'beta' }) // attached to every later event; null clears
setUserId('user-123') // null clears; never PII (emails, phone numbers, names)
setUserProperties({ plan: 'pro', locale: null }) // string values; null/undefined clear
```

| Function                                                            | Notes                          |
| ------------------------------------------------------------------- | ------------------------------ |
| `logEvent(name, params?)`                                           | Recommended or custom event.   |
| `setDefaultEventParameters(params \| null)`                         | Merged into every later event. |
| `setUserId(id \| null)`                                             |                                |
| `setUserProperty(name, value \| null)` / `setUserProperties(props)` | Values are strings.            |

Types: `EventName`, `EventParams`, `RecommendedEvents`, `Item`, `ParamValue`, `MonetaryValue`.

## Choosing the event

- Prefer a recommended event (keys of `RecommendedEvents`: `sign_up`, `login`, `search`, `select_content`, `share`, `add_to_cart`, `begin_checkout`, `purchase`, `refund`, …) over a custom one with the same meaning; GA4 reports depend on the exact names and params.
- Custom events: snake_case `object_action` (`plan_upgraded`, `photo_shared`); put variants in params, not in the name.
- Log at the point the action succeeds (after the API resolves), not on button press, unless the press itself is the event.

## Params

- Values: `string`, `number`, `boolean`. `items` is the only array: flat objects with scalar values. Dates as ISO `YYYY-MM-DD` strings.
- Recommended events need `currency` whenever `value` is set; the types enforce it.
- `null`/`undefined` are dropped silently. Nested objects, other arrays, functions, `NaN`, `Infinity` are dropped with a `__DEV__` warning `[nanalytics] dropped unsupported param ...`: fix the call site, never suppress it.
- Low cardinality: never put IDs, free text, or timestamps into event names; avoid them in params unless the param is meant to hold an ID (`transaction_id`, `item_id`).

## GA4 limits

Exceeding them drops or truncates data; `__DEV__` builds warn with `[nanalytics] ...`.

| Item               | Limit                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| Event name         | ≤ 40 chars, letters/digits/underscores, starts with a letter; no `firebase_`, `google_`, `ga_` prefix |
| Params per event   | ≤ 25                                                                                                  |
| Param name / value | ≤ 40 chars / string ≤ 100 chars                                                                       |
| User property      | name ≤ 24 chars, value ≤ 36 chars, ≤ 25 properties                                                    |

## Verifying

- Firebase console → Analytics → DebugView shows events within seconds in debug mode:
  - iOS: Xcode scheme → Run → Arguments → `-FIRDebugEnabled`.
  - Android: `adb shell setprop debug.firebase.analytics.app <android.package>`.
- Standard reports lag up to 24 h.

## Jest

```ts
// Assert logged events: wrap each mock function in jest.fn
jest.mock('nanalytics', () =>
  Object.fromEntries(Object.entries(require('nanalytics/mock')).map(([k, f]) => [k, jest.fn(f)])),
)

import { logEvent } from 'nanalytics'
expect(logEvent).toHaveBeenCalledWith('login', { method: 'google' })
```
