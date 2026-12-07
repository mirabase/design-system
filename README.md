<p align="center"><img src="brand/banner-dark.webp" alt="Mirabase" width="600"></p>

<h1 align="center">Mirabase Design System</h1>

<p align="center">
  Tokens, type, components and page patterns behind <a href="https://mirabase.io">mirabase.io</a> and the Mirabase console.<br>
  Plain CSS, no build step, documented in an interactive guide that also works offline.
</p>

<p align="center">
  <a href="https://github.com/mirabase/design-system/releases"><img src="https://img.shields.io/github/v/release/mirabase/design-system?label=release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue.svg" alt="License: Apache-2.0"></a>
  <a href="https://mirabase.github.io/design-system/"><img src="https://img.shields.io/badge/docs-guide-141414.svg" alt="Guide"></a>
  <a href="https://discord.gg/6ABG3vbdn5"><img src="https://img.shields.io/badge/chat-Discord-5865F2.svg" alt="Discord"></a>
</p>

<p align="center">
  <a href="https://mirabase.github.io/design-system/">Guide</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="examples/">Examples</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="https://mirabase.io">Mirabase</a>
</p>

<img src=".github/readme/guide.png" alt="The Mirabase Design System guide: chapters for colour, typography, layout, components, page compositions, the console overview and motion, each with live examples." width="100%">

## Quick start

Load one stylesheet, then mark the part of the page that should follow the system with `data-design-system`.

**From a CDN**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/mirabase/design-system@v0.3.0/css/mirabase.css">
```

**From npm (installed from GitHub)**

```sh
npm install github:mirabase/design-system#v0.3.0
```

```js
import "@mirabase/design-system"; // tokens, fonts, base and components
```

**Then use it**

```html
<body data-design-system data-ds-mode="mono">
  <button class="btn primary" type="button">Create key</button>
  <button class="btn" type="button">View docs</button>
</body>
```

`data-ds-mode` selects the palette: `mono`, `blue`, `dark` or `dark-blue`. `mirabase.css` imports the four layers in order; load them one by one (`tokens/tokens.css`, `css/fonts.css`, `css/base.css`, `css/components.css`) if you only need part of the system, and add `css/dashboard.css` for the console overview patterns.

Pin a release tag in production; the API of the stylesheets can change between minor versions until 1.0. Each component chapter in the [guide](https://mirabase.github.io/design-system/) lists its markup, sizes, states and responsive rules. The [examples](examples/) are standalone pages that use nothing but the files above.

## What's inside

### Tokens

Every value is a CSS custom property in [`tokens/tokens.css`](tokens/tokens.css), with the same set in two JSON forms:

| File | Use it for |
|---|---|
| [`tokens/tokens.css`](tokens/tokens.css) | Styling a page directly |
| [`tokens/tokens.dtcg.json`](tokens/tokens.dtcg.json) | Design tools and token pipelines that read the [W3C Design Tokens](https://www.designtokens.org/) format |
| [`tokens/tokens.json`](tokens/tokens.json) | The source of truth, with the page and element each value was measured from |
| [`tokens/tokens.resolved.json`](tokens/tokens.resolved.json) | The same tokens with every alias resolved to a final value |

The tokens cover colour (monochrome and blue-accent palettes, each in light and dark), type, spacing, layout, borders and motion. Values were measured from the live site; [`evidence/`](evidence/) records where each one came from.

### Components

| File | Contents |
|---|---|
| [`css/base.css`](css/base.css) | Element defaults: text, links, headings, code, the inset focus ring, reduced motion. Zero specificity, so your own rules win |
| [`css/components.css`](css/components.css) | Buttons with the pressed-state motion, form controls, badges, callouts, tabs, code blocks, panels and cards, tables, disclosure rows, metrics, figure frames, loading placeholders, dialog, toast |
| [`css/dashboard.css`](css/dashboard.css) | Console overview patterns, scoped under `.dash`: Space picker, index status, summary strip, get-started checklist, activity list, state blocks, skeletons |
| [`css/mirabase.css`](css/mirabase.css) | One import for tokens, fonts, base and components |

### Type

Geist Sans, Geist Mono and Geist Pixel, loaded by [`css/fonts.css`](css/fonts.css) from [`fonts/`](fonts/). Geist carries headings and prose, Mono carries code, metadata and controls, and Pixel is reserved for a single accent word.

## Principles

**Reading first.** Type sets the hierarchy. Decoration does not compete with text.
**Visible structure.** Whitespace, hairlines, dotted column rules and crosshair marks carry the layout.
**Figures explain capability.** Diagrams show what the product does; labels and copy sit outside the art.

In product surfaces such as the console, the following rules also apply:

- One solid button per view, for its primary action. Secondary actions are outlined; next steps are named links.
- The current page or selection is marked with an outline, never with the same solid fill as an action.
- Nothing appears after load: reserve the space or render the element from the start.
- Labels are short verb–object phrases (*Create key*, *Add source*), never conversational.

## Guide

Browse it at **[mirabase.github.io/design-system](https://mirabase.github.io/design-system/)**, or download the repository and open `index.html`; everything except external links works offline. The guide is available in English and Chinese and in every palette, and covers:

- **Foundations:** colour, typography, space and layout, graphics and surfaces
- **Building blocks:** components and their states, page compositions, the console overview
- **Motion:** pressed states, transitions and reduced-motion fallbacks
- **Delivery:** measured evidence, coverage and handoff files for engineers

## Repository layout

```
index.html        the guide
tokens/           design tokens: CSS, DTCG JSON, source JSON, resolved JSON
css/              mirabase.css (all-in-one), fonts.css, base.css, components.css, dashboard.css
fonts/            Geist Sans, Geist Mono, Geist Pixel (SIL OFL 1.1)
brand/            banner, wordmark and illustrations (not covered by the licence)
examples/         standalone pages built from tokens/ and css/ only
guide/            the guide's own script and styles
evidence/         measurements and screenshots from mirabase.io, coverage and checks
scripts/          token export and repository checks
```

## Built for Mirabase

[Mirabase](https://mirabase.io) is context infrastructure for agents: an agentic Dropbox where AI agents store files, knowledge and memory, and get back exactly the context a task needs. This design system is what its website and console are built with.

- Website: [mirabase.io](https://mirabase.io)
- Developer docs: [mirabase.io/developers](https://mirabase.io/developers)
- Console and API keys: [console.mirabase.io](https://console.mirabase.io)
- Community: [Discord](https://discord.gg/6ABG3vbdn5)

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to preview changes, run the checks and keep tokens, components and the guide in step.

## License

Code and stylesheets are licensed under the [Apache License 2.0](LICENSE). The Geist fonts are licensed under the [SIL Open Font License 1.1](fonts/OFL.txt). The Mirabase name, wordmark and illustrations are not covered by either licence; see [NOTICE](NOTICE).
