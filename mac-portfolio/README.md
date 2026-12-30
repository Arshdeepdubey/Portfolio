# Arshdeep Dubey — Portfolio

A static React portfolio presented as a retro Macintosh desktop. The app is designed for static hosting: its portfolio content is bundled with the site and its interactive UI state lives in the visitor's browser. There is no server-side application, database, account system, or shared mutable state.

## Stack

- React 19 and TypeScript 6
- Vite 8 for development and production builds
- `@sakun/system.css` plus `src/index.css` and component-level inline styles
- ESLint for linting
- GitHub Actions and GitHub Pages for deployment

Octokit is not used by the browser app or deployment workflow and is not a dependency. GitHub Actions deploys the built static files without calling the GitHub API from application code.

## Current features

- Desktop-style home page with an intro video, short introduction, impact bullets, contact details, and external profile links
- Four content windows: Portfolio, Resume, Newsletters, and Highlights
- Window open, close, minimize, and restore controls
- Spotlight-style folder filtering, exact-name opening, and a `projects` alias for Portfolio
- Responsive layout and static project, resume, article, and career-highlight content
- Video playback controls and an audio toggle

All four content views and most desktop behavior are implemented in `src/`. Content is currently hard-coded, so changing it requires editing source and deploying a new build.

## Project structure

```text
mac-portfolio/
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
├── eslint.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── public/
│   ├── 404.html
│   ├── capture.mp4
│   ├── favicon.svg
│   └── intro_video.mp4
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── App.test.tsx
    ├── index.css
    ├── assets/
    │   └── profile-photo.jpg
    └── components/
        ├── HighlightsContent.tsx
        ├── Icons.tsx
        ├── MacWindow.tsx
        ├── NewsletterContent.tsx
        ├── PortfolioContent.tsx
        └── ResumeContent.tsx
```

- `src/main.tsx` mounts React and imports the global styles.
- `src/App.tsx` owns desktop-level state, Spotlight search, video controls, folder definitions, and window visibility.
- `src/components/MacWindow.tsx` provides the shared window frame.
- The four `*Content.tsx` components render the content for each window.
- `src/index.css` contains the desktop layout and shared visual system.
- `public/` is copied into the production build; `src/assets/` is processed by Vite.
- `vite.config.ts` configures the React plugin and GitHub Pages base path.

## Development

```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

## Testing plan

Run the automated component tests with `npm test`. The suite uses Vitest, React Testing Library, `user-event`, and jsdom; ESLint remains a separate static check. Tests cover:

1. The four folder labels and their matching content windows render.
2. Spotlight filtering is case-insensitive; exact matches and the `projects` alias open the expected window; unmatched input shows the error.
3. Each window can close, minimize, and restore without losing its content.
4. Project and article links render with the expected destinations and safe new-tab attributes.
5. The audio control updates the video element's mute state.

The error-toast test uses fake timers only to keep the component's existing timeout from leaking between tests; it does not assert timing behavior. The audio test mocks the browser's media `play()` method rather than attempting real playback. A browser smoke check for the production build—especially at narrow viewport widths and under the configured Pages path—remains a follow-up.

## Making content easier to maintain

The current four windows are valid product sections; the maintainability issue is that their data is embedded in JSX components. A low-risk progression is:

1. Define TypeScript interfaces for projects, articles, experience, education, skills, awards, and highlights.
2. Move those arrays and records into `src/data/` modules, keeping the existing components focused on rendering.
3. Populate the data from the updated resume and review dates, titles, links, and claims before publishing.
4. If non-developers need editing without a code change, move the same schema to a static JSON source generated during deployment or a headless CMS. Keep secrets out of client code; do not put a GitHub token in the browser.
5. Add content validation and tests for required fields and external links.

For this portfolio's current scale, typed source data or generated static JSON preserves the simple static deployment. Browser memory is appropriate for ephemeral UI state, but it does not persist visitor edits across reloads or share edits with other users.

## Making the experience more engaging

Keep the retro desktop as the memorable wrapper while helping visitors understand where to go:

1. Make the intro video short, skippable, captioned, and optional; provide the same directions as visible text.
2. Add a clear first-screen path such as “Start with my impact,” “Explore projects,” and “View resume,” alongside a concise current role and location.
3. Turn the strongest verified resume metrics into a few scannable highlight cards, with links into the relevant experience or project details.
4. Make each project card explain the problem, your contribution, outcome, and stack; distinguish personal projects from work accomplishments.
5. Add subtle interaction cues and keyboard support for opening, closing, and restoring windows; preserve a simple direct route to resume and contact information.
6. Track basic aggregate engagement only if it answers a concrete question, and avoid adding analytics that slow or distract from the page.

## Deployment

The repository-root workflow `.github/workflows/deploy.yml` runs `npm ci`, tests, lint, and build for pushes and pull requests to `arsh-portfolio-setup`. It deploys `mac-portfolio/dist` to `gh-pages` only for pushes to that branch.

The configured Vite base path is `/portfolio/`. GitHub Pages paths are case-sensitive; verify the repository Pages URL has matching casing before publishing. If the canonical Pages URL is `/Portfolio/`, use `/Portfolio/` instead.
