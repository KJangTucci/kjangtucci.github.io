# Jin Jang-Tucci | personal website

A responsive, editorial research portfolio designed for GitHub Pages. The site uses warm ivory, forest green, muted sage, and warm sand, with serif headings and a clean, accessible layout.

## Preview immediately

Unzip the repository and double-click `docs/index.html`. The HTML pages, search and filters, publication citation copying, and BibTeX export work without installing a package. For the closest match to the published site, run the local server:

```sh
npm run preview
```

Open http://localhost:8000. This command uses Python 3; it is optional.

## First-time setup checklist

1. Review `CONTENT_REVIEW.md`, especially current affiliations and publication status.
2. Photos: the homepage uses the headshot `src/assets/images/headshot.webp` (`headshot` in `data/profile.json`); the About page uses the landscape photo `src/assets/images/alaska-2025.jpg` (`photo`, `photoAlt`, `photoCaption`). To change either, replace the file and update those fields.
3. Fill in any additional professional links in `data/profile.json` (GitHub). LinkedIn, Google Scholar, ORCID, and the Strada email address are already included. The email is stored as `user` and `domain` parts and shown only on the contact page, assembled by `site.js` so the plain address never appears in the HTML.
4. Optionally add abstracts, verified source links, public slide decks, and permitted full-text PDFs.

## Publish on GitHub Pages (recommended)

1. Create a GitHub repository. A user-site repository named **YOUR-USERNAME.github.io** gives the simplest URL; a project-site repository with another name also works.
2. Upload the contents of this directory (including hidden `.github/` and `.gitignore`) to the repository's `main` branch. Do not upload the zip inside the repository.
3. In GitHub, open **Settings > Pages**. Under Build and deployment, set Source to **GitHub Actions**.
4. Open the Actions tab, select **Build and publish website**, and run it manually on `main` if it has not already run. The included workflow builds the site, runs the checks, and deploys the generated `docs/` directory.
5. Open the published URL displayed in Settings > Pages. No server, API key, paid service, or database is required.
6. If using a custom domain, configure it in Settings > Pages and update `siteUrl` in `data/profile.json` if needed. Otherwise the deployment workflow supplies the Pages base URL automatically, enabling canonical URLs and the updates RSS feed.

Alternative: you can use **Deploy from a branch > main > /docs** with the prebuilt static files. In that mode, build locally after every content edit and commit the updated `docs/` folder; remove or disable the Pages workflow to avoid conflicting deployment methods.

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

In GitHub Actions deployment mode, you can edit JSON directly on GitHub and the workflow will rebuild the entire site. The checked-in docs folder is a convenient preview snapshot; the workflow publishes regenerated output.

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
- `pdf`: optional URL or local file under `assets/documents/` that you have permission to share.
- `featured`: true to display on the homepage. Keep only 3-5 featured works.

The build produces a detail page, citation metadata, an APA-style plain-text citation, individual BibTeX, and a searchable bibliography automatically. Citations are generated from available metadata and should be checked before scholarly use.

### Add a project

Duplicate a record in `data/projects.json`. Its `publications` array contains existing publication IDs and its optional `workshops` array contains workshop IDs from `data/education-speaking.json`; both are listed on the project page. Set `current: true` to show it under Current projects and on the homepage (array order is display order). Optional fields: `url` with `urlLabel` for a website button, and `team` for a Project team list. Add public descriptions and links only.

### Linked organization names

`orgLinks` near the top of `build.mjs` maps names (Strada Education Foundation, Networks and Cultural Assets Project, College Internship Study, Educational Policy Studies) to their websites. The first mention of each in running text (biography, affiliations, project periods and overviews, course institutions, workshop venues, update summaries) becomes a link; titles and citations are left as written. Add a pair there to link another name.

### Links to other websites

The build adds `target="_blank" rel="noopener noreferrer"` and a screen-reader note ("opens in a new tab") to every link that starts with `http://` or `https://`, so they open in a new tab. Internal links and the email link are unchanged. `npm test` fails if an external link is missing this.

### Add a tool

Append a record to `data/tools.json`; each one becomes a section on the Tools page (`tools.html`), in array order. Fields: `id`, `title`, `type` (e.g. Research methods handbook), `summary`, and optionally `subtitle`, `features` (bullet list), `updated`, `url` with `urlLabel`, `tags`, `project` (a project ID), `publications` (publication IDs), and `workshops` (workshop IDs). The build stops with an error if an ID does not exist.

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

Use the arrays in `data/education-speaking.json`: `workshops`, `talks`, and `courses` (shown in that order, after the speaking and workshop inquiries box). Workshop sessions are date and venue pairs. Conference talks and invited talks are searchable by title, presenter, topic, type, and year.

## Repository layout

```text
.github/workflows/    GitHub Pages deployment and validation
data/                 Editable site content
src/assets/           Theme, JavaScript and images
tests/                Static link and browser-logic unit checks
build.mjs             Dependency-free static page builder
docs/                 Ready-to-host pages and assets
README.md             Setup and maintenance guide
CONTENT_REVIEW.md     Initial-content assumptions and review checklist
```

## Validation

The build and automated checks validate page generation, publication IDs, internal document links, citation pages, and the filter and BibTeX logic with simulated DOM controls. The site is designed with responsive breakpoints, keyboard focus indicators, reduced-motion support, and useful content even with JavaScript disabled. A live full-browser visual and accessibility audit remains to be done before final publication.
