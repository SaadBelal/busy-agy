# Contributing to Busy Agy

Contributions are welcome — new hats, pixel-art animations, theme palettes, or bug fixes!

## Local Development

```bash
# Run the live standalone browser preview at http://127.0.0.1:4319
npm run preview

# Run the full 24-check test suite (manifests, SVG geometry, hooks, MCP server)
npm test

# Install your local changes into Antigravity
npm run install-plugin
```

## Guidelines

- Keep the project **zero-dependency** (Node.js 18+ built-ins + self-contained HTML/SVG).
- Ensure `ui/stage.html` loads **no external scripts or stylesheets** (Antigravity MCP App CSP compliance).
- Ensure `assets/chat-mascot.svg` stays under `512 KiB`, valid UTF-8 XML without `<script>` or `<!DOCTYPE`, and passes all geometry & grounding checks in `npm test`.
- Run `npm test` before opening a pull request.
