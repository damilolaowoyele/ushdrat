import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { marked } from 'marked';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const handbookDir = path.resolve(__dirname, '..');
const outputPdfPath = path.resolve(handbookDir, 'USHDRAT-Application-Handbook.pdf');
const intermediateHtmlPath = path.resolve(__dirname, 'handbook-assembled.html');

console.log('=== USHDRAT APPLICATION HANDBOOK: PDF COMPILER ===');
console.log('Handbook Root Directory:', handbookDir);
console.log('Output PDF Path:        ', outputPdfPath);

const canonicalFiles = [
  { file: 'README.md', isFrontMatter: true },
  { file: '01-part-1-understanding-ushdrat.md', partNum: 1, id: 'part-01', eyebrow: 'PART I OF X — SYSTEM VISION & HEALTH-INFORMATICS PRIMER' },
  { file: '02-part-2-orientation-and-functional-map.md', partNum: 2, id: 'part-02', eyebrow: 'PART II OF X — APPLICATION ORIENTATION & FUNCTIONAL INVENTORY' },
  { file: '03-part-3-step-by-step-user-guide.md', partNum: 3, id: 'part-03', eyebrow: 'PART III OF X — STEP-BY-STEP USER & OPERATIONAL GUIDE (17 WORKFLOWS)' },
  { file: '04-part-4-data-management-and-ingestion.md', partNum: 4, id: 'part-04', eyebrow: 'PART IV OF X — DATA MANAGEMENT & COLUMNAR INGESTION EXPLAINED' },
  { file: '05-part-5-external-integration-harmonisation.md', partNum: 5, id: 'part-05', eyebrow: 'PART V OF X — EXTERNAL DATA INTEGRATION & HEALTH-DATA HARMONISATION' },
  { file: '06-part-6-analytics-indicators-reporting.md', partNum: 6, id: 'part-06', eyebrow: 'PART VI OF X — ANALYTICS, INDICATORS & EXECUTIVE REPORTING' },
  { file: '07-part-7-scheduling-jobs-administration.md', partNum: 7, id: 'part-07', eyebrow: 'PART VII OF X — SCHEDULING, JOBS & PLATFORM ADMINISTRATION' },
  { file: '08-part-8-technical-architecture-explained.md', partNum: 8, id: 'part-08', eyebrow: 'PART VIII OF X — TECHNICAL ARCHITECTURE EXPLAINED IN PLAIN ENGLISH' },
  { file: '09-part-9-troubleshooting-and-reference.md', partNum: 9, id: 'part-09', eyebrow: 'PART IX OF X — TROUBLESHOOTING & PRACTICAL OPERATIONAL REFERENCE' },
  { file: '10-part-10-glossary-and-visual-workflows.md', partNum: 10, id: 'part-10', eyebrow: 'PART X OF X — GLOSSARY & END-TO-END VISUAL WORKFLOW REFERENCES' }
];

// Configure marked renderer
const renderer = new marked.Renderer();

