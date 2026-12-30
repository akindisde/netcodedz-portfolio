# NetCodeDZ portfolio

Static portfolio for GitHub Pages. It uses the locked-plates identity: ink, paper, one blue accent, Tektur SemiBold, and Outfit. Arabic uses El Messiri. The site has light and dark modes. Projects are grouped as Full stack web/mobile app, Networking services, and AI services. Demo sites are in `demos/`.

This folder is the complete public repository content. The site-admin tool is deliberately kept outside it, so neither uploading nor cloning this repository exposes the admin panel.

## Preview locally

From this folder:

```bash
python3 -m http.server 4174
```

Then open `http://127.0.0.1:4174/`.

## Host on GitHub Pages

The deployment is defined in `.github/workflows/pages.yml`. On every push to `main`, it builds `_site/` from an explicit allowlist of public files and deploys that artifact with GitHub Actions. GitHub Actions are pinned to full commit SHAs. Files outside the allowlist are never published, even if they are added to the repository later.

One-time setup:

1. Create an empty public repository on GitHub (for example `netcodedz-portfolio`). Do not add a README or `.gitignore` through GitHub.
2. Push this folder to `main` (recommended), or upload its contents to the repository root. Prefer git or GitHub Desktop for uploads: browser uploads can skip hidden files such as `.github/workflows/pages.yml` and `.nojekyll`.
3. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
4. Open the **Actions** tab, select **Deploy portfolio to GitHub Pages**, and wait for the run to finish, then visit the address shown there. If the first run already failed because Pages was not enabled yet, choose **Re-run all jobs** (or **Run workflow**) now that Pages is enabled.

The site address is `https://<owner>.github.io/<repository>/`. If the repository is named `<owner>.github.io`, the address is `https://<owner>.github.io/`. All links in the site are relative, so it works under the repository path.

## Update the site later

Edit the files locally in your repository folder, preview them, then commit and push to `main`:

```bash
git add -A
git commit -m "Update portfolio content"
git push
```

The workflow redeploys automatically. Content lives in `data/site.json`; commit and push that file the same way. A new image or screenshot must be added under `assets/` before `data/site.json` points to it.

Keep `data/site.json` free of private information: it is served publicly with the site.

## Before publishing content

- The rebrand proposal is still marked "under review"; finish the content review before making this public.
- French and Arabic copy should have a native review.
- Do not add a contact address, a TimeKeep repository, or team names until they are real and ready.
- Keep demo sites labelled as demos.
- Keep bootcamps off the public site.
