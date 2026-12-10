# Shared objects freed by the garbage collector leak what they autorelease (iOS)

A minimal repro for a leak in `expo-modules-core` on iOS. When Hermes's garbage collector frees a shared object, its native side is released on a thread that has no autorelease pool that ever drains. Anything that release autoreleases stays alive for the life of the app. With `expo-video`, that's the `AVPlayer`s.

## What the app does

Six muted, looping players remount after random lifetimes of 0.3–1.5 s. Every mount creates a `VideoPlayer`; every unmount leaves one for the garbage collector. The header shows how many players the app has created.

## Run it

```bash
npm install
npx expo run:ios --configuration Release
```

`package.json` pins the Expo canary from 2026-12-02 (`main` after expo/expo#54193). To try SDK 58, set `expo`, `expo-status-bar` and `expo-video` to `~58.x` and `react-native` to `0.88.1`.

## Measure it

Let it run for three minutes, then compare live `AVPlayer`s with live `VideoPlayer`s:

```bash
PID=$(pgrep -f exposharedobjectautoreleaseleakrepro.app/)
heap $PID | grep -E ' (NSKVONotifying_)?AV(Queue)?Player$| VideoPlayer$'
```

Six tiles never need more than a few dozen players at once. If `AVPlayer`s keep climbing while `VideoPlayer`s stay flat, the players are leaking.

To see where they're held:

```bash
leaks --autoreleasePools $PID > pools.txt
```

On SDK 58, one pool on the `hermes::SerialExecutor` thread holds tens of thousands of entries. This can take several minutes.

## Environment

- Xcode 27.2, iOS Simulator 27.0 (iPhone 18 Pro / Pro Max)
