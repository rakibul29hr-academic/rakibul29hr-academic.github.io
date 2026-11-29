# UML Diagram Masterclass

A static, interactive learning website for Sequence, Class, and Package diagrams. Built with HTML, CSS, and vanilla JavaScript; Mermaid is loaded from a CDN to render diagrams.

## Run locally
Open `index.html` in a modern browser. Internet access is needed for Mermaid and Google Fonts CDN resources. The site has no backend, build step, API key, or paid service.

## Deploy to GitHub Pages
1. Create a repository on GitHub (for example, `uml-masterclass`).
2. Upload `index.html`, `style.css`, `script.js`, and this `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then click **Save**.
6. Wait for the deployment status and open the published Pages URL.

The project uses relative references to `style.css` and `script.js` and is compatible with project pages.

## Features
- Three diagram lessons with Theory, Diagram lab, and Real-world sections.
- Progressive examples and explanatory notes.
- Mermaid diagrams with source display/copy, zoom, and SVG download.
- Lesson completion progress saved in browser `localStorage`.
- Responsive sidebar and mobile navigation.
- References to OMG UML 2.5.1 and notation guides.

## Learning source
The uploaded PDF `Software Modeling – UML` (48-slide lecture deck) contributes class compartments, association/multiplicity/roles, reflexive and directional associations, aggregation/composition, generalization/interfaces, sequence interactions, alternatives/loops, and package dependencies. It cites Lethbridge & Laganière (2005). This site expands these into a broader beginner tutorial and adds examples.

## References
- [OMG UML 2.5.1 formal specification](https://www.omg.org/spec/UML/2.5.1/PDF)
- [OMG UML specification page](https://www.omg.org/spec/UML/2.5.1/About-UML)
- [UML Diagrams: Sequence diagrams](https://www.uml-diagrams.org/sequence-diagrams.html)
- [UML Diagrams: Class diagrams](https://www.uml-diagrams.org/class-diagrams-overview.html)
- [UML Diagrams: Package diagrams](https://www.uml-diagrams.org/package-diagrams-reference.html)
- [Mermaid sequence syntax](https://mermaid.js.org/syntax/sequenceDiagram.html)
- [Mermaid class syntax](https://mermaid.js.org/syntax/classDiagram.html)
