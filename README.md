# Italian Vocab Saver — Edge Extension

## What it does
- Select any word on a webpage → right-click → "Add to Italian vocab"
- The background script translates it (Italian → English) via the free
  MyMemory API and saves it to `chrome.storage.local`
- Click the toolbar icon to see your saved words, search them, delete
  entries, and export/import them as a `.txt` file

## Folder structure
```
italian-vocab-extension/
├── extension/          ← this is the folder you load into Edge
│   ├── manifest.json
│   ├── background.js
│   ├── icons/
│   └── popup/           ← built React app goes here (generated)
└── popup-src/           ← React + Vite source for the popup UI
    ├── src/App.jsx
    ├── src/App.css
    ├── src/main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 1. Build the popup
The popup UI is a React app built with Vite. Build it once (and again any
time you change `popup-src`):

```bash
cd popup-src
npm install
npm run build
```

This outputs the built files straight into `extension/popup/`, which is
where `manifest.json` expects them (`vite.config.js` is already configured
with `outDir: "../extension/popup"`).

## 2. Load the extension in Edge
1. Open `edge://extensions`
2. Turn on **Developer mode** (bottom-left toggle)
3. Click **Load unpacked**
4. Select the `extension/` folder (not the whole project folder)
5. The extension icon should appear in your toolbar

## 3. Try it
1. Go to any Italian article or webpage
2. Select a word, e.g. "impegnata"
3. Right-click → **Add to Italian vocab**
4. You'll get a small notification once it's saved
5. Click the toolbar icon to see your list, search it, or export it

## Notes / things you may want to extend later
- **Translation API**: MyMemory is free and needs no API key, but it rate-limits
  anonymous requests (~5,000 words/day, fewer per request without an email
  param). If you hit limits, you can add `&de=youremail@example.com` to the
  URL in `background.js` for a higher allowance, or swap in LibreTranslate /
  DeepL later — the `translateWord()` function is isolated so it's a one-line
  swap.
- **Storage**: currently only in `chrome.storage.local` on your machine.
  Export/import via `.txt` is your manual backup/sync mechanism. If you ever
  want automatic sync across devices, `chrome.storage.sync` is a drop-in
  replacement (with a much smaller storage quota).
- **Reload after changes**: after editing `background.js` or `manifest.json`,
  go to `edge://extensions` and click the refresh icon on the extension card.
  After editing the popup, re-run `npm run build`.
- **Selection on some sites**: sites that intercept text selection (rare) may
  block the context menu; this covers the vast majority of news/blog/forum
  pages.
