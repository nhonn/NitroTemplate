# NitroTemplate

Starter for new [NitroUI](https://nitro-ui.com) apps: iOS and Android projects, a tab navigator, Liquid Glass, and agent skills (`.agents/skills`).

## Create an app

The `create-nitro-template` generator (`create/`) is an interactive wizard, like `react-native init` or `create-vite`:

```sh
bun create nitro-template
```

It asks for the template, app name, directory, bundle ID, display name and Apple team, whether to install dependencies, initialize git and create a GitHub repository, shows a summary, and then clones, renames, installs and makes the first commit. Ctrl+C at any question removes what was downloaded.

Every question can be answered up front, and `-y` takes the defaults for the rest (also used when there is no terminal, e.g. in CI):

```sh
bun create nitro-template MyApp -y --id com.acme.myapp --display-name "My App" --team ABCDE12345 --github acme/my-app
```

Options: `-t, --template <id | owner/repo[#ref] | git url | path>`, `--branch`, `--directory`, `--id`, `--display-name`, `--team`, `--github [owner/]repo`, `--public`, `--skip-install`, `--skip-git`, `-y`, `--list`. See `--help`.

`bun create nitro-template` needs the package published to npm (`cd create && npm publish`). Until then, run it from a clone of this repository: `cd create && bun install && bun index.ts`.

### Templates

The wizard offers the templates in `create/templates.ts`, plus "Other…" for any git URL, GitHub `owner/repo` or local path. To offer another template, add an entry there.

A template repository describes how it is created in `create-template.json` at its root (this repository's is the example). All fields are optional:

| Field     | Purpose                                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| `name`    | Template name, used in the first commit message                                                             |
| `fields`  | Extra questions: `id` (bundle ID), `displayName`, `team` (Apple team)                                       |
| `remove`  | Paths deleted from the new app; `create-template.json` itself always is                                     |
| `write`   | Files written with new content                                                                              |
| `replace` | `{ file, pattern, replacement }` regex replacements                                                         |
| `rename`  | Command that renames the app; an argument whose placeholder is empty is dropped with the `--flag` before it |
| `install` | Install command; defaults to the package manager of the lockfile                                            |
| `next`    | Next-step commands shown at the end                                                                         |
| `notes`   | Closing hint                                                                                                |

Placeholders: `{name}`, `{kebabName}`, `{id}`, `{displayName}`, `{team}`. A repository without the file is copied as is, its `package.json` name is set, and its dependencies are installed.

Manually instead:

```sh
# GitHub template (mark this repo as a template in Settings first)
gh repo create my-app --private --template <owner>/NitroTemplate --clone
# or without GitHub
git clone --depth 1 <url> my-app && rm -rf my-app/.git && git -C my-app init

cd my-app
rm -rf create
bun run rename --name MyApp --id com.acme.myapp --display-name "My App" --team ABCDE12345
bun install
```

`rename` updates:

| Flag                                    | Files                                                                                                          |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `--name` (`[A-Za-z][A-Za-z0-9]*`)       | `app.json`, `package.json` / `bun.lock` (kebab-case), `android/settings.gradle.kts`                            |
| `--id` (lowercase reverse-DNS)          | iOS `PRODUCT_BUNDLE_IDENTIFIER`, Android `namespace`, `applicationId`, `MainActivity.kt` package and directory |
| `--display-name` (defaults to `--name`) | `ios/NitroUI/Info.plist`, `android/.../strings.xml`                                                            |
| `--team` (optional)                     | iOS `DEVELOPMENT_TEAM`                                                                                         |

It reads the current values from those files, so it can be run again later. The Xcode project and scheme stay `NitroUI`, the CLI default.

## Develop

Requires [Bun](https://bun.com) 1.4.4 or newer as the package manager and runtime.

```sh
bun run start     # dev server
bun run ios       # build and run on iOS
bun run android   # build and run on Android
bun check         # type check
bun fmt           # format (config in bunfig.toml); bun fmt --check in CI
bun run clean     # delete git-ignored files (node_modules, .nitro, builds); --dry-run, --all also drops local config
```

`bun install` points `core.hooksPath` at `.githooks/`. The `pre-commit` hook runs `bun fmt --staged` (formats and re-stages staged files) and `bun check`; a type error blocks the commit. Bypass once with `git commit --no-verify`.

After upgrading `nitro-ui-*` packages, run `bun run nitro-ui upgrade --json` and apply any pending native migrations.

Before shipping Android, replace the debug keystore used for `release` in `android/app/build.gradle.kts`.

## In-app purchases

[RevenueCat](https://www.revenuecat.com) is wired in through the local module `Modules/Purchases` (`import { Purchases } from 'app-purchases'`), backed by `purchases-ios` 5.109.0 with RevenueCatUI (SwiftPM, `Modules/Purchases/Package.swift`) and `purchases-android` / `purchases-ui` 11.9.0 (`Modules/Purchases/android/build.gradle`).

1. Create a RevenueCat project with an App Store and a Play Store app, products, an entitlement and a current offering.
2. Put the public SDK keys (`appl_…`, `goog_…`) in `revenueCatApiKeys` (`src/config.ts`). Set the entitlement identifier in `proEntitlement` (`src/purchases.ts`). Purchases stay disabled while a key is missing.
3. iOS: add the In-App Purchase capability to the `NitroUI` target. Android: the billing permission comes from the SDK; test with a build uploaded to a Play Console testing track.

```ts
const { current } = await Purchases.getOfferings()
const customerInfo = await Purchases.purchasePackage(current!.packages[0]) // undefined when cancelled
const isPro = customerInfo != null && hasActiveEntitlement(customerInfo, 'pro')
const remove = Purchases.addCustomerInfoListener((info) => {})

// RevenueCat paywalls (RevenueCatUI), designed in the RevenueCat dashboard
const result = await Purchases.presentPaywall() // 'purchased' | 'restored' | 'cancelled' | 'error'
await Purchases.presentPaywall({ offeringIdentifier: 'sale', displayCloseButton: false })
await Purchases.presentPaywallIfNeeded('pro') // 'notPresented' when the entitlement is already active
await Purchases.presentCustomerCenter() // manage, restore, refund and cancel (iOS 15+)
```

`src/ProScreen.tsx` shows the current offering, purchase, restore, the paywall and the Customer Center. Also available: `getCustomerInfo`, `restorePurchases`, `logIn`, `logOut`, `getAppUserId`, `setLogLevel`.

## Error reporting

[Bugsnag](https://www.bugsnag.com) is wired in through the local module `Modules/ErrorReporting` (`import { ErrorReporting } from 'app-errorreporting'`), backed by `bugsnag-cocoa` (SwiftPM) and `bugsnag-android` (`Modules/ErrorReporting/android/build.gradle`). Set `bugsnagApiKey` in `src/config.ts`; reporting stays disabled while it is empty.

- Reported automatically: native crashes, app hangs and OOMs; JavaScript errors thrown in event handlers, timers, animation frames, microtasks and native callbacks; unhandled promise rejections; render errors (`src/ErrorBoundary.tsx`, around the whole app).
- Breadcrumbs: screen changes (also set as the event context, see `recordScreenChange` in `src/errorReporting.ts`) and `console.warn`/`console.error`.
- Manual: `ErrorReporting.notify(error, { severity, context, metadata })`, `leaveBreadcrumb`, `setUser`, `setContext`.

Uncaught errors in event handlers and native callbacks reach JavaScript through a listener added to nitro-core's `GlobalErrorHandler`, and every Release build writes the JavaScript source map to `.nitro/sourcemaps/<platform>/`. Both come from local patches (`patches/`); re-check them when upgrading NitroUI.

After building the Release app you ship, upload its symbols so stack traces show original code:

```sh
bun run bugsnag:upload ios [--archive App.xcarchive | --dsym App.app.dSYM]   # JS source map + dSYMs
bun run bugsnag:upload android                                                 # JS source map + NDK symbols
```

The script reads the version from the native projects and the API key from `BUGSNAG_API_KEY` or `bugsnagApiKey` in `src/config.ts`; add `--dry-run` to check it without uploading.

## Analytics

[Google Analytics (GA4)](https://firebase.google.com/docs/analytics) comes from [`nanalytics`](https://www.npmjs.com/package/nanalytics) (Firebase Analytics, linked by `nitro-ui prepare`). Analytics calls are no-ops until the Firebase config files are added:

1. Create a Firebase project with Google Analytics, and register the iOS and Android apps with the bundle ID and package name set by `rename`.
2. iOS: put `GoogleService-Info.plist` in `ios/NitroUI/` (the synchronized group adds it to the target). Android: put `google-services.json` in `android/app/`; the Google services Gradle plugin applies only when the file exists.
3. Rebuild the app.

- Screen views: `screen_view` with the route name on every screen change (`src/screenTracking.ts`). Firebase's automatic screen reporting is off in `Info.plist` and `AndroidManifest.xml`.
- Android drops the advertising ID (`AD_ID` permission removed), matching iOS, which links Firebase without IDFA support. App Tracking Transparency is not set up; see the package skill (`.agents/skills/nanalytics`) to add it.

```ts
import { logEvent, setUserId, setConsent } from 'nanalytics'

logEvent('sign_up', { method: 'apple' }) // recommended events have typed params
logEvent('plan_upgraded', { plan: 'pro' }) // custom event
setUserId('user-123') // never PII
setConsent({ analyticsStorage: false })
```

Debug: add `-FIRDebugEnabled` to the Xcode scheme's Run arguments, or `adb shell setprop debug.firebase.analytics.app <package>`, then watch Firebase console → DebugView.
