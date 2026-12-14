# Changelog

## Unreleased

### Added

- `create-nitro-template` generator (`create/`): `bun create nitro-template` runs an interactive wizard (template, name, directory, bundle ID, display name, Apple team, install, git, GitHub repository) and creates the app; every question is also an option, `-y` takes the defaults. Templates are listed in `create/templates.ts`, any git repository can be used, and `create-template.json` describes how a template is created. See README → Create an app.
- Google Analytics (GA4) through [`nanalytics`](https://www.npmjs.com/package/nanalytics) 0.1.0: a `screen_view` on every screen change, Firebase's automatic screen reporting turned off, and no Android advertising ID. Analytics calls are no-ops until `GoogleService-Info.plist` (`ios/NitroUI/`) and `google-services.json` (`android/app/`) are added; see README → Analytics.

### Changed

- NitroUI packages upgraded to 0.6.1 and `@bugsnag/cli` to 3.10.9. `Linking` moved out of `nitro-ui-core` into the new `nitro-links` package, now an app dependency (rebuild the native app). The bundler patch (Release source maps in `.nitro/sourcemaps/`) is ported to `nitro-ui-bundler` 0.6.1.
- API keys are hardcoded in `src/config.ts` instead of `.env`: the bundler no longer inlines `NITRO_PUBLIC_*` variables, and `.env.example` and `src/env.d.ts` are gone. Move any keys from your `.env` into `src/config.ts`.
- Screen tracking moved from `src/errorReporting.ts` to `src/screenTracking.ts`, which also logs analytics; `errorReporting.ts` exports `recordScreenChange` for the breadcrumb and context.
