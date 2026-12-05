# Scramble Preview

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-1f9d55?style=flat-square)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Chrome](https://img.shields.io/badge/Chrome-supported-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](#install)
[![Brave](https://img.shields.io/badge/Brave-supported-FB542B?style=flat-square&logo=brave&logoColor=white)](#install)
[![Edge](https://img.shields.io/badge/Edge-supported-0078D7?style=flat-square&logo=microsoftedge&logoColor=white)](#install)
[![Firefox](https://img.shields.io/badge/Firefox-supported-FF7139?style=flat-square&logo=firefoxbrowser&logoColor=white)](#install)
<br />
[![Vanilla JS](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](cube.js)
[![No dependencies](https://img.shields.io/badge/dependencies-none-1f9d55?style=flat-square)](manifest.json)
[![Puzzle 3x3](https://img.shields.io/badge/puzzle-3x3-e3191f?style=flat-square)](#use)
[![GitHub stars](https://img.shields.io/github/stars/blueedgetechno/cube-scramble-preview?style=flat-square&logo=github)](https://github.com/blueedgetechno/cube-scramble-preview/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/blueedgetechno/cube-scramble-preview?style=flat-square)](https://github.com/blueedgetechno/cube-scramble-preview/commits)

Preview a 3x3 scramble as an unfolded cube net using the **[hosted SVG API](#scramble-svg-api)** or the browser extension (Chrome / Brave / Edge / Firefox, Manifest V3). The net has U on top, L F R B across and D below, starting with white up and green front. Use it to check that you scrambled your cube correctly before you start solving.

The API is hosted at **https://cube.blueedge.me/api/scramble**. Pass your moves in the `algorithm` query parameter to get an SVG image, ready to embed in a website or app. **[Try an example](https://cube.blueedge.me/api/scramble?algorithm=B%20R2%20F2%20D2%20F%20L2%20D2%20F%20D2%20F2%20L2%20U)**.

The browser extension reads a scramble from the current page. For example, you can use it on [rubikstrainer.com/cross2f2l](https://www.rubikstrainer.com/cross2f2l). The scramble there is picked up automatically, with no selector needed.

To see what it does, open the live demo at **[blueedgetechno.github.io/cube-scramble-preview](https://blueedgetechno.github.io/cube-scramble-preview/)**, or open [docs/index.html](docs/index.html) in a browser. It has a demo of the popup and a scramble playground.

[![Live demo](https://img.shields.io/badge/demo-live-1f9d55?style=flat-square&logo=githubpages&logoColor=white)](https://blueedgetechno.github.io/cube-scramble-preview/)

<p align="center">
  <img src="screenshots/preview.png" alt="Cube preview for a detected scramble" width="360" />
</p>

| Not enabled | Settings |
| :---: | :---: |
| <img src="screenshots/disabled.png" alt="Popup when the extension is not enabled on a site" width="300" /> | <img src="screenshots/settings.png" alt="Settings panel with site toggle and CSS selector" width="300" /> |

## Install

1. Clone the repository (or [download it from GitHub](https://github.com/blueedgetechno/cube-scramble-preview)):
   ```sh
   git clone https://github.com/blueedgetechno/cube-scramble-preview.git
   ```
2. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the cloned folder.
4. Pin the extension to the toolbar if you like.

**Firefox:** open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and choose `manifest.json`. Temporary add-ons are removed when Firefox restarts.

## Use

Works on sites such as [rubikstrainer.com/cross2f2l](https://www.rubikstrainer.com/cross2f2l) and other timers or trainers that show the scramble as text.

- Every site is **off by default**. Open the popup and turn on the toggle under "Not Enabled" to enable it for the current site (saved per hostname). To turn it off again, use the toggle at the top of the ⚙ settings panel.
- Once enabled, the scramble is detected automatically and the cube preview is shown. While the popup is open it re-checks the page every 1.5 s, so a new scramble shows up on its own.
- Click the scramble text to edit it by hand. Click ↻ to read it from the page again.
- Click ⚙ to set a **CSS selector** for the current site (for example `#scramble`). You can also click **Pick on page** and then click the scramble text on the page. Click **Auto** to go back to auto-detection.

Supported notation: `R U F L D B` with `'`, `2` and `3`, wide moves (`Rw`, `r`), slice moves (`M E S`) and rotations (`x y z`).

Auto-detection first looks at visible elements whose id or class contains "scramble". If none match, it uses the longest line of page text that is mostly moves.

## Color grid widget

Embed `https://cube.blueedge.me/grid` in Notion after deploying the updated app.
The page contains only a themed-background grid with square cells and
1-pixel gaps, without a heading or controls.

Example: `https://cube.blueedge.me/grid?size=sm&r=6&c=12`

| Parameter | Default | Values |
| --- | --- | --- |
| `size` | `md` | `sm` (16px), `md` (20px), `lg` (24px) |
| `r` | `10` | Number of rows, 1 to 100 |
| `c` | `10` | Number of columns, 1 to 100 |
| `s` | All gray | Row-major state: `0` gray, `1` green, `2` red; missing cells are gray |
| `th` | `1` | `0` light, `1` dark; selects the page background and cell palette |

Dark mode uses a #191919 background; light mode uses white. Both widgets use
the selected theme's gray; green (#22c55e) and red (#ef4444) stay the same in
both themes. The SVG background remains
transparent regardless of theme. Invalid or repeated `th` values return HTTP 400.

Click a cell to cycle gray → green → red → gray. Buttons also work with
Tab and Enter/Space. Each change updates `s` in the current URL without a reload
or a new browser history entry. Reload or share that updated URL to preserve the
colors; localStorage is not used. For example: `/grid?r=2&c=4&s=0121220`.
Inside Notion, only the iframe's current URL changes: Notion's saved embed link
is not updated automatically. To keep changes across embed reloads, update the
saved embed link with the new state.
Invalid URL parameters return HTTP 400 with an error message.

### Static SVG alternative

Use `https://cube.blueedge.me/api/grid?size=sm&r=2&c=4&s=0121220` as an
image URL in Notion. It returns a transparent SVG sized exactly to the grid,
with the same themed colors, square cells, 1-pixel gaps, and `size`, `r`, `c`, `th` defaults.
The `s` string fills cells left-to-right, then top-to-bottom: `0` is gray,
`1` is green, and `2` is red. Missing digits (or missing `s`) are gray.
Invalid digits, repeated parameters, or more than `r × c` digits return HTTP 400.
GET, HEAD and CORS OPTIONS are supported.

This image is static: clicking does not change cells. Both widgets accept the
same URL state; change `/grid` to `/api/grid` to render that state as an image.

## Scramble SVG API

**Endpoint:** `GET https://cube.blueedge.me/api/scramble?algorithm=<URL-encoded moves>`

The API applies the supplied scramble; it does not generate random scrambles.
It reuses the extension's cube model and colors and returns an
unfolded cube net with a transparent background, using white up and green front
as the starting orientation (a scramble changes the stickers, not the view).
The response is `image/svg+xml; charset=utf-8`, sized at 161 by 121 pixels,
with square corners and 1.5-pixel gaps between faces.

### Hosted example

[Open this scramble as an SVG](https://cube.blueedge.me/api/scramble?algorithm=B%20R2%20F2%20D2%20F%20L2%20D2%20F%20D2%20F2%20L2%20U):

```text
B R2 F2 D2 F L2 D2 F D2 F2 L2 U
```

![Scrambled 3x3 cube net](https://cube.blueedge.me/api/scramble?algorithm=B%20R2%20F2%20D2%20F%20L2%20D2%20F%20D2%20F2%20L2%20U)

Embed it directly as an image:

```html
<img
  src="https://cube.blueedge.me/api/scramble?algorithm=B%20R2%20F2%20D2%20F%20L2%20D2%20F%20D2%20F2%20L2%20U"
  alt="Scrambled 3x3 cube net"
  width="161"
  height="121"
/>
```

For dynamic scrambles, URL-encode the algorithm:

```js
const algorithm = "R U R' U'";
const imageUrl = 'https://cube.blueedge.me/api/scramble?algorithm='
  + encodeURIComponent(algorithm);
document.querySelector('img').src = imageUrl;
```

Or download the SVG:

```sh
curl --get 'https://cube.blueedge.me/api/scramble' \
  --data-urlencode "algorithm=B R2 F2 D2 F L2 D2 F D2 F2 L2 U" \
  --output scramble.svg
```

### Parameters and responses

| Parameter | Required | Description |
| --- | --- | --- |
| `algorithm` | Yes, exactly once | Scramble notation, up to 4096 characters before URL encoding. An empty value (`?algorithm=`) returns a solved cube. |

Supported notation: `R U F L D B` with `'`, `2` and `3`, wide moves (`Rw`, `r`),
slice moves (`M E S`) and rotations (`x y z`).