# Portability — offline by default

A delivered deck is opened and presented from disk, often without wifi. It must
make **no external requests**. A slide that silently falls back to a system font,
or shows an empty chart, is a broken deck.

## Fonts

Most templates load fonts from Google Fonts. Inline them:

```bash
node scripts/inline-fonts.mjs <deck.html> --out <deck.html>
```

It finds the Google Fonts `<link>`, fetches the served CSS, downloads each font
file, and replaces the link with a `<style>` of base64 `@font-face` rules. If it
cannot fetch (offline, 404, or no font link), it warns and leaves the HTML
unchanged — never corrupt it.

**CJK (Chinese / Japanese / Korean):** do not inline a CJK webfont — full coverage
is multiple megabytes and breaks the single-file promise. Use a native stack, e.g.
`"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Source Han Sans SC","Noto Sans CJK SC",sans-serif`.
A Latin display face may sit in front of it for headings.

## Charts

Three templates (`cartesian`, `coral`, `retro-windows`) use Chart.js. Replace the
CDN `<script src="…chart.js…">` with the bundled, pinned copy inlined into the
deck:

- `runtime/vendor/chart.umd.min.js` (Chart.js 4.4.7, MIT)

Read the file and paste it into a `<script>` block, so no network is needed. The
attribution lives in the package `NOTICE`.

## If generation is offline

If the machine generating the deck has no network, `inline-fonts.mjs` cannot run.
In that case:

1. Keep the Google Fonts `<link>` **and** add a strong fallback stack of the same
   category after each family, so an offline open degrades gracefully instead of
   to a bare sans-serif.
2. Say so in the delivery message — the deck will fetch fonts on a networked open
   and fall back offline.

## Before delivery

Open the file with the network disabled and confirm the fonts render and a chart
template still draws. That check is the definition of "offline-capable".
