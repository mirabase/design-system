# Contributing

Thank you for helping improve the Mirabase Design System. This guide covers how to preview changes, what to check before opening a pull request, and the rules the system follows.

## Ways to contribute

- **Report a problem:** open an issue with the page or component, the browser and a screenshot.
- **Propose a change:** open an issue first for anything that changes a token, a component's markup or a rule below, so the change can be agreed before it is built.
- **Fix something:** open a pull request that references the issue.

## Preview locally

No build step is needed. Serve the repository root and open the guide and the examples:

```sh
python3 -m http.server 8000
# http://localhost:8000/            the guide
# http://localhost:8000/examples/   the standalone examples
```

`index.html` also opens directly from disk.

## Before you open a pull request

```sh
node scripts/build-dtcg.mjs   # regenerate tokens/tokens.dtcg.json after changing tokens
node scripts/check.mjs        # paths, package exports and published copy
```

Both scripts need Node.js 20 or later and have no dependencies. Commit the regenerated files with the change that caused them.

Check every change in the guide and in the examples, in both languages and both palettes, at desktop and mobile widths, with no console errors.

## Where changes go

| Change | Edit | Then |
|---|---|---|
| A token value | `tokens/tokens.json` (keep its evidence) and `tokens/tokens.css` | Regenerate the DTCG file; update the guide chapter that shows it |
| A component | `css/base.css`, `css/components.css` or `css/dashboard.css` | Update its chapter in the guide and any example that uses it |
| The guide | `guide/` | Keep the English and Chinese text in step |

## Design rules

- One solid button per view, for its primary action. Secondary actions are outlined; next steps are named links.
- The current page or selection is marked with an outline, never with the same solid fill as an action.
- Nothing appears after load: reserve the space or render the element from the start.
- Separators are 1px dashed rules, and few of them.
- Colour is never the only signal: every status has text and a distinct shape.
- Focus is always visible and stays on the control's own edge.
- Motion has a reduced-motion fallback.

## Writing rules

- Labels are short verb–object phrases (*Create key*, *Add source*), never conversational.
- Use mirabase.io for every address.
- Do not name third-party infrastructure or model providers in examples or copy.

## License

By contributing, you agree that your contributions are licensed under the [Apache License 2.0](LICENSE), the license of this project.
