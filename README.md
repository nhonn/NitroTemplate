# NitroTemplate

Starter for new [NitroUI](https://nitro-ui.com) apps: iOS and Android projects, a tab navigator, Liquid Glass, and agent skills (`.agents/skills`).

## Create an app

```sh
# GitHub template (mark this repo as a template in Settings first)
gh repo create my-app --private --template <owner>/NitroTemplate --clone
# or without GitHub
git clone --depth 1 <url> my-app && rm -rf my-app/.git && git -C my-app init

cd my-app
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
```

`bun install` points `core.hooksPath` at `.githooks/`. The `pre-commit` hook runs `bun fmt --staged` (formats and re-stages staged files) and `bun check`; a type error blocks the commit. Bypass once with `git commit --no-verify`.

After upgrading `nitro-ui-*` packages, run `bun run nitro-ui upgrade --json` and apply any pending native migrations.

Before shipping Android, replace the debug keystore used for `release` in `android/app/build.gradle.kts`.
