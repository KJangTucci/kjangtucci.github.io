# Maintaining the website

How Jin Jang-Tucci’s personal website is built, published, and updated. The live site is **https://kjangtucci.github.io/**, published from the `KJangTucci/kjangtucci.github.io` repository. (The README is intentionally empty.)

## Preview locally

Open `docs/index.html` in a browser for a quick look; search, filters, citation copying, and BibTeX export work without installing anything. For the closest match to the published site (including the mobile menu and the email link, which need JavaScript served over http), run a local server and open http://localhost:8000:

```sh
python -m http.server 8000 --directory docs
```

(`npm run preview` does the same with `python3`, which may not exist on Windows.)

## Photos, links, and email

- Photos: the homepage uses the headshot `src/assets/images/headshot.webp` (`headshot` in `data/profile.json`); the About page uses the landscape photo `src/assets/images/alaska-2025.jpg` (`photo`, `photoAlt`, `photoCaption`). To change either, replace the file and update those fields.
- Profile links live in `links` in `data/profile.json`. LinkedIn, Google Scholar, ORCID, and email are set; GitHub appears once you add its URL.
- The email is stored as separate `user` and `domain` parts and shown only on the contact page, where `site.js` assembles it in the browser, so the plain address never appears in the HTML. `npm test` fails if any built page contains a plain address or `mailto:`.
- `CONTENT_REVIEW.md` records content decisions and open items.

## How it is published

GitHub Pages is set to **GitHub Actions** (repository **Settings → Pages → Source**). Every push to `main` runs the **Build and publish website** workflow (`.github/workflows/pages.yml`): it rebuilds the site from the data files, runs the tests, and deploys `docs/`. A failing test stops the deploy, so the live site keeps its last good version. Pull requests run the same build and tests (`validate.yml`) without deploying.

- Check progress in the repository’s **Actions** tab; a deploy takes a minute or two.
- To redeploy without a change: **Actions → Build and publish website → Run workflow**.
- The workflow supplies the site address, which enables canonical URLs and the RSS feed (`feed.xml`). For a custom domain, add it in **Settings → Pages** and set `siteUrl` in `data/profile.json`.
- No paid plan is needed while the repository is public.

Official documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Maintain the content

The editable data and templates are the source of truth. The `docs/` folder is the built output; don't hand-edit it.

| Change | File |
| --- | --- |
| Name, headline, affiliations, contact links, bio | `data/profile.json` |
| Add or edit a publication | `data/publications.json` |
| Add or edit a project | `data/projects.json` |
| Add or edit a tool (Tools page) | `data/tools.json` |
| Courses, workshops and talks | `data/education-speaking.json` |
| Writing, announcements and media | `data/updates.json` |
| Theme and layout | `src/assets/site.css` |
| Search, filters, citations and export | `src/assets/site.js` |
| Page templates and generation | `build.mjs` |

For local editing, use Node.js 18 or later. No npm package installation is required.

```sh
npm run build
npm test
npm run preview
```

You can also edit the JSON files directly on GitHub; the workflow rebuilds the whole site on commit. The checked-in `docs/` folder is a local preview snapshot; the workflow publishes freshly built output.

### Add a publication

Duplicate a record in `data/publications.json`. Keep each `id` unique, lowercase, hyphenated. Fields include:

- `authors`: names in APA form with initials (e.g. `Jang-Tucci, K.`), used for the APA citation; use the exact historical author names.
- `fullAuthors`: the same people as full names in the same order (e.g. `Kyoungjin Jang-Tucci`), shown on cards and detail pages and used in BibTeX and citation metadata. Write an unknown first name as initials (`B. Yoo`).
- `year`: integer or null when in press.
- `type`, `topic`, `language`, `status`: consistent categories used by the filters.
- `venue`, `volume`, `issue`, `pages`, `date`, `detail`.
- `doi` or `url`: source link; leave unset if unavailable.
- `abstract`: optional; plain text, or for a structured abstract a list of sections such as `[{"label": "Background", "text": "…"}]`, shown with bold labels. Published only when provided and appropriate.
- `keywords`: optional array of search terms.
- `method`: optional search/filter label.
- `pdf`: optional URL, or a file you have permission to share placed in `src/assets/documents/` (create the folder) and referenced as `assets/documents/…`.

The homepage automatically shows the four most recent published records (by year, then `date`); there is no featured flag.

The build produces a detail page, citation metadata, an APA-style plain-text citation, individual BibTeX, and a searchable bibliography automatically. Citations are generated from available metadata and should be checked before scholarly use.

### Add a project

Duplicate a record in `data/projects.json`. Its `publications` array contains existing publication IDs and its optional `workshops` array contains workshop IDs from `data/education-speaking.json`; both are listed on the project page. Set `current: true` to show it under Current projects and on the homepage (array order is display order). Optional fields: `url` with `urlLabel` for a website button, and `team` for a Project team list. Add public descriptions and links only.

### Linked organization names

`orgLinks` near the top of `build.mjs` maps names (Strada Education Foundation, Networks and Cultural Assets Project, College Internship Study, Educational Policy Studies) to their websites. The first mention of each in running text (biography, affiliations, project periods and overviews, tool summaries, course institutions, workshop venues, update summaries) becomes a link; titles and citations are left as written. Add a pair there to link another name.

### Links to other websites

The build adds `target="_blank" rel="noopener noreferrer"` and a screen-reader note ("opens in a new tab") to every link that starts with `http://` or `https://`, so they open in a new tab. Internal links and the email link are unchanged. `npm test` fails if an external link is missing this.

### Add a tool

Append a record to `data/tools.json`; each one becomes a section on the Tools page (`tools.html`), in array order. Fields: `id`, `title`, `type` (e.g. Research methods handbook), `summary`, and optionally `subtitle`, `features` (bullet list), `updated`, `license`, `url` with `urlLabel`, `tags`, `project` (a project ID), `publications` (publication IDs), and `workshops` (workshop IDs). The build stops with an error if an ID does not exist.

### Add an announcement or article

Append a record to `data/updates.json`. Use ISO date formats (`2026-12-26`, `2026-12`, or `2026` when only that precision is known). Example:

```json
{
  "id": "new-workshop",
  "date": "2027-03-15",
  "type": "Presentation",
  "title": "Workshop on career development",
  "summary": "A brief description of the event.",
  "url": "https://example.org/event"
}
```

Optional `publication` links an update to a publication ID. Add `body` as an array of text paragraphs to generate a standalone article page, instead of linking to an external source.

### Add teaching and speaking records

Use the arrays in `data/education-speaking.json` (each workshop has an `id`, used by projects, tools, and the homepage links): `workshops`, `talks`, and `courses` (shown in that order, after the speaking and workshop inquiries box). Workshop sessions are date and venue pairs. Conference talks and invited talks are searchable by title, presenter, topic, type, and year.

## Repository layout

```text
.github/workflows/    Publishing (pages.yml) and pull-request checks (validate.yml)
data/                 Editable site content
src/assets/           Theme, JavaScript and images
tests/                Static link, email, new-tab and browser-logic checks
build.mjs             Dependency-free static page builder
docs/                 Built pages and assets (generated; don’t edit by hand)
MAINTENANCE.md        This guide
CONTENT_REVIEW.md     Content decisions and open items
README.md             Intentionally empty
```

## Validation

`npm test` checks page structure, internal links, publication and citation pages, that no page exposes an email address, that every external link opens in a new tab, and the search, filter, and BibTeX logic with simulated page controls. The build itself stops on unknown publication, workshop, or project IDs. Pages were checked in a browser at desktop and mobile sizes during development; a formal accessibility audit has not been done.
