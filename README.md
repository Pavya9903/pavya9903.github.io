# Pavan Thorat | Generative AI portfolio

A responsive React site built with Vite, TypeScript and Tailwind CSS. The production build is static. The site serves its fonts, illustration and downloadable résumé locally. The theme preference is stored in the browser. There is no analytics service or contact database.

## Local development

Use Node.js 24 and npm. Run these commands in the repository root.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The development server generates the résumé on demand.

## Compare the designs locally

Run `npm run dev` and open [the design comparison](http://127.0.0.1:5173/compare.html) on the development server. If Vite chooses another port, use that port instead. Click a preview to explore it, then use the bottom bar to switch styles or collapse the controls. Each design remembers its own light or dark preference.

Set `design` in [src/portfolio.ts](src/portfolio.ts) to `ember`, `orbit` or `studio` to select the default. The production build uses the configured design and excludes the comparison page and picker.

## Edit the portfolio

Update [src/portfolio.ts](src/portfolio.ts) to change the public profile, links, case studies, diagram steps, skills, employment history, education and SEO text. The build uses the same data to create the résumé. Edit the data and rebuild instead of editing files in `dist/`.

- Confirm the LinkedIn URL and GitHub handle before release. Leave `links.email` empty to keep the contact section limited to social profiles. An address added here also appears in the public PDF.
- Keep private résumés, phone numbers, customer names, internal project names and credentials outside this repository. Vite copies the contents of `public/` into every build.
- Each case study uses four ordered steps for its diagram. Reuse the icon keys in [src/App.tsx](src/App.tsx). The diagrams summarize the public workflow and omit infrastructure and client details.
- For a project with several workflows, set its overview `label` and add entries to `workflows`. Each tab has a challenge, four diagram steps, validation notes and tags. Use `resumeDetail` for a shorter PDF summary.
- The PDF layout in [scripts/resume.ts](scripts/resume.ts) targets one page. The build checks available vertical space. Review the rendered download after changing content.
- The two hero images are ready to use. To regenerate them after editing the procedural artwork, run `node scripts/art.mjs`.

## RAG animation

The Projects page shows FinAssist and its DocSearch, Text-to-SQL and LangGraph workflows. The FinAssist overview and the three main workflow tabs provide scripted architecture demos with fictional data. Visitors can run a demo or select its steps individually. The Orbit preview has a separate five-stage RAG animation. Edit the examples in [src/portfolio.ts](src/portfolio.ts). All examples run locally in the browser without model requests.

## Live PDF Q&A

In Ask Pavan AI, choose **Upload a PDF** to try the browser-local demo. Use the fictional sample or choose a text-based PDF up to 8 MB and 30 pages. PDF.js extracts passages and page numbers. The demo builds sparse term vectors, retrieves candidates, reranks sentences, and returns excerpts with page references. Optional local AI drafting downloads a quantized FLAN-T5 model and runs it in a browser worker. The PDF, questions, and excerpts stay in the browser. The demo shows the ranked excerpts if the model is unavailable or the draft does not match the retrieved evidence.

## Test and preview

Install the Playwright browser once. On a clean Linux runner, add `--with-deps` to the install command.

```sh
npx playwright install chromium --only-shell
npm run build
npm test
npm run preview -- --host 127.0.0.1 --port 4173
```

Open [the local production preview](http://127.0.0.1:4173/). The build checks TypeScript and writes the website and PDF to `dist/`. Tests launch an independent preview on port 4189, so build again before testing edits. Playwright covers desktop and mobile Chromium, navigation, both themes, case studies, chatbot behavior, architecture demos, and the résumé download. Axe checks Home, a case study, and the chatbot.

## Update the live GitHub Pages site

[The public portfolio](https://pavya9903.github.io/) is served from the root of `main` in [Pavya9903/pavya9903.github.io](https://github.com/Pavya9903/pavya9903.github.io). That branch contains the compiled website and `.nojekyll`. The editable React project is published separately on the `source` branch.

The desktop sidebar and mobile menu switch views using URL fragments such as `#projects` and `#about`. The Ask Pavan AI page follows Skills and offers portfolio chat and PDF Q&A. The floating launcher opens portfolio chat on the other pages. Portfolio chat uses public site data and keeps the conversation in memory as visitors switch views. Case studies and FinAssist workflows have direct links.

1. Edit `src/portfolio.ts`, then run `npm run build` and `npm test`. Check the local preview and PDF.
2. In a separate, up-to-date checkout of the public repository, copy the **contents** of `dist/` into the repository root. Keep `.nojekyll` and remove obsolete generated assets. Review the diff before publishing.
3. Commit and push to `main`. Pages automatically publishes that branch. Check the public homepage and résumé after the deployment finishes.

## Optional migration to GitHub Actions

[The GitHub Pages workflow](.github/workflows/pages.yml) runs manually. A push alone does not trigger it.

1. Review the local site, contact links and downloaded résumé. Confirm the content is approved for public release.
2. Commit the source, workflow and npm lockfile to the default branch of the intended GitHub repository. Leave `dist/`, `node_modules/` and private files out of Git.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the source.
4. Open **Actions → Publish portfolio to GitHub Pages → Run workflow**. Select the reviewed branch and start the workflow.
5. The build job runs a clean install, type check, production build and tests. The deploy job publishes only the contents of `dist/`. Open the deployment URL in the run summary and check the illustration, links and PDF.

Vite uses relative URLs for both user sites and project sites under a repository path. Repeat the manual workflow for each approved update. See [GitHub’s Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) for environment protection and permissions.
