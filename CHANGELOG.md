# Changelog

## Unreleased

### Added

- DayBlock: the habit board (Today), Stats, Trophies and Profile tabs behind a custom tab bar, an add/edit habit screen and a done-today list, saved with `nitro-mmkv`. App renamed to DayBlock (`xyz.otterspark.dayblock`), dark only, set in Allo.

- Google Analytics (GA4) through [`nanalytics`](https://www.npmjs.com/package/nanalytics) 0.1.0: a `screen_view` on every screen change, Firebase's automatic screen reporting turned off, and no Android advertising ID. Analytics calls are no-ops until `GoogleService-Info.plist` (`ios/NitroUI/`) and `google-services.json` (`android/app/`) are added; see README → Analytics.

### Changed

- NitroUI 0.4.0 → 0.6.1. The bundler patch now only inlines `NITRO_PUBLIC_*` variables and copies the bundler's own Release source map to `.nitro/sourcemaps/<platform>/` for `bugsnag:upload`. `Linking` no longer exists in `nitro-ui-core`.

- Screen tracking moved from `src/errorReporting.ts` to `src/screenTracking.ts`, which also logs analytics; `errorReporting.ts` exports `recordScreenChange` for the breadcrumb and context.
