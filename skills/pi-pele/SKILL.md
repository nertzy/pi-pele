---

name: pi-pele
description: Use when asked to draw a Mermaid diagram inline in Pi or render Mermaid source to an SVG or PNG, including with a saved Pi theme.
---

# Render a Mermaid diagram

In Pi, use `render_diagram` for an inline figure. Omit `theme` and `output` to match the session. Use `/pele` to view Mermaid fences from the last assistant reply.

For a file, choose `light` or `dark` from where the diagram will appear. Pass `--pi-theme path/to/theme.json` instead of `--theme` when matching a saved Pi theme.

```sh
pi-pele flow.mmd --output docs/flow.svg --theme light
```

Pass `--font-stack "Family One, Family Two"` for a requested label font on a CLI render. Pipe raw Mermaid on stdin instead of passing an input path when drawing from generated text. Use a `.png` output for raster images; pass `--scale` to change their resolution.

If `pi-pele` is not on PATH, run `node ../../bin/pi-pele.mjs` resolved relative to this skill's directory in the installed package. On a parse error, fix the indicated source line and rerun. Report the written path only after the command succeeds.
