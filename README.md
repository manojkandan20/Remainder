# Before

A phone app that catches things before they expire, renew or go overdue. Type one line ("Netflix 649 monthly on 12"), get at most one daily reminder, plus an alert for items with a time ("Dentist tomorrow 4:30pm").

Built with Expo SDK 58 and React Native, for Android and iOS. Data stays on the phone.

## Commands

```
npm test             logic tests
npm run typecheck
npm run lint
npx expo run:android development build on a phone or emulator
```

Release APK for your own phone (Windows):

```
npx expo prebuild --platform android
cd android
gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a
```

That APK is signed with the debug key. It is fine for testing, but Play will not accept it. For the store, use `npx eas-cli@latest build -p android`, which creates and keeps the signing key in your Expo account.

## Where things are

- `src/lib/parse.ts` turns a typed line into an item. Add words and shelf lives here.
- `src/i18n/` has one file of screen text per language (en, es, pt, fr, de, hi, id). `words.ts` holds the words each language uses when typing dates and categories
- `src/lib/model.ts` holds item types, what each button does, money totals, and `FREE_LIMIT`
- `src/lib/digest.ts` plans the daily reminder and timed alerts (60 at most on iOS, which allows 64)
- `src/lib/clock.ts` reads times of day; `notify.ts` schedules everything and handles the buttons on notifications
- `src/lib/ideas.ts` has the ready-made everyday reminders, with their names in `src/i18n/ideas.ts`
- `src/lib/lock.ts` and `src/ui/LockGate.tsx` lock the app with the phone's own fingerprint, face or PIN
- `src/lib/cancel.ts` lists the known cancel pages
- `src/lib/plus.tsx` handles purchases
- `store/` has the Play listing text and privacy policy

## Languages

The app follows the phone's language, or the one picked in Settings. To add a language, copy `src/i18n/en.ts`, translate it, register it in `src/i18n/index.ts`, and add its typing words to `src/i18n/words.ts`. `npm test` reports missing text.

The current translations have not been checked by native speakers. Have that done before publishing in those languages. The store listing is in English only.

## Turning on payments

1. In Play Console, upload a build to a testing track. Products cannot be created or bought before that.
2. Create a subscription `before_plus_yearly` with one yearly base plan.
3. Create a one-time product `before_plus_lifetime`.
4. Add yourself as a licence tester, install from the testing track, and buy both. Check that Plus turns on, survives a reinstall through "Restore purchase", and that cancelling the yearly plan turns it off when it ends.

Prices are set in Play Console and shown in the app automatically.

Purchases are checked on the phone only. A determined person could bypass that on a modified phone. If this ever matters, add server checks.
