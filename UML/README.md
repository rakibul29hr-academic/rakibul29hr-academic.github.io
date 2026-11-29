# UML Diagram Masterclass

An interactive, beginner-friendly tutorial website on three UML diagrams:
**Sequence**, **Class** and **Package** diagrams. Each diagram has three lessons
(**Theory**, **Diagram** with progressively harder examples, and **Real-World Example**),
plus a Start Here page and a References page.

It is a plain static site: HTML + CSS + vanilla JavaScript. There is no backend,
no database, no build step, no API keys and nothing to install.

## Project structure

```
index.html            all lesson content (semantic HTML, one <section> per lesson)
style.css             layout, theme, callout boxes, diagram cards, responsive rules
script.js             navigation, progress tracking, Mermaid rendering, zoom/copy/download
diagrams.js           custom SVG renderer + specs for UML package diagrams
assets/
  mermaid.min.js      local copy of Mermaid 11.4.1 (used only if the CDN is unreachable)
README.md             this file
```

## How the diagrams are drawn

| Diagram type | Renderer | Why |
|---|---|---|
| Sequence, Class | [Mermaid](https://mermaid.js.org) 11.4.1 (CDN, with local fallback in `assets/`) | Mermaid supports these UML types well |
| Package | Custom SVG (`diagrams.js`) | Mermaid has no package-diagram type, so these are drawn with real UML notation: folder-tab packages, dashed dependency arrows with open arrowheads, `«import»` / `«access»` / `«merge»` keywords |

Every diagram card offers **zoom in/out/fit**, **copy source**, **download SVG**,
**download PNG**, and a collapsible **source** view.

Known Mermaid limitation (also noted in the site): Mermaid does not underline
object names in sequence diagrams and draws some notations slightly differently
from the OMG specification. The lessons say so wherever it matters.

## Run it locally

Just open `index.html` in a browser. If you prefer a local server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. **Create a repository.** On GitHub click **New repository**, give it a name
   (for example `uml-masterclass`), choose **Public**, and click **Create repository**.
2. **Upload the files.** Click **Add file → Upload files**, drag in **the contents of this
   folder** (`index.html`, `style.css`, `script.js`, `diagrams.js`, `README.md` and the
   `assets` folder). `index.html` must be at the **root** of the repository, not inside a
   subfolder. Click **Commit changes**.
   (Command line alternative: `git init`, `git add .`, `git commit -m "UML site"`,
   `git branch -M main`, `git remote add origin <your-repo-url>`, `git push -u origin main`.)
3. **Open Settings.** In the repository, click the **Settings** tab.
4. **Go to Pages.** In the left sidebar choose **Pages** (under *Code and automation*).
5. **Select the source.** Under **Build and deployment → Source** choose
   **Deploy from a branch**. Under **Branch** select `main` and the folder **`/ (root)`**,
   then click **Save**.
6. **Visit the site.** After a minute or two the page shows
   *"Your site is live at https://&lt;your-username&gt;.github.io/&lt;repository-name&gt;/"*.
   Open that link and share it with students.

All paths in the project are relative, so it works both at a project URL
(`https://user.github.io/uml-masterclass/`) and at a custom domain. Lesson links use
URL hashes (`#class-theory`), so no server rewrites are needed and any lesson can be
bookmarked or shared.

## Troubleshooting

- **Page is blank or shows 404:** `index.html` is probably not at the repository root,
  or Pages is not yet set to the `main` branch / `/ (root)`. Wait a minute and refresh.
- **Diagrams show "could not be loaded":** Mermaid failed to load from both the CDN and
  `assets/mermaid.min.js`. Make sure the `assets` folder was uploaded.
- **Changes do not appear:** hard-refresh (Ctrl/Cmd + Shift + R); Pages can take a minute
  to rebuild.
- **PNG download is blocked:** use **Download SVG** instead (some browsers restrict
  canvas export).

## Features

- Three primary tabs and three internal sections per diagram, with a breadcrumb
  ("You are here") and colour-coded active state.
- Sidebar navigation, per-lesson completion tracking (saved in `localStorage`, safe if
  storage is unavailable), Previous / Next buttons, back-to-top button, mobile menu.
- Callout boxes for definitions, why-it-matters, examples, warnings and notes;
  expandable explanations; hover/focus tooltips for UML terms.
- Accessible: keyboard focus styles, ARIA tab state, reduced-motion support.

## Sources

The course follows the supplied lecture slides (*Software Modeling – UML*, based on
Lethbridge & Laganière, *Object-Oriented Software Engineering*) and cross-checks notation
against the OMG UML specification and other references. The full list with links is on
the site's **References & Further Reading** page.

## Licence

Use and adapt freely for teaching. Mermaid is MIT-licensed; see
<https://github.com/mermaid-js/mermaid>.
