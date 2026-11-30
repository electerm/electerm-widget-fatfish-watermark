# Fatfish Terminal Watermark

[中文](README_CN.md)

Replaces electerm's built-in white `electerm` wordmark with a **大肥鱼 / DeepSeek
whale-girl** watermark. The default Fatfish wears an embroidered tiger hat over loose blue hair, a headset and a `>_` apron. The twin-tail hacker, the original sprite and its 8-colour pixel version are also available.

Open [`preview.html`](preview.html) locally to compare all four styles against a
no-watermark baseline, across six terminal themes.

| | |
| --- | --- |
| Shape | instance widget, one switch, two numeric knobs, four artwork styles |
| Needs | An electerm build with client CSS asset support |
| Art | `assets/fatfish-tiger.png` (default) + `assets/fatfish-hacker.png` (twin-tail hacker) + `assets/source-front.png` (original) + `assets/fatfish-pixel-art.png` (pixel) |
| Unit tests | `npm test` — no dependencies, no install |
| Rebuild art | `npm run build` — no dependencies, no network |

## Install

In electerm, open **Settings → Widgets → Online** and install *Fatfish Terminal
Watermark* from the list. The registry pins one commit and the app verifies the
hash of every file before copying anything.

Alternatively, **Settings → Widgets → Import** and paste:

```text
electerm/electerm-widget-fatfish-watermark
```

Or use **Import folder** against a local clone.

## Use

Electerm applies the style on install. Leave *Apply on launch* enabled to restore it on subsequent launches. To remove the style, press **Stop** in *Running instances*.

| Option | Default | Meaning |
| --- | --- | --- |
| Artwork style | Tiger hat | Choose the hacker, tiger hat, original sprite or pixel art. |
| Opacity (%) | 20 | Strength, clamped to 5–60; drawn at 1.4× the number so it reads as strongly as a mask did. |
| Height (%) | 78 | Height relative to the terminal pane; width follows the artwork. |
| Apply on launch | on | Puts the widget in electerm's auto-run list. |

## The artwork

`tools/build-watermark.js` is a zero-dependency PNG codec (node:zlib) plus a
small reduction pass over an RGBA buffer. Only the pixel version is generated;
the original sprite is shipped as-is.

**Pixelate.** `assets/source-front.png` (the MIT-licensed chibi sprite) is
reduced to a 51 × 68 grid. Each cell keeps its average colour, composited onto
white, and is snapped to one of eight flat colours: deep blue hair, bright blue
tips, white headdress/apron, ink outline, skin, gold trim. Cells are expanded to
solid 10px squares — crisp pixel art on a transparent background →
`assets/fatfish-pixel-art.png` (510 × 680, about 7.6 KB).

Want a different pixel size? `npm run build -- --grid=64x85 --cell=8`.

### Original PNG

`Original PNG` skips the reduction and paints `assets/source-front.png` itself
(255 × 340), capped at its own 340px height so a tall terminal window never
upscales it into a blur.

All four styles are full-colour, and use no a CSS mask: the sprite's ink spans
white headdress and apron to near-black outline, and that light-to-dark range is
what keeps it legible. The browser loads the selected PNG through the widget asset route.

## Why it works on every background colour

The built-in watermark is a fixed near-white PNG, almost invisible on a light
theme. All four styles fix that the same way: the illustration already contains
whites and near-blacks, so on a dark, light or coloured terminal background some
part of the sprite always contrasts. It stays at 28% opacity, behind the text,
and the app's own `background-color: transparent !important` on that layer is
preserved.

### It does not fight your own background setting

The stylesheet is applied to electerm's own document, and its selectors require
`<html data-terminal-background="default">` — the attribute electerm sets while
it paints its built-in wordmark. Your own background image, text, tab index or
"no background" makes it `custom`, and every rule here stops matching. Plain
css, no script in the app document.

The stylesheet lives with the running instance, so the host re-applies it to
every window that loads while the widget runs, and removes it on **Stop**.

### What it needs from the host

The manifest declares the stylesheet, four images and the three styling options. Use an electerm build with configurable CSS and image assets.

## Artwork

The chibi whale-girl is community fan art, **not** an official DeepSeek asset.
Source, licence, modification notes and the required attribution are in
[NOTICE.md](NOTICE.md). Code in this repository is MIT; the default illustration adapts artwork by [YunYueSama](https://github.com/YunYueSama/codex-deepseek-pet).

## Notes

- Standalone: it does not read or write the built-in **Settings → Common →
  Custom CSS** setting, nor any terminal-background setting. The only thing
  electerm stores is the widget's own auto-run entry and form values.
- **Stop removes it properly**: the stylesheet belongs to the running instance,
  so stopping it, deleting the widget or quitting the app cannot leave one
  behind.

## License

MIT for the code. See [NOTICE.md](NOTICE.md) for artwork licences and attribution.