// Custom code block renderer to handle Mermaid
renderer.code = function({ text, lang }) {
  if (lang === 'mermaid') {
    return `<div class="mermaid-container"><div class="mermaid">${text}</div></div>`;
  }
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<pre><code class="language-${lang || 'text'}">${escaped}</code></pre>`;
};

// Custom image renderer to wrap screenshots in figures
renderer.image = function({ href, title, text }) {
  let imgPath = href.trim();
  if (imgPath.startsWith('./')) {
    imgPath = imgPath.substring(2);
  }
  const absoluteImgPath = path.resolve(handbookDir, imgPath);
  const isMobile = imgPath.includes('mobile');
  const imgClass = isMobile ? 'screenshot-mobile' : 'screenshot-desktop';
  const fileUrl = 'file://' + absoluteImgPath;

  return `<figure class="screenshot-figure"><img src="${fileUrl}" class="${imgClass}" alt="${text || ''}" />${text ? `<figcaption class="screenshot-caption">${text}</figcaption>` : ''}</figure>`;
};

marked.setOptions({
  renderer,
  gfm: true,
  breaks: false
});

// Helper to slugify heading titles for anchors
function slugify(text) {
  return text.toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-');
}

// Read and assemble all documents
console.log('\nReading and preprocessing canonical markdown files...');

let assembledHtmlSections = [];
let tocEntries = [];
let figuresList = [];
let diagramsList = [];

// 1. Process Parts 1 through 10 first to extract TOC and Figures
for (const item of canonicalFiles) {
  const filePath = path.join(handbookDir, item.file);
  let content = fs.readFileSync(filePath, 'utf-8');

  // Extract headings for TOC
  const headingRegex = /^(#{1,3})\s+(.+)$/gm;
  let match;
  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length;
    const title = match[2].trim();
    const anchor = slugify(title);
    if (item.isFrontMatter) {
      if (level <= 2 && !title.includes('Directory') && !title.includes('Welcome')) {
        tocEntries.push({ level, title, anchor, part: 'Front Matter' });
      }
    } else {
      tocEntries.push({ level, title, anchor, part: `Part ${item.partNum}` });
    }
  }

  // Extract Figures
  const figRegex = /!\[(.*?)\]\((.*?)\)(?:\s*\n\*(Figure\s+[\d.]+:[^*]+)\*)?/g;
  let figMatch;
  while ((figMatch = figRegex.exec(content)) !== null) {
    const alt = figMatch[1];
    const caption = figMatch[3] || alt;
    figuresList.push({ caption, part: item.partNum ? `Part ${item.partNum}` : 'Front Matter' });
  }

  // Extract Diagrams
  const diagRegex = /```mermaid\s*\n([\s\S]*?)```(?:\s*\n\*(Figure\s+[\d.]+:[^*]+)\*)?/g;
  let diagMatch;
  while ((diagMatch = diagRegex.exec(content)) !== null) {
    const caption = diagMatch[2] || 'Architectural Workflow Diagram';
    diagramsList.push({ caption, part: item.partNum ? `Part ${item.partNum}` : 'Front Matter' });
  }
}

console.log(`Extracted ${tocEntries.length} TOC sections, ${figuresList.length} Figures, and ${diagramsList.length} Diagrams.`);

// 2. Build HTML for each file
for (const item of canonicalFiles) {
  const filePath = path.join(handbookDir, item.file);
  let content = fs.readFileSync(filePath, 'utf-8');

  // Rewrite cross-chapter links
  for (let p = 1; p <= 10; p++) {
    const numPad = String(p).padStart(2, '0');
    const targetFileRegex = new RegExp(`\\.\\/${numPad}-part-${p}[^)]*?(\\.md)?(#([\\w-]+))?`, 'g');
    content = content.replace(targetFileRegex, (match, ext, hashGroup, anchor) => {
      if (anchor) return `#${anchor}`;
      return `#part-${numPad}`;
    });
  }

  // Rewrite README links
  content = content.replace(/\.\/README\.md(#([\w-]+))?/g, (m, h, a) => a ? `#${a}` : '#front-matter');

  // Front Matter Special Handling (Merge/Replace Static Directory with Master TOC & List of Figures)
  if (item.isFrontMatter) {
    // Cut out static Chapter Directory table in README so reader has one clean Master TOC
    const dirSplit = content.split('## 3. Complete Chapter Directory');
    const introPart = dirSplit[0];
    const restSplit = dirSplit[1] ? dirSplit[1].split('---') : ['', ''];
    const afterPart = restSplit.slice(1).join('---');

    // Build Master TOC HTML
    let tocHtml = `<div class="toc-container" id="master-toc"><div class="toc-title">Master Table of Contents</div>`;
    let currentPart = '';
    for (const entry of tocEntries) {
      if (entry.level === 1) {
        tocHtml += `<div class="toc-entry toc-part"><a href="#${entry.anchor}">${entry.title}</a></div>`;
      } else if (entry.level === 2) {
        tocHtml += `<div class="toc-entry toc-section"><a href="#${entry.anchor}">${entry.title}</a></div>`;
      }
    }
    tocHtml += `</div>`;

    // Build List of Figures & Diagrams HTML
    let lofHtml = `<div class="lof-container" id="list-of-figures"><div class="lof-title">List of Figures & Architectural Diagrams</div>`;
    lofHtml += `<div style="font-weight: 700; color: #1e293b; margin-bottom: 6px;">Illustrated Interface Figures (${figuresList.length} Total)</div>`;
    for (let f = 0; f < figuresList.length; f++) {
      lofHtml += `<div class="toc-entry toc-section"><span>${figuresList[f].caption}</span><span style="color:#64748B;">${figuresList[f].part}</span></div>`;
    }
    lofHtml += `<div style="font-weight: 700; color: #1e293b; margin-top: 12px; margin-bottom: 6px;">Authoritative Mermaid Diagrams (${diagramsList.length} Total)</div>`;
    for (let d = 0; d < diagramsList.length; d++) {
      lofHtml += `<div class="toc-entry toc-section"><span>${diagramsList[d].caption}</span><span style="color:#64748B;">${diagramsList[d].part}</span></div>`;
    }
    lofHtml += `</div>`;

    const frontMatterMarkdown = introPart + '\n\n' + afterPart;
    const renderedFront = marked.parse(frontMatterMarkdown);

    assembledHtmlSections.push(`
      <section class="front-matter" id="front-matter">
        ${renderedFront}
        ${tocHtml}
        ${lofHtml}
      </section>
    `);
  } else {
    // Main Part processing
    let html = marked.parse(content);

    // Style Level 1 and Level 2 headings
    html = html.replace(/<h3>Level 1: Functional Explanation(.*?)<\/h3>/g, '<h3><span class="level-badge-l1">Level 1: Functional Guide</span>$1</h3>');
    html = html.replace(/<h3>Level 2: Behind-the-Scenes Technical Explainer(.*?)<\/h3>/g, '<h3><span class="level-badge-l2">Level 2: Technical Architecture</span>$1</h3>');

    assembledHtmlSections.push(`
      <section class="handbook-part" id="${item.id}">
        <div class="part-eyebrow">${item.eyebrow}</div>
        ${html}
      </section>
    `);
  }
}

// Build Executive Cover Page HTML
const coverHtml = `
<section class="book-cover">
  <div class="cover-header-banner">
    <div class="cover-tagline">State Health Informatics & Surveillance Reference Manual</div>
    <h1 class="cover-title">USHDRAT</h1>
    <div class="cover-subtitle">Universal State Health Data Repository & Analytics Tool</div>
  </div>
  <div class="cover-accent-bar"></div>
  <div class="cover-body-panel">
    <div style="margin-bottom: 30px;">
      <h2 style="font-size: 16pt; color: #0F172A; border: none; margin: 0 0 8px 0; padding: 0;">Comprehensive Application Handbook</h2>
      <div style="font-size: 11pt; color: #475569; font-weight: 500;">Functional Operational Guide & Technical Architecture Explainer</div>
    </div>
    
    <div class="cover-meta-grid">
      <div class="meta-item">
        <span class="meta-label">Application Architecture</span>
        <span class="meta-value">Angular 22 Signals & Spring Boot 3.4.2 Modular Monolith</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Storage & Analytics Engines</span>
        <span class="meta-value">PostgreSQL 16, Embedded DuckDB 1.2 & Parquet (ZSTD)</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Institutional Deployment</span>
        <span class="meta-value">State Public Health Repository (844-Unit Bauchi MFL Baseline)</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Document Release</span>
        <span class="meta-value">Edition 2.0 (Official Canonical Release — November 2026)</span>
      </div>
    </div>
  </div>
</section>
`;

// Read Print Stylesheet and Local Vendor Scripts
const printCss = fs.readFileSync(path.join(__dirname, 'handbook-print.css'), 'utf-8');
const katexCss = fs.readFileSync(path.join(__dirname, 'vendor/katex.min.css'), 'utf-8');
const mermaidJs = fs.readFileSync(path.join(__dirname, 'vendor/mermaid.min.js'), 'utf-8');
const katexJs = fs.readFileSync(path.join(__dirname, 'vendor/katex.min.js'), 'utf-8');
const autoRenderJs = fs.readFileSync(path.join(__dirname, 'vendor/auto-render.min.js'), 'utf-8');

// Assemble complete standalone HTML
const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>USHDRAT Comprehensive Application Handbook</title>
  <style>
    ${katexCss}
    ${printCss}
  </style>
</head>
<body>
  ${coverHtml}
  ${assembledHtmlSections.join('\n')}

  <!-- Inlined Local Vendor Scripts -->
  <script>
    ${mermaidJs}
  </script>
  <script>
    ${katexJs}
  </script>
  <script>
    ${autoRenderJs}
  </script>

  <!-- Client-side Rendering Initialization -->
  <script>
    window.__RENDER_COMPLETE = false;
    
    async function initPage() {
      console.log("Initializing KaTeX math rendering...");
      if (window.renderMathInElement) {
        renderMathInElement(document.body, {
          delimiters: [
            {left: "$$", right: "$$", display: true},
            {left: "$", right: "$", display: false}
          ],
          throwOnError: false
        });
      }

      console.log("Initializing Mermaid diagram rendering...");
      if (window.mermaid) {
        mermaid.initialize({
          startOnLoad: false,
          theme: 'neutral',
          flowchart: { curve: 'linear', htmlLabels: true },
          themeVariables: {
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontSize: '12px',
            primaryColor: '#F1F5F9',
            primaryBorderColor: '#0F172A',
            lineColor: '#334155'
          }
        });

        const diagrams = document.querySelectorAll('.mermaid');
        console.log("Found Mermaid blocks:", diagrams.length);
        for (let i = 0; i < diagrams.length; i++) {
          const el = diagrams[i];
          const code = el.innerText.trim();
          try {
            const { svg } = await mermaid.render('mermaid-svg-' + i, code);
            el.innerHTML = svg;
          } catch (err) {
            console.error("Mermaid error in diagram " + i, err);
          }
        }
      }

      // Ensure all images are loaded
      const images = Array.from(document.querySelectorAll('img'));
      await Promise.all(images.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      }));

      console.log("All fonts, images, diagrams and math rendered!");
      window.__RENDER_COMPLETE = true;
    }

    window.addEventListener('DOMContentLoaded', initPage);
  </script>
