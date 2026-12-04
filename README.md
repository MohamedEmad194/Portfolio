# Mohamed Emad Brkawy — Portfolio

Static personal portfolio (HTML / CSS / JS). No build step required.
Live at: https://mohamedemad-olive-phi-16.vercel.app/

## Run locally

Serve this folder with any static server:

```bash
# from inside this folder
npx --yes serve .
```

Then open the URL shown in the terminal (usually `http://localhost:3000`).

## Deploy to Vercel

- **If the project is connected to Git:** push these files to the connected repository — Vercel redeploys automatically.
- **If it was deployed by drag & drop:** go to [https://vercel.com/new](https://vercel.com/new), drop this folder, and pick the existing project (`mohamedemad-olive-phi-16`) so the same URL is updated.

No build command. Deploy this folder as-is.

## Contents

- `index.html` — page structure
- `styles.css` — layout and light/dark theme
- `script.js` — nav, theme toggle, scroll reveals, copy-email button
- `favicon.svg` + `apple-touch-icon.png` — tab / mobile icon
- `og-image.png` — preview image when the link is shared (WhatsApp / LinkedIn)
- `assets/mohamed-emad.png` — hero photo (original cutout)
- `assets/Mohamed-Emad-CV.pdf` — CV download file (current version, portfolio link points to this site)

Theme preference is saved in `localStorage` (`me-theme`). If nothing is saved, the site follows the system light/dark setting.

## Contact

The contact form is wired to Formspree: https://formspree.io/f/mvkrpngp — submissions arrive at mohamedemadbrkawy@gmail.com. It submits via JavaScript and shows an inline success / error message. Under the form there are also direct WhatsApp / Call / Copy Email buttons.
