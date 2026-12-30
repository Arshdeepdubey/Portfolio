# Arshdeep Dubey — Portfolio

A static, single-page portfolio with a retro Macintosh desktop interface. The application is in [`mac-portfolio/`](mac-portfolio/).

## Quick start

```bash
cd mac-portfolio
npm ci
npm run dev
```

Useful checks:

```bash
npm run lint
npm run build
npm run preview
```

See [`mac-portfolio/README.md`](mac-portfolio/README.md) for the architecture, implemented features, testing plan, and content roadmap.

## Deployment

The GitHub Actions workflow at `.github/workflows/deploy.yml` builds the app and deploys `mac-portfolio/dist` to the `gh-pages` branch when code is pushed to `arsh-portfolio-setup`. Pull requests to that branch run lint and build but do not deploy.

Vite's configured public base path is `/portfolio/`. GitHub Pages project URLs are path- and case-sensitive, so confirm that the published URL uses this exact casing before deployment.