</body>
</html>
`;

fs.writeFileSync(intermediateHtmlPath, fullHtml, 'utf-8');
console.log('Saved assembled HTML:', intermediateHtmlPath, `(${Math.round(fullHtml.length / 1024)} KB)`);

// Compile HTML to PDF using Chrome Headless CLI
console.log('\nLaunching Google Chrome Headless to compile publication PDF...');

const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const chromeUserDataDir = fs.mkdtempSync('/tmp/ushdrat-pdf-build-');

const chromeArgs = [
  '--headless',
  '--disable-gpu',
  '--no-sandbox',
  `--user-data-dir=${chromeUserDataDir}`,
  '--run-all-compositor-stages-before-draw',
  '--virtual-time-budget=15000',
  '--generate-pdf-document-outline',
  `--print-to-pdf=${outputPdfPath}`,
  intermediateHtmlPath
];

console.log(`Executing Chrome command with 15s virtual time budget for Mermaid & KaTeX rendering...`);

const chromeProcess = spawn(chromePath, chromeArgs, { stdio: 'inherit' });

chromeProcess.on('close', (code) => {
  try {
    fs.rmSync(chromeUserDataDir, { recursive: true, force: true });
  } catch (e) {
    // ignore cleanup error
  }

  if (code !== 0) {
    console.error(`Chrome process exited with error code ${code}`);
    process.exit(code);
  }

  if (!fs.existsSync(outputPdfPath)) {
    console.error(`Error: Output PDF file not found at ${outputPdfPath}`);
    process.exit(1);
  }

  const stats = fs.statSync(outputPdfPath);
  const pdfSizeMb = (stats.size / (1024 * 1024)).toFixed(2);

  // Quick structural audit of PDF
  const pdfContent = fs.readFileSync(outputPdfPath).toString('latin1');
  const pageMatches = pdfContent.match(/\/Type\s*\/Page\b/g);
  const pageCount = pageMatches ? pageMatches.length : 'N/A';
  const bookmarkMatches = pdfContent.match(/\/Title\s*\(.*?\)/g);
  const bookmarkCount = bookmarkMatches ? bookmarkMatches.length : 0;
  const imageMatches = pdfContent.match(/\/Subtype\s*\/Image\b/g);
  const imageCount = imageMatches ? imageMatches.length : 0;

  console.log(`\n========================================================`);
  console.log(`SUCCESS! Master PDF Compiled: ${outputPdfPath}`);
  console.log(`Total Pages:           ${pageCount}`);
  console.log(`Total PDF Size:        ${pdfSizeMb} MB (${stats.size} bytes)`);
  console.log(`Document Bookmarks:    ${bookmarkCount} hierarchical entries`);
  console.log(`Embedded Image Objects: ${imageCount}`);
  console.log(`========================================================\n`);
});
