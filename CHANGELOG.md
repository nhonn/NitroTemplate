# Changelog

## Unreleased

### Added

- Google Analytics (GA4) through [`nanalytics`](https://www.npmjs.com/package/nanalytics) 0.1.0: a `screen_view` on every screen change, Firebase's automatic screen reporting turned off, and no Android advertising ID. Analytics calls are no-ops until `GoogleService-Info.plist` (`ios/NitroUI/`) and `google-services.json` (`android/app/`) are added; see README → Analytics.

### Changed

- NitroUI packages upgraded to 0.6.1 and `@bugsnag/cli` to 3.10.9. `Linking` moved out of `nitro-ui-core` into the new `nitro-links` package, now an app dependency (rebuild the native app). The bundler patch (`NITRO_PUBLIC_*` env inlining and Release source maps in `.nitro/sourcemaps/`) is ported to `nitro-ui-bundler` 0.6.1.
- Screen tracking moved from `src/errorReporting.ts` to `src/screenTracking.ts`, which also logs analytics; `errorReporting.ts` exports `recordScreenChange` for the breadcrumb and context.
