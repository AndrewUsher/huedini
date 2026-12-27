# Random Color Generator

Try it at [random-colors.andrewusher.dev](https://random-colors.andrewusher.dev/).

Open the page without a valid color link and you'll get a random background color. Choose **HEX**, **RGB**, or **HSL** below the color code to change its CSS format without changing the background or adding a hunt roll. Use the arrow keys while the selector has focus. The generator starts in HEX and remembers your choice across rolls and, when local storage is available, across visits. Click **Click Me** or press Space to try another color.

Expand **Paint name** to see a playful caption for the current color. For example, `#808080` is always _Slightly Damp Newspaper_. Changing formats keeps the name, and copying the code leaves the caption out.

The **pixel pet** in the top-left corner changes with the current hex code. Its three pairs of digits choose the shape, eyes and accessory. Return to the same color to see the same pet.

Choose **Start slideshow** to generate a color every 5, 10, 30, or 60 seconds using the current color range. Changing the interval restarts the countdown. Choose **Pause slideshow** to keep the current color. Hiding the tab or starting either game stops playback until you start it again. With reduced motion enabled, colors change without fading.

Use **Back** and **Forward** to revisit the last 30 colors in this tab, including the current color and any custom colors you applied. Going back and generating or applying a color replaces the forward history. Browsing keeps your selected format and leaves Rainbow Hunt progress unchanged. Reloading starts a fresh history.

Choose **Save favorite** to keep the current color in this browser. Favorites appear newest first. Select a swatch to return to that color, or use **×** to remove it. **Remove favorite** removes the current color without changing the background. Selecting a different favorite adds it to history without counting as a Rainbow Hunt roll. If storage is unavailable, changes last only until you reload or close the page.

Outside Rainbow Hunt, paste a HEX, RGB, or HSL value into **Custom color** and press Enter or **Apply**. For example, `369`, `#336699`, `rgb(51 102 153)`, and `hsl(210 50% 40%)` all give the same background. HEX accepts three or six digits with an optional `#`. RGB and HSL accept spaces or commas between components. Your selected output format stays the same.

Open **Pick a color from an image** outside Rainbow Hunt and choose a local PNG or JPEG. Tap a pixel to add its RGB color to history at full opacity. Fully transparent pixels leave the current color unchanged. The image stays on your device.

Press **C** or use the copy button to copy the displayed value, such as `#336699`, `rgb(51 102 153)`, or `hsl(210 50% 40%)`. A checkmark confirms success. If clipboard access fails, the page selects the code so you can copy it manually. Copying never changes the color or adds a roll.

Choose **Copy link** to share the current color in any display format. Opening a link like [#336699](https://random-colors.andrewusher.dev/#336699) starts a fresh history with that shade. If copying fails, copy the selected URL manually.

The C shortcut skips editable fields and ignores modifier keys and held-key repeats. Ctrl+C and Cmd+C still copy your selection.

Open **Download wallpaper** and choose **Portrait** (2304 × 4096 px) or **Landscape** (4096 × 2304 px). The PNG contains only the current color. Its filename includes the hex digits and dimensions, such as `336699-2304x4096.png`.

Open **Witch’s cauldron** and save the current color as your first ingredient. Roll or choose another color, then move **Mix** to adjust its share from 0% to 100%. **Apply potion** adds the blended color to history and resets the recipe.

Open **Preview gradient** to blend the current color with a second color. Adjust the angle, then copy the CSS declaration or download a portrait or landscape PNG. The gradient keeps the selected angle and scales to fill the chosen dimensions. Closing the panel keeps your current color and history intact.

## Guess the Hex

Choose **Start Guess the Hex** and pick the code that matches the background. Your first guess locks in each round and reveals the answer. After five rounds, see your score and choose **Play again** or **Exit**. The game uses the full color range and leaves your generator history unchanged.

## Rainbow Hunt

Select **Start Rainbow Hunt** to collect seven stripes. Only new rolls during a hunt count. The first matching color fills each stripe. **Still needed** lists the remaining stripes in rainbow order. Duplicates and misses add to your roll count without changing the list.

Open **Color guide** for the hue ranges and your collected hex codes. After a roll, the guide shows its hex code, hue, saturation, lightness, and any limits it missed. Grayscale colors have no defined hue. Each HSL hue range includes its starting angle and excludes its end. Colors below 30% saturation are too muted to collect. Lightness must be between 15% and 85%, inclusive.

Open **Rainbow gallery** to revisit your 10 most recent wins in this browser, newest first. Expand a result to see its stripes and hex codes. Clearing the gallery requires confirmation and keeps your hunt and personal best intact. If storage is unavailable, new wins last only for this session.

**Exit** pauses an unfinished hunt. **Restart** clears it after confirmation. After winning, choose **Download rainbow PNG** to save a 2400 × 1600 image of your seven stripes, hex codes, and final roll count. **Hunt Again** starts a fresh rainbow and **Exit** returns to the generator. Your progress and lowest roll count are saved in this browser when local storage is available.

### Daily Rainbow Hunt

Choose **Start Daily Rainbow Hunt** to play the displayed UTC date. Everyone gets the same colors in the same order, regardless of range filters. Since stripes are collected automatically, everyone who finishes a given date gets the same roll count.

**Exit** lets you switch between daily and standard hunts. This browser saves each daily run separately when local storage is available. At midnight UTC you can start the new challenge or continue an unfinished one. You can revisit today’s completed result for the rest of the UTC day. Daily runs leave your standard personal best and gallery unchanged.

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
