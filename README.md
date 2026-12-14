# Ashish | Electrical Engineering

Edit the Skills filters, education results and NCC details in `src/data/academics.ts`. Each skill has a display name, icon identifier and colour. To rebuild the lightweight WebP icons from the Three.js geometry, run `node scripts/skill-icons.mjs` with Chrome installed. Education has its own `#education` link. The NCC section retains the `#experience` link.

The five original project miniatures live in `src/miniatures`. Hover to orbit, tap or press Enter to spin, use the left and right arrow keys to rotate, and press Escape to reset. One WebGL renderer is shared and released after 15 seconds idle. After changing the geometry, run `node scripts/posters.mjs` with Chrome installed to refresh the matching WebP stills before building.

Use Node 24 and PowerShell on Windows.

```powershell
npm.cmd ci
npm.cmd run dev
```

Edit src/data/content.ts for biography, contacts, projects, skills and internship interests. PROJECTS.md tracks missing evidence. The contact button opens the visitor's email client. Both résumé links download the supplied public/ashish-resume.pdf as ASHISH_CV.pdf. Update the version in profile.resume.url when replacing the file. The optional Chrome script below produces a separate ashish-resume-draft.pdf in the project root.

```powershell
node scripts/resume.mjs
npm.cmd run format
npm.cmd run lint
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4180
```

Run the audit from a second PowerShell window while the production preview is running.

```powershell
npx.cmd lighthouse http://127.0.0.1:4180/ --chrome-flags="--headless" --output=html --output-path=./mobile-report.html
```

## Deploy

Import the source directory as a new Vite project in Vercel or use the commands below. Vercel supplies the production hostname. For a custom domain set SITE_URL to the full HTTPS origin in project settings before building. Local builds use the preview origin unless overridden. The postbuild script creates the sitemap, canonical URL, social image URL and robots file.

```powershell
npx.cmd vercel login
npx.cmd vercel --prod
```

## Interaction and checks

The hero uses CSS perspective and the original photo. About uses four interactive stations with HTML controls. The WebGL scene loads on demand and follows pointer and scroll. Reduced motion, data saver and unsupported devices use a matching WebP with the same controls. Edit the text in src/data/content.ts. After changing the models, run `node scripts/grid-poster.mjs` to regenerate the fallback. Review LICENSES.md for credits.
