# KADI Designer Atelier: home page

Static site (HTML, CSS, JS). No build step.

## Files
- `index.html`: the page. Every translatable text has `data-i18n="key"`.
- `CSS/styles.css`: all colours, fonts and components (single source of truth).
- `js/config.js`: **set the WhatsApp number here** (`whatsapp: "963912345678"`).
- `js/i18n.js`: translation hooks. Arabic is the default; fill `KADI_I18N.dict.en` / `.tr`, then call `KADI_I18N.setLang("en")`.
- `js/dress.js`: draws the dress sketches (hero, studio, gallery).
- `js/app.js`: menu, studio, gallery presets, WhatsApp message.
- `assets/favicon.svg`: browser icon (letter drawn as paths, no font needed).

## Run locally
Open `index.html` with VS Code Live Server (or any static server).

## Publish on GitHub Pages
Push the folder to a repository, then Settings > Pages > Deploy from branch > `main` / root.
All paths are relative, so it also works from a sub-folder URL.

## Add a gallery model
In `js/app.js`, add an entry to `PRESETS` (neck, sleeve, skirt, len, color, fabric, belt, buttons).

## Add a neckline, sleeve or skirt
Add its drawing in `js/dress.js` (`NK`, `SL`, or the skirt styles) and its label to the matching list at the top of `js/app.js`.

## Pages and files (after the split)

| File | Purpose |
|---|---|
| `index.html` | Home: hero, how it works, six featured models |
| `studio.html` | The design studio (also opens a gallery model: `studio.html#model=ID`) |
| `gallery.html` | All models with a category filter |
| `about.html` | About page |
| `js/layout.js` | Header and footer shared by all pages: edit the menu here once |
| `js/common.js` | Shared helpers (translation, drawing, WhatsApp links, model cards) |
| `data/options.js` | Studio options (necklines, sleeves, fabrics, colours, categories) |
| `data/models.js` | **The gallery models. To add one, copy a line and change it.** |
| `js/home.js`, `studio.js`, `gallery.js`, `about.js` | One script per page |
| `worker/` | Optional AI image service (see `worker/README.md`) |

Every page needs the same script order: config, layout, i18n, dress, data, common, then its own script.

## Look and feel
- Colours match the KADI app: plum `--plum` (#8A6B95), lavender header band, soft beige and peach lines. They are the first lines of `CSS/styles.css`.
- Hydrangeas are drawn by `js/flowers.js`. Add one anywhere with `<div class="hy" data-hy="lav|pink|mix" data-seed="3"></div>` and size or place it with CSS (see `.hy-*` at the end of `styles.css`). Change `data-seed` for a different arrangement.
- WhatsApp number: `js/config.js` (international format, no plus).

## إضافة موديل إلى المعرض
الأسهل: من صفحة `admin.html` (انظري worker-README.md). ما يلي للموديلات الأساسية داخل الكود:
1. ارفعي صورتين بصيغة webp: `g19.webp` (صورة البطاقة) و`g19-board.webp` (اللوحة الكاملة).
2. افتحي `models.js` وانسخي سطر موديل، ثم غيّري الرقم والاسم والتصنيف و`img: "g19"`.
3. القطع داخل `st` هي أقرب تصميم في الاستوديو (لزر «صمّمي شبهه»).
