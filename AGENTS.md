# AGENTS.md

Guidance for coding agents working in this repository. Read [CONTRIBUTING.md](CONTRIBUTING.md) too.

## Layout

- `extension.ts`: the Pi extension entry. It registers the `render_diagram` tool and how its calls are drawn, the `/pele` command, and the renderer for the diagrams `/pele` keeps in a session.
- `bin/pi-pele.mjs`, `src/cli.ts`: the standalone command. `skills/pi-pele/SKILL.md` describes its use by agents.
- `src/saved-theme.ts`: reads the diagram colors from a saved Pi theme without starting Pi.
- `src/output.ts`: file formats and file writing shared by the extension and CLI.
- `src/tool.ts`, `src/command.ts`: what the tool and the command do, written against the small part of Pi's context they read.
- `src/diagram.ts`, `src/static-svg.ts`: Mermaid text to a standalone SVG. Pele's SVG is styled with CSS variables, which `static-svg.ts` resolves so a rasterizer can draw it.
- `src/rasterize.ts`, `src/preview.ts`: SVG to PNG with resvg, and the PNG a session shows inline.
- `src/figure.ts`: the component that draws that PNG in the transcript at its own size.
- `src/themes.ts`, `src/pi-theme.ts`: the fixed light and dark themes, and how a diagram shown in a session looks: Pele's variables from the Pi theme and the terminal's background color.
- `src/fonts.ts`: system label fonts, the user preference, and CLI stack handling.
- `src/fences.ts`: finds Mermaid code fences in Markdown.
- `test/`: tests named for the source file they cover, plus `samples.ts`, a diagram of each type Pele supports.
- `scripts/check-package-contents.mjs`: the published file list.

## Commands

```sh
npm ci
npm run check
npm run lint:fix
```

## Rules

- Write the failing test first for a behavior change.
- Import Pi only through `@earendil-works/pi-coding-agent`, `@earendil-works/pi-tui`, `@earendil-works/pi-ai`, and `typebox`. Pi provides them at runtime, so they stay in `peerDependencies`, never `dependencies`.
- Keep rendering in-process and offline: no browser, no network request, no external command.
- A new file under `src/` ships only when `scripts/check-package-contents.mjs` lists it.
- Do not publish packages, push tags, or merge pull requests.
