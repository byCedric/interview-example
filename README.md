# Build Pulse debugging exercise

Build Pulse is a small Expo app used by a mobile team to monitor recent EAS builds across Production and Preview channels.

The dashboard has just shipped internally, and users have reported three problems:

- Selecting **Preview** still shows Production builds.
- Pulling to refresh duplicates the build list.
- Pressing **Retry** updates the wrong rows.

Your task is to reproduce the reported behavior, investigate the implementation, and fix as many issues as you can.

## Getting started

The project uses Expo SDK 54 and runs in Expo Go or the web.

1. Install dependencies if needed:

   ```bash
   bun install
   ```

2. Start the development server:

   ```bash
   bun start
   ```

3. Open the app in Expo Go, an iOS simulator, or an Android emulator.

The main dashboard is implemented in [`app/(tabs)/index.tsx`](app/(tabs)/index.tsx).

## During the exercise

- Start by interacting with the app and reproducing the reports.
- Talk through what you observe and how you narrow down each problem.
- Make small, focused changes and check their behavior in the app.
- Ask questions whenever requirements or expected behavior are unclear.

You are not expected to redesign the screen, add dependencies, or produce production-ready code. It is fine if you do not fix every issue within the available time; clear reasoning and communication are more important than speed.

## Useful commands

```bash
# Start Expo
bun start

# Check lint rules
bun run lint

# Check TypeScript
bunx tsc --noEmit
```

Good luck!
