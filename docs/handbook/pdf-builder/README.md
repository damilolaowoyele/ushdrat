# USHDRAT Application Handbook: PDF Build Pipeline

**Unified State Health Data Repository and Analytics Tool (USHDRAT)**  
*Reproducible PDF Compilation, Vector Graphics Rendering & CSS Paged Media System*

---

## 1. Overview

This directory (`docs/handbook/pdf-builder/`) contains the self-contained, reproducible compilation pipeline for generating the official **USHDRAT Comprehensive Application Handbook** master PDF (`docs/handbook/USHDRAT-Application-Handbook.pdf`).

The pipeline requires zero host LaTeX installations, operating via modern **HTML5, CSS Paged Media (`@page`), and Google Chrome Headless over Chrome DevTools Protocol (CDP)**.

### Pipeline Highlights
* **Deterministic Sequencing:** Assembles the 11 canonical handbook files (`README.md` and `01-part-1` through `10-part-10`) in exact curriculum sequence while excluding legacy drafts.
* **Vector Diagram Rendering:** All 23 Mermaid diagrams are rendered into razor-sharp scalable vector `<svg>` graphics using local `mermaid.min.js` prior to printing.
* **Mathematical Typography:** All 83 display and inline LaTeX math expressions are rendered into clean mathematical type using local `katex.min.js`.
* **Zero Network Dependency:** All JavaScript engines, KaTeX fonts, and stylesheet dependencies are stored locally inside `vendor/`, allowing offline, air-gapped PDF regeneration.
* **CDP Automation:** Uses Chrome's native `--remote-debugging-pipe` interface to execute `Page.printToPDF` with custom headers, footers, page numbering (`counter(page)`), and document outline bookmarks (`generateDocumentOutline: true`).

---

## 2. Directory Structure

```
docs/handbook/pdf-builder/
├── build-pdf.mjs             # Node.js master compilation script
├── handbook-print.css        # CSS Paged Media stylesheet (A4, typography, colors)
├── README.md                 # This pipeline documentation
├── package.json              # Local npm manifest (marked, pdf-lib)
├── node_modules/             # Local dependencies (marked, pdf-lib)
└── vendor/                   # Inlined client-side runtime engines
    ├── mermaid.min.js        # Mermaid 10.9.1 runtime
    ├── katex.min.js          # KaTeX 0.16.10 math engine
    ├── auto-render.min.js    # KaTeX DOM delimiter parser
    ├── katex.min.css         # KaTeX layout stylesheet
    └── fonts/                # 60 KaTeX mathematical webfonts (WOFF2/TTF)
```

---

## 3. One-Line PDF Regeneration Command

To regenerate the official PDF handbook from the canonical Markdown files at any time, run the following command from the repository root:

```bash
node docs/handbook/pdf-builder/build-pdf.mjs
```

### Execution Steps Performed by `build-pdf.mjs`:
1. Reads all 11 canonical Markdown files from `docs/handbook/`.
2. Rewrites all 57 cross-chapter markdown links into document-internal anchor hyperlinks (`#part-XX`, `#wf-XX`).
3. Generates the executive cover page, master table of contents, and list of figures/diagrams.
4. Renders markdown into HTML using `marked`, wrapping all 38 screenshot references in unbreakable `<figure class="screenshot-figure">` containers.
5. Inlines local Mermaid and KaTeX runtime libraries into `handbook-assembled.html`.
6. Spawns Google Chrome Headless with `--run-all-compositor-stages-before-draw`, `--virtual-time-budget=15000`, and `--generate-pdf-document-outline`, ensuring all client-side Mermaid vectors, KaTeX mathematical typography, and 38 screenshot images are fully rendered before printing.
7. Generates publication-grade A4 PDF output with margins, document outline bookmarks, running headers, and page numbering.
8. Writes the resulting master binary to `docs/handbook/USHDRAT-Application-Handbook.pdf`.
