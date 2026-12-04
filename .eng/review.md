# Rastro site's review rules

Read by `/eng:review` and `/eng:work` (the `eng` plugin in the `onca-labs` marketplace). The
method is the plugin's; these are this repository's rules. They point at `AGENTS.md`,
`README.md` and `.ai/rules/doctrine.md` rather than restating them, where they can.

## Read first

- `AGENTS.md`, for any change: the GitHub Pages constraints and the conventions this checklist
  refers to.
- `README.md` → *SEO* and *Analytics contract* when the diff touches a page, metadata, a guide
  or a link.
- **Product claims**: the app repo (`../rastro`, its `docs/product.md` and PRD) is the source
  for what Rastro does. A claim on the landing, a guide, `/support` or `/privacy` that the app
  does not back is a finding.

## Issues

Open work is Linear, the **rastro** team, shared with the app: `feat/ras-12-…` or
`fix/ras-12-…` is RAS-12 (`get_issue` and `list_comments`). Older branches carry no id.

## Checklists

### Correctness
- **Absence read as a value**: every `?? ""`, `|| []` and optional chain. `BASE_PATH` is
  legitimately empty; `GTM_ID` empty means no GTM and no consent banner, and `/privacy` must
  follow it.
- **Both base paths**: the site is served at `/` on tryrastro.com and at `/rastro-site` on
  github.io. A plain `<img>`, `<source>` or metadata icon that skips `asset()`, or an absolute
  URL not built from `SITE_URL`, breaks one of them.
- **Static export**: no route handler without `export const dynamic = "force-static"`, and no
  server action, middleware, ISR, or `next.config` redirect or header (they fail or are ignored
  under `output: "export"`).
- Env reads and shared constants only in `src/lib/site.ts`.

### Security and privacy
- **Nothing reaches a third party before consent.** GTM renders only inside `ConsentManager`
  (`src/lib/consent.ts`). A new external script, stylesheet, font, image or embed host sends the
  visitor's IP: it needs consent or a self-hosted copy.
- **The privacy promises hold**: no accounts, offline, no patient data, no data collection,
  camera only for barcodes. A change to what the app or the site collects updates `/privacy` and
  `PRIVACY_EFFECTIVE` in the same commit.
- **The repo is public**: no secrets, signing material, private app-repo content or internal
  notes committed.

### Efficiency
- Image weight: screenshots stay compressed `.webp` at the size the README records; no image
  optimisation runs on Pages.
- A new client island or dependency on the landing page.

### Maintainability
- Tokens and CSS Modules only: no Tailwind, no colour outside `globals.css`, light only.
- Flattening nesting in TypeScript and React: early returns and guard clauses, `continue` in a
  loop, combined conditions, and a small extracted component or variable in place of a nested
  ternary in JSX.
- `any`, `enum`, `console.log`, dead code or a commented-out block.

### Contracts
- **SEO**: every page's metadata from `pageMetadata()` and JSON-LD from `pageGraph()`
  (`src/lib/seo.ts`); a new route is added to `src/app/seo.test.ts`. A new guide is an entry in
  `GUIDES` (`src/lib/guides.ts`), not a hand-made page.
- **Analytics**: the `download_click` and `contact_click` events and their `location` values,
  and the anchor ids the README lists, are unchanged, or GTM and the README change with them.
- Guide screenshots are real simulator captures, and numeric examples stay labelled as
  illustrative (README → *SEO*).

### Tests
- `seo.test.ts`, `seo-rendering.test.tsx` and `page.test.tsx` still assert the contracts rather
  than having been loosened to pass.
- A consent change is covered in `consent.test.ts` / `ConsentManager.test.tsx`.

### UI
- A change to what renders (a component, CSS, a font, copy, an image) is **seen running** at
  desktop (1280px) and phone (390px) width, in a real browser, every page it touches. Passing
  tests do not show how it looks. A UI change nobody has looked at is a **Should fix**.
- The reviewer looks too: another session's screenshots, or its word, are not evidence.
- Copy is plain and specific, with no em-dashes in user-facing copy (AGENTS.md → *Conventions*).

### Docs and repo hygiene
- `README.md` and `AGENTS.md` are updated in the same change when they describe what changed
  (a page, the analytics contract, a deploy setting).
- Closing keywords: `Fixes RAS-12` only on a PR that finishes the issue; `Part of RAS-12`
  otherwise. Never put a closing keyword next to an id you do not mean to close, in the body or
  a commit message, quoted or not. No new GitHub issues.

## Gate

`yarn lint && yarn typecheck && yarn test && yarn build`, in that order, from the worktree,
reporting what each printed. It is what `.github/workflows/deploy.yml` runs before publishing.
Do not stop at `yarn test`: `yarn build` is what proves the static export still succeeds.
Confirm Vitest's summary reports a non-zero number of tests, and that `out/` was written.

For a change that builds links or asset paths, also run the build with
`NEXT_PUBLIC_BASE_PATH=/rastro-site` and check the paths in `out/` carry the prefix.

A passing gate does not show how a page looks, or what requests it makes: see *UI*, and for a
privacy change, check the network panel on the pages it touches.

## Parallel review

*Security and privacy* and *Contracts*.

## Must fix

A third-party request before consent, a privacy promise the site or `/privacy` no longer keeps,
anything committed that a public repo must not hold, and a broken SEO or analytics contract.

## Work

Read by `/eng:work`.

- **Worktrees**: `../rastro-site-ras<N>` beside this checkout, on `fix/ras-<N>-<slug>` for a
  bug or `feat/ras-<N>-<slug>` for anything else. Never in a scratch or temp directory. A new
  worktree needs `corepack enable && yarn install` before the gate can run in it. No env file is
  needed.
- **Labels**: `needs-decision` when the issue can be read two ways; `blocked` when two review
  rounds leave a Must fix. Both exist on the rastro team; do not create others.
- **Approval**: a **High** or **Urgent** issue, or one labelled `spike`, waits for the user to
  approve its contract before any code. Everything else posts the contract and builds.
