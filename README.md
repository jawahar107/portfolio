# Jawahar V — Portfolio

A static portfolio site (HTML + CSS + vanilla JS, no build step).

## Files
- `index.html` — page content
- `style.css` — styles (dark theme, responsive)
- `script.js` — mobile menu, scroll reveals, stat counters, terminal typing effect
- `Jawahar_Resume.pdf` — résumé linked from the "Download résumé" buttons

## Run locally
Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Deploy (GitHub Pages)
1. Create a repo, e.g. `jawahar107.github.io`, and push these files to `main`.
2. Repo → Settings → Pages → Source: `main` / root.
3. Your site goes live at `https://jawahar107.github.io`.

Netlify or Vercel also work: drag-and-drop this folder, no config needed.

## Editing
- Project GitHub links currently point to your profile — swap in each repo URL in `index.html` (search for `View on GitHub`).
- Colors live at the top of `style.css` (`--accent` is the lime highlight).
