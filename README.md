# pi-pele

[![CI](https://github.com/nertzy/pi-pele/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nertzy/pi-pele/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/pi-pele)](https://www.npmjs.com/package/pi-pele)

Render Mermaid diagrams with [Pele](https://pele.run) from the command line or inline in [Pi](https://github.com/earendil-works/pi). The CLI writes SVG and PNG files without a Pi session. The extension uses the same renderer and shows diagrams in the transcript. Both render in-process without a browser or a network request.

## Install

Until the first npm release is available, install from GitHub with `pi install git:github.com/nertzy/pi-pele` or `npm install --global github:nertzy/pi-pele`. For a published release:

```sh
pi install npm:pi-pele
```

Run `/reload` in existing sessions, or start a new one. Pi loads the extension and the bundled `pi-pele` skill. Both the CLI and the extension need Node.js 24 or later.

For the standalone command, install the package with npm instead:

```sh
npm install --global pi-pele
```

To use the [agent skill](skills/pi-pele/SKILL.md) outside Pi, link the installed package's `skills/pi-pele` directory into your agent's skill directory. For example, for a host that reads `.agents/skills`:

```sh
mkdir -p .agents/skills
ln -s "$(npm root --global)/pi-pele/skills/pi-pele" .agents/skills/pi-pele
```

## Command line

Pass a Mermaid file or pipe raw Mermaid text on stdin. Choose the theme for the file's destination. The output extension selects the format.

```sh
pi-pele flow.mmd --output docs/flow.svg --theme light
printf 'flowchart LR\n  A --> B\n' | pi-pele --output flow.png --theme dark
pi-pele flow.mmd --output slide.png --pi-theme ./themes/solarized.json
```

Use `--scale` for a higher- or lower-resolution PNG. A parse error goes to stderr with a nonzero exit status and leaves the output untouched.

**Saved Pi themes.** `--pi-theme` takes a JSON file, not a theme name. It reads the colors used by diagrams, including `vars` references, hex, OKLCH, OKHSL, and ANSI color indices. The diagram background comes from `export.pageBg`, not a tool panel. Without a page color, the CLI uses white for a light appearance and black otherwise.

The CLI never queries a terminal. For empty tokens (`""`), a theme with `"appearance": "light"` gets black text on white; otherwise it gets light text on black. ANSI indices use a fixed palette rather than terminal overrides. For the colors of a _running_ Pi session, use the extension.

## Label fonts

Diagrams use a system UI font by default. An SVG viewer can choose its own UI font; inline figures and PNGs are drawn with fonts installed on the rendering machine. No fonts are downloaded or embedded.

To prefer a font in both Pi and the CLI, put its family name on one line in `~/.config/pi-pele/font` (or `$XDG_CONFIG_HOME/pi-pele/font`). Set a different stack for one render with `--font-stack`:

```sh
pi-pele flow.mmd --output flow.svg --theme light --font-stack "IBM Plex Sans, Helvetica Neue"
```

The flag replaces the saved preference. Families are tried in order, followed by the system stack. Use comma-separated family names, not a CSS declaration. Monospace labels keep their own font stack.

## Render a diagram

The `render_diagram` tool lets the model draw a diagram for you. Ask for one:

```text
Draw a sequence diagram of the login flow in src/auth.
```

The model writes the Mermaid text, the tool renders it, and the diagram appears in the session as a figure: the picture alone, with no tool box around it. A syntax error comes back with its line and a pointer into the source, so the model can fix it and try again.

The picture is for you. The model already has the Mermaid text, so it is told the diagram's type and size and is not sent the image.

| Argument | Meaning                                                        |
| -------- | -------------------------------------------------------------- |
| `source` | Mermaid diagram text. Give this or `path`.                     |
| `path`   | A file of Mermaid diagram text. Give this or `source`.         |
| `output` | A file to write, ending in `.svg` or `.png`. Requires `theme`. |
| `theme`  | `pi`, `light`, or `dark`. See [Themes](#themes).               |
| `scale`  | Pixels per diagram unit in a PNG `output`. Default 2.          |

## Show a reply's diagrams

When a reply contains Mermaid code fences, run `/pele` to see them drawn:

```text
/pele
```

It renders every Mermaid fence in the last assistant message. The images are for you: they are kept in the session for display and never sent to the model.

## Size

A diagram is drawn at its own size, one image pixel per terminal pixel, and not scaled to a fixed width. A small diagram stays small, and labels are the same size in every diagram. A diagram wider than the terminal is shrunk to fit it.

Pi's `terminal.imageWidthCells` setting does not apply: it sets the width of the images Pi draws for a tool, and pi-pele draws its own.

[pi-galley](https://github.com/nertzy/pi-galley) sets a session's transcript in a column. Where it is installed, a diagram wider than the column runs past it, up to the terminal's width.

## Themes

A diagram that is only viewed in the session takes its colors from the active Pi theme and has no background of its own: the terminal shows through, so it sits on the page as the text around it does. Where Pi has no terminal UI (print, JSON, and RPC modes) it uses the light theme on a white background.

A diagram viewed with `theme` set to `light` or `dark` keeps that theme's background, since a dark diagram would not be readable on a light terminal.

A diagram written to a file is shown somewhere else, such as a README or a slide, where the session's colors mean nothing. Writing one therefore requires a `theme`, and the model is told to choose `light` or `dark` from where the file will be displayed. Choose `pi` to keep the session's colors in the file, on a background of the terminal's color.

A diagram's own series colors take precedence over all three: the `themeVariables` that color a chart's slices, plots, sections, or branches, such as `pie1` or `git0`, set in its front matter or an `init` directive. Its other `themeVariables`, such as a background or a text color, are not used.

## Scope and limitations

- Pele draws the diagrams, not Mermaid.js. It supports many but not all Mermaid diagram types, and its layouts differ. [Pele's documentation](https://pele.run) lists what it supports.
- Inline images need a terminal that Pi can draw images in, such as Ghostty, Kitty, WezTerm, or iTerm2. Elsewhere a line of text stands in for the image, and writing files still works.
- Pele sizes labels for a Helvetica-like font. A wider font can make long labels extend beyond their boxes.
- Images that a diagram links to are not fetched or embedded. The node keeps its label.
- An SVG file has its colors written in, so it does not adapt to a page's light or dark mode the way Pele's own output can.
- A `/pele` image keeps the colors of the theme that was active when it was drawn.
- Pele fills a few small areas inside a diagram with the background color, such as the patch behind an edge label. They take the terminal's background color as Pi reads it. Where a terminal does not report its color, Pi goes by whether the terminal is light or dark, and those areas can differ slightly from the page.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE). Pele is MIT licensed, and the [resvg-js](https://github.com/thx/resvg-js) rasterizer is MPL-2.0.
