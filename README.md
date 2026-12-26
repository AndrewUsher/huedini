# Random Color Generator

Try it at [random-colors.andrewusher.dev](https://random-colors.andrewusher.dev/).

Open the page and you'll get a random background color. Its six-digit hex code appears below the button. Click **Click Me** or press Space to try another color.

Press **C** or use **Copy hex code** beside the color to copy all six digits and the leading `#`. A checkmark confirms success. If clipboard access fails, the page selects the code so you can copy it manually. Copying never changes the color or adds a roll.

Use the **C shortcut** toggle below the code to turn the shortcut off or back on. Your browser remembers this setting when local storage is available. Ctrl+C and Cmd+C still copy your selection.

## Rainbow Hunt

Select **Start Rainbow Hunt** to collect seven stripes. Only new rolls during a hunt count. The first matching color fills each stripe. Duplicates and misses still add to your roll count.

Open **Color guide** for the hue ranges and your collected hex codes. Each HSL hue range includes its starting angle and excludes its end. Colors below 30% saturation are too muted to collect. Lightness must be between 15% and 85%, inclusive.

**Exit** pauses an unfinished hunt. **Restart** clears it after confirmation. Once you finish, **Hunt Again** starts a fresh rainbow and **Exit** returns to the generator. Your progress and lowest roll count are saved in this browser when local storage is available.

## Run locally

With Node.js 24 and pnpm 12 installed, run these commands from the project root.

```sh
pnpm install
pnpm dev
```

Open the local URL that Vite prints in your terminal. The React component in [src/App.tsx](src/App.tsx) handles color changes and uses Tailwind classes for the layout.

## Check your changes

Run `pnpm test` for the Vitest suite. Run `pnpm typecheck` to check TypeScript and `pnpm lint` to run Oxlint.

Use `pnpm format:check` to see which files need formatting. Run `pnpm format` to apply Oxfmt's changes.

## Preview the production build

```sh
pnpm build
pnpm preview
```

The build checks TypeScript before Vite writes the site to `dist/`. To publish the site, serve the contents of that directory.
