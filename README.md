# Random Color Generator

Open the page and you'll get a random background color. Its six-digit hex code appears below the button. Click **Click Me** or press Space to try another color.

## Run locally

With Node.js 24 and pnpm 12 installed, run these commands from the project root.

```sh
pnpm install
pnpm dev
```

Open the local URL that Vite prints in your terminal. The React component in [src/main.tsx](src/main.tsx) handles color changes and uses Tailwind classes for the layout.

## Check your changes

Run `pnpm typecheck` to check TypeScript and `pnpm lint` to run Oxlint.

Use `pnpm format:check` to see which files need formatting. Run `pnpm format` to apply Oxfmt's changes.

## Preview the production build

```sh
pnpm build
pnpm preview
```

The build checks TypeScript before Vite writes the site to `dist/`. To publish the site, serve the contents of that directory.
