# Huedini

[Open the generator](https://huedini.andrewusher.dev/) to get a random background color. Click **Generate color** or press Space to roll another.

Use **Color** to sample an image or save favorites, **Palette** to explore harmonies and contrast, **Export** to share gradients or download wallpapers, and **Games** to test your eye.

## Change the format and copy a color

- Choose HEX (the default), RGB, or HSL below the code. You can use the arrow keys when the selector has focus.
- Switching formats keeps the same color and doesn't count as a Rainbow Hunt roll. The generator remembers your choice across rolls and, with local storage, across visits.
- Press C or click the copy button to copy the displayed CSS value. A checkmark confirms the copy. If it fails, the page selects the code for you to copy manually.
- The C shortcut ignores editable fields, modifier keys, and held-key repeats. Ctrl+C and Cmd+C still copy your selection.
- Use **Copy link** in any format to share a color. If copying fails, copy the selected URL manually. A link like [#336699](https://huedini.andrewusher.dev/#336699) starts a fresh history with that color.

## Pick a specific color

Outside Rainbow Hunt, you can enter a color or sample one from an image.

Paste a value into **Custom color** and press Enter or click **Apply**. Your display format stays the same.

These values all give you the same blue.

- HEX accepts three or six digits with an optional `#`, like `369` or `#336699`.
- RGB and HSL accept spaces or commas, like `rgb(51 102 153)` or `hsl(210, 50%, 40%)`.

### Pick a pixel or extract a palette

Under **Pick a color from an image**, choose a PNG or JPEG. The image stays on your device. Select one of up to five common colors below the image, or tap a pixel to sample it directly.

For precise keyboard control, focus the image and use the arrow keys to move one source pixel at a time. The picker reports the coordinates and color. Press Enter to apply the sample. Fully transparent pixels are skipped. Other pixels enter history at full opacity.

### Preview and save color ranges

In **Color range**, adjust hue, saturation, and lightness to narrow the next roll. The preview updates without adding anything to history. For reds, try a hue range of 340° to 20°. Hue wraps through 0°.

Open **Range presets**, enter a name, and choose **Save preset**. Select a saved name to restore its limits, reuse the name to update it, or choose **Delete** to remove it. **Reset range** restores unrestricted rolls and keeps your presets. Presets stay in this browser when local storage is available.

## Paint names and pixel pets

- Expand **Paint name** to see the color's nickname. For example, `#808080` is always _Slightly Damp Newspaper_. Changing formats keeps the name, and copying the code leaves it out.
- Look in the top-left corner for your pixel pet. The three pairs of hex digits determine its shape, eyes, and accessory. Return to the same color to see the same pet.

## Slideshow

- Choose **Start slideshow** to roll a color from the current range every 5, 10, 30, or 60 seconds.
- With at least two saved colors, check **Play favorites** before starting. Playback cycles through the swatches in display order and pauses if fewer than two remain.
- Changing the interval restarts the countdown. With reduced motion enabled, colors change without fading.
- Choose **Pause slideshow** to keep the current color. Hiding the tab or starting a game also stops playback. Start it again when you're ready.

## History and favorites

- Use **Back** and **Forward** to browse up to 30 colors in this tab, including the current color and custom colors. Browsing keeps your format and hunt progress.
- Expand **Recent colors** to jump straight to a swatch. A checkmark shows your current position. You can still step forward after jumping back.
- Rolling or applying a color after going back replaces the forward history. Reloading clears history.
- Choose **Save favorite** to save a color in this browser. Favorites appear newest first and sync across open tabs in the same browser. Without local storage, changes last until you reload or close the page.
- Select a different swatch to add that color to history without using a hunt roll.
- Click **×** on a swatch or choose **Remove favorite** for the current color. Both leave the background unchanged. Choose **Undo** to put the swatch back in its original position.

### Move favorites to another browser

1. Open **Back up or restore favorites** and choose **Download favorites JSON**.
2. In the other browser, open the same section and select the file under **Import favorites JSON**.
3. Review the new colors and choose **Merge favorites**. Existing favorites keep their order, duplicates are skipped, and invalid files leave the list unchanged.

## Build a palette and check contrast

[Start with rose](https://huedini.andrewusher.dev/#d94d70) and open **Palette**. Choose Complementary, Analogous, Triadic, Split-complementary, or Square. Select a harmony swatch to make it the new base color. **Back** restores the previous color without spending a hunt roll.

- In **Tints and shades**, mix the base color with white or black. Choose a step to apply it, or use **Copy scale CSS** to copy all nine steps as a `:root` block. Variables run from `--color-1` to `--color-9` in display order, with the base at `--color-5`.
- In **Check text contrast**, choose a text color to preview it against the current background. The checker reports the contrast ratio and WCAG AA and AAA results for normal and large text. If normal text fails AA, you can apply whichever of black or white gives higher contrast.

## Mix two colors

- Open **Witch’s cauldron** and save the current color as your first ingredient.
- Roll or choose a second color. Move **Mix** to set its share from 0% to 100%.
- Choose **Apply potion** to add the blend to history and reset the recipe.

## Wallpapers and gradients

On **Export**, choose **Download wallpaper** for a solid color or **Preview gradient** to blend the current color with a second one. Adjust the angle and copy the CSS declaration, or choose **Copy gradient link** to share both colors and the angle. [Open a rose-to-black gradient at 135°](https://huedini.andrewusher.dev/#gradient-d94d70-000000-135).

Both tools offer portrait (2304 × 4096 px), landscape (4096 × 2304 px), and square (2048 × 2048 px) PNGs. Filenames include the colors and dimensions, like `336699-2048x2048.png`.

If clipboard access is blocked, the scale, gradient link, and rainbow copy buttons select the text for manual copying.

## Guess the Hex

- Choose **Start Guess the Hex** and pick the code that matches the background. Your first guess is final and reveals the answer.
- After five rounds, review your score. Each missed round shows your pick beside the correct color with both hex codes. **Play again** clears the review. **Exit** returns to the generator.
- The game uses the full color range and leaves your history unchanged.

## Rainbow Hunt

- Choose **Start Rainbow Hunt** to collect seven stripes in as few rolls as possible.
- Only new rolls count. The first matching color fills each stripe. Duplicates and misses still count as rolls.
- Check **Still needed** for the remaining stripes in rainbow order.
- Choose **Exit** to pause or **Restart** to clear the hunt after confirmation. With local storage, this browser saves your progress and best roll count.

### Which colors count?

Open **Color guide** to see each stripe's hue range and collected hex code. After each roll, the guide shows the hex code, HSL values, and any limits the color missed.

- Hue ranges include the starting angle and exclude the ending angle. Grayscale colors have no defined hue.
- Saturation must be at least 30%.
- Lightness must be between 15% and 85%, inclusive.

### After a win

- Choose **Download rainbow PNG** to save a 2400 × 1600 image with your stripes, hex codes, and roll count.
- Choose **Copy rainbow CSS** to turn a completed standard or daily hunt into a gradient with seven equal, solid stripes. You can also copy the CSS from an expanded gallery entry.
- Choose **Hunt Again** for a new rainbow or **Exit** to return to the generator.
- Open **Rainbow gallery** to see your 10 most recent wins in this browser, newest first. Expand a win to see its stripes and codes. Without local storage, new wins last only for this session.
- Clearing the gallery requires confirmation and keeps your hunt and personal best intact.

### Daily Rainbow Hunt

- Choose **Start Daily Rainbow Hunt** for the displayed UTC date. Everyone gets the same sequence regardless of range filters. Stripes fill automatically, so everyone who finishes gets the same roll count.
- Use **Exit** to switch between daily and standard hunts. With local storage, this browser saves each daily run separately.
- You can revisit today's result until midnight UTC. When the date changes, start the new challenge or continue an unfinished one.
- **Daily streak** counts consecutive completed UTC puzzle dates. Yesterday’s streak stays active through today. Finishing an older puzzle can fill a gap. **Longest** shows your best streak.
- Daily runs leave your standard personal best and gallery unchanged.

## Run locally

Install Node.js 24 and pnpm 12, then run these commands from the project root.

```sh
pnpm install
pnpm dev
```

Open the URL Vite prints in your terminal. [src/App.tsx](src/App.tsx) handles color changes and uses Tailwind classes for the layout.

### Check your changes

- `pnpm test` runs the Vitest suite.
- `pnpm typecheck` checks TypeScript.
- `pnpm lint` runs Oxlint.
- `pnpm format:check` lists files that need formatting.
- `pnpm format` applies Oxfmt's changes.

### Build and preview

- `pnpm build` checks TypeScript and builds the site in `dist/` with Vite.
- `pnpm preview` serves the build locally.
- To publish the site, serve the contents of `dist/`.

### Test the production build in Chromium

Run `pnpm exec playwright install chromium` once, then run `pnpm build && pnpm test:browser`.
Playwright starts the production preview on port 4173. Tests cover keyboard sampling, presets, history, cross-tab favorites, slideshows, mobile palettes, contrast, shared links, clipboard fallback, and games. The download tests check the dimensions and pixels of square wallpaper and gradient PNGs. CI retains failure traces, screenshots, and downloaded files in the browser-diagnostics artifact for seven days.
