# Lumina Gallery

A React Native (Expo + TypeScript) app built for the React Native Intern Assignment. It implements
user registration/login with local persistence, a searchable/filterable/paginated image gallery
sourced from the Picsum API, favorites, a full-screen image viewer with download-to-gallery, and an
editable profile — all wrapped in a premium "Midnight Gold" dark/light theme with animated
transitions throughout (Reanimated spring buttons, fade/zoom entrances, animated favorite hearts).

## ⚠️ About the APK

This deliverable is the **complete, ready-to-run source code**. An APK is not included in this
package because producing one requires an Android build toolchain (Android SDK, Gradle, a JDK, and
either a physical/virtual device or an EAS Build cloud account) that isn't available in the
environment this project was authored in.

To produce the APK yourself, either option below works and takes a few minutes:

**Option A — EAS Build (cloud, no local Android SDK needed):**
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```
This uploads the project and returns a downloadable `.apk` link when the build finishes.

**Option B — Local build (requires Android Studio / SDK installed):**
```bash
npx expo prebuild
cd android
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```

## Troubleshooting

- **"Project is incompatible with this version of Expo Go" / SDK mismatch:** The project targets
  **Expo SDK 54**. Make sure your Expo Go app (from the Play Store / App Store) is also on SDK 54 —
  Expo Go only supports one SDK version at a time and auto-updates from the store, so this is
  usually already true. If you deliberately need an older SDK, install a matching Expo Go build
  from `https://expo.dev/go`.
- **"Unable to find expo in this project" / legacy `expo-cli` warnings:** Uninstall the deprecated
  global CLI (`npm uninstall -g expo-cli`) and always run `npx expo start`, which uses the local
  CLI bundled inside the `expo` package.
- **Fresh install:** if anything looks inconsistent after pulling this project, delete
  `node_modules` and reinstall: `rm -rf node_modules && npm install --legacy-peer-deps`.

## Getting Started (development)

```bash
npm install
npx expo start
```
Scan the QR code with **Expo Go** on your device, or press `a` / `i` to launch an
Android/iOS emulator.

## Running Tests
```bash
npm test
```
Covers the form-validation utilities (email, mobile, register/login rules).

## Assumptions Made

- **"Local storage" = AsyncStorage.** There is no backend; registered users, session, favorites,
  and theme preference all live in AsyncStorage on-device. Passwords are stored as plain strings
  for assignment scope — a production app would hash them server-side.
- **Session persistence** stores only the logged-in user's email; on app relaunch the app looks the
  user up again from the users list so profile edits are always reflected.
- **Favorites are stored as an array of image IDs**, scoped per user email
  (`@lumina/favorites/<email>`), not full image objects — this keeps storage light. The Favorites
  screen resolves IDs to full image data on demand via `https://picsum.photos/id/{id}/info`.
- **Filter definition:** "Author A–M" / "Author N–Z" splits by the first letter of the author's
  name, applied together with search and pagination as required.
- **Pagination** uses Picsum's `page`/`limit` query params (20 per page) with `FlatList`
  `onEndReached`; pagination is disabled while an active search term is present (searching filters
  only the pages already loaded, which is the intended UX for a client-side search).
- **Download-to-gallery** uses `expo-file-system` + `expo-media-library` to save into a dedicated
  "Lumina Gallery" album; **Sharing** uses `expo-sharing` (bonus feature).
- **Avatar selection** (bonus) uses a small predefined set of generated avatar images the user can
  pick from and persist to their profile.
- City list for the Register dropdown is a representative fixed set of Indian cities; can be
  swapped for a full list or an API without changing the component API.

## Libraries Used

| Library | Purpose |
|---|---|
| `expo`, `expo-status-bar` | App runtime/tooling |
| `typescript` | Static typing throughout |
| `@react-navigation/native`, `native-stack`, `bottom-tabs` | Navigation (auth stack, tab + nested stacks) |
| `zustand` | Centralized state management (auth, favorites, theme) |
| `@react-native-async-storage/async-storage` | Local persistence |
| `react-native-reanimated` | Animations (spring buttons, fades, zoom, list entrance) |
| `react-native-gesture-handler` | Required by navigation + Reanimated |
| `expo-linear-gradient` | Gradient backgrounds/buttons for the premium theme |
| `expo-file-system`, `expo-media-library` | Downloading images to device gallery |
| `expo-sharing` | Native share sheet (bonus) |
| `@expo/vector-icons` | Iconography |
| `jest`, `jest-expo` | Unit testing |

## Folder Structure

```
├── App.tsx                     # Entry point, wraps RootNavigator
├── app.json                    # Expo config (permissions, identifiers)
├── src/
│   ├── theme/
│   │   └── colors.ts            # "Midnight Gold" palette, spacing, typography, dark/light themes
│   ├── types/index.ts           # Shared TypeScript interfaces (User, PicsumImage, forms)
│   ├── store/                   # Zustand stores — the centralized state layer
│   │   ├── authStore.ts         # register/login/logout/session/profile updates
│   │   ├── favoritesStore.ts    # per-user favorite image IDs
│   │   └── themeStore.ts        # dark/light mode, persisted
│   ├── services/
│   │   ├── api.ts               # Picsum API calls (list + by-id)
│   │   └── storage.ts           # Typed AsyncStorage wrapper (single source of truth for keys)
│   ├── hooks/
│   │   ├── useDebounce.ts       # generic debounce hook
│   │   ├── useImages.ts         # paginated gallery fetch/refresh/error state
│   │   └── useFavoriteImages.ts # resolves favorite IDs -> full image objects
│   ├── utils/
│   │   ├── constants.ts         # storage keys, API base, city list
│   │   └── validation.ts        # form validation rules
│   ├── components/               # Reusable, theme-aware UI building blocks
│   │   ├── AnimatedButton.tsx
│   │   ├── InputField.tsx
│   │   ├── RadioGroup.tsx
│   │   ├── Dropdown.tsx
│   │   ├── ImageCard.tsx
│   │   ├── SearchAndFilter.tsx
│   │   └── StateViews.tsx        # Loading / Error / Empty states
│   ├── navigation/
│   │   ├── RootNavigator.tsx     # switches Auth vs Main based on session
│   │   ├── AuthNavigator.tsx
│   │   ├── AppNavigator.tsx      # bottom tabs (Home/Favorites/Profile), each with its own stack
│   │   └── types.ts
│   └── screens/
│       ├── Auth/ (Login, Register)
│       ├── Home/ (gallery: search + filter + pagination + pull-to-refresh)
│       ├── Favorites/
│       ├── ImageDetails/ (full-screen viewer, download, share)
│       └── Profile/ (view/edit, avatar, logout)
└── __tests__/validation.test.ts
```

### Architecture notes
- **State management** is centralized in three focused Zustand stores rather than one giant store,
  avoiding prop drilling while keeping each concern independently testable.
- **Screens stay thin** — they compose hooks (`useImages`, `useFavoriteImages`, `useDebounce`) and
  presentational components; business logic (validation, storage, API calls) lives in
  `services/` and `utils/`, so it's reusable and unit-testable outside of any component tree.
- **Theming** is a single source of truth (`theme/colors.ts` + `themeStore`) consumed by every
  screen/component, so light/dark mode and future re-theming touch one file.
