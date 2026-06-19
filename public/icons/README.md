Place PWA icon PNG files here:

- `icon-192.png` — 192×192
- `icon-512.png` — 512×512
- `icon-512-maskable.png` — 512×512 (maskable safe zone)

Source: `assets/source-icon.png`. Regenerate:

```bash
npm install sharp --no-save
node scripts/generate-icons.mjs
```
