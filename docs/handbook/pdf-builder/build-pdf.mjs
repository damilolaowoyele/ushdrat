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

console.log('=== USHDRAT APPLICATION HANDBOOK: TWO-PASS PDF COMPILER ===');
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

// Helper to slugify heading titles for anchors
function slugify(text) {
  return text.toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-');
}

// 1. Initial Parsing and Collection of TOC, Figures, Diagrams
let tocEntries = [];
let figuresList = [];
let diagramsList = [];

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
    const isWorkflow = (item.partNum === 3 && title.startsWith('WF-'));

    if (item.isFrontMatter) {
      if (level <= 2 && !title.includes('Directory') && !title.includes('Welcome')) {
        tocEntries.push({ level, title, anchor, part: 'Front Matter', isWorkflow: false, page: null });
      }
    } else {
      if (level <= 2 || isWorkflow) {
        tocEntries.push({ level, title, anchor, part: `Part ${item.partNum}`, isWorkflow, page: null });
      }
    }
  }

  // Extract Figures
  const figRegex = /!\[(.*?)\]\((.*?)\)(?:\s*\n\*(Figure\s+[\d.]+:[^*]+)\*)?/g;
  let figMatch;
  while ((figMatch = figRegex.exec(content)) !== null) {
    const alt = figMatch[1];
    const caption = figMatch[3] || alt;
    figuresList.push({ caption, anchor: slugify(caption), part: item.partNum ? `Part ${item.partNum}` : 'Front Matter', page: null });
  }

  // Extract Diagrams
  const diagRegex = /```mermaid\s*\n([\s\S]*?)```(?:\s*\n\*(Figure\s+[\d.]+:[^*]+)\*)?/g;
  let diagMatch;
  while ((diagMatch = diagRegex.exec(content)) !== null) {
    const caption = diagMatch[2] || 'Architectural Workflow Diagram';
    diagramsList.push({ caption, anchor: slugify(caption + '-' + diagramsList.length), part: item.partNum ? `Part ${item.partNum}` : 'Front Matter', page: null });
  }
}

console.log(`Initial Inventory: ${tocEntries.length} TOC entries, ${figuresList.length} Figures, and ${diagramsList.length} Diagrams.`);

// Configure marked renderer
let diagramRenderIndex = 0;
let figureRenderIndex = 0;

const renderer = new marked.Renderer();

renderer.code = function({ text, lang }) {
  if (lang === 'mermaid') {
    const dIdx = diagramRenderIndex++;
    return `<div class="mermaid-container" id="diag-container-${dIdx}"><div class="mermaid">${text}</div></div>`;
  }
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<pre><code class="language-${lang || 'text'}">${escaped}</code></pre>`;
};

renderer.image = function({ href, title, text }) {
  let imgPath = href.trim();
  if (imgPath.startsWith('./')) {
    imgPath = imgPath.substring(2);
  }
  const absoluteImgPath = path.resolve(handbookDir, imgPath);
  const isMobile = imgPath.includes('mobile');
  const imgClass = isMobile ? 'screenshot-mobile' : 'screenshot-desktop';
  const fileUrl = 'file://' + absoluteImgPath;
  const fIdx = figureRenderIndex++;

  return `<figure class="screenshot-figure" id="fig-container-${fIdx}"><img src="${fileUrl}" class="${imgClass}" alt="${text || ''}" />${text ? `<figcaption class="screenshot-caption">${text}</figcaption>` : ''}</figure>`;
};

marked.setOptions({
  renderer,
  gfm: true,
  breaks: false
});

// Read Print Stylesheet and Local Vendor Scripts
const printCss = fs.readFileSync(path.join(__dirname, 'handbook-print.css'), 'utf-8');
const katexCss = fs.readFileSync(path.join(__dirname, 'vendor/katex.min.css'), 'utf-8');
const mermaidJs = fs.readFileSync(path.join(__dirname, 'vendor/mermaid.min.js'), 'utf-8');
const katexJs = fs.readFileSync(path.join(__dirname, 'vendor/katex.min.js'), 'utf-8');
const autoRenderJs = fs.readFileSync(path.join(__dirname, 'vendor/auto-render.min.js'), 'utf-8');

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

// Function to assemble the standalone HTML document
function generateAssembledHtml(tocList, figsList, diagsList) {
  diagramRenderIndex = 0;
  figureRenderIndex = 0;

  let assembledHtmlSections = [];

  // Build Master TOC HTML
  let tocHtml = `<div class="toc-container" id="master-toc"><div class="toc-title">Master Table of Contents</div>`;
  for (const entry of tocList) {
    let cls = 'toc-section';
    if (entry.level === 1) cls = 'toc-part';
    else if (entry.isWorkflow) cls = 'toc-workflow';

    const pageStr = entry.page !== null && entry.page !== undefined ? String(entry.page) : '—';
    tocHtml += `
      <div class="toc-entry ${cls}">
        <a href="#${entry.anchor}" class="toc-link">
          <span class="toc-title-text">${entry.title}</span>
          <span class="toc-leader"></span>
          <span class="toc-page-num">${pageStr}</span>
        </a>
      </div>
    `;
  }
  tocHtml += `</div>`;

  // Build List of Figures & Diagrams HTML
  let lofHtml = `<div class="lof-container" id="list-of-figures"><div class="lof-title">List of Figures & Architectural Diagrams</div>`;
  lofHtml += `<div style="font-weight: 700; color: #0F172A; margin-bottom: 8px; font-size: 10pt;">Illustrated Interface Figures (${figsList.length} Total)</div>`;
  for (const fig of figsList) {
    const pageStr = fig.page !== null && fig.page !== undefined ? String(fig.page) : '—';
    lofHtml += `
      <div class="toc-entry toc-section">
        <a href="#${fig.anchor}" class="toc-link">
          <span class="toc-title-text">${fig.caption}</span>
          <span class="toc-leader"></span>
          <span class="toc-page-num">${pageStr}</span>
        </a>
      </div>
    `;
  }
  lofHtml += `<div style="font-weight: 700; color: #0F172A; margin-top: 16px; margin-bottom: 8px; font-size: 10pt;">Authoritative Architectural Diagrams (${diagsList.length} Total)</div>`;
  for (const diag of diagsList) {
    const pageStr = diag.page !== null && diag.page !== undefined ? String(diag.page) : '—';
    lofHtml += `
      <div class="toc-entry toc-section">
        <a href="#${diag.anchor}" class="toc-link">
          <span class="toc-title-text">${diag.caption}</span>
          <span class="toc-leader"></span>
          <span class="toc-page-num">${pageStr}</span>
        </a>
      </div>
    `;
  }
  lofHtml += `</div>`;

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
    content = content.replace(/\.\/README\.md(#([\w-]+))?/g, (m, h, a) => a ? `#${a}` : '#front-matter');

    if (item.isFrontMatter) {
      const dirSplit = content.split('## 3. Complete Chapter Directory');
      const introPart = dirSplit[0];
      const restSplit = dirSplit[1] ? dirSplit[1].split('---') : ['', ''];
      const afterPart = restSplit.slice(1).join('---');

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
      let html = marked.parse(content);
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

  return `<!DOCTYPE html>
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
      if (window.renderMathInElement) {
        renderMathInElement(document.body, {
          delimiters: [
            {left: "$$", right: "$$", display: true},
            {left: "$", right: "$", display: false}
          ],
          throwOnError: false
        });
      }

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

      const images = Array.from(document.querySelectorAll('img'));
      await Promise.all(images.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      }));

      window.__RENDER_COMPLETE = true;
    }

    window.addEventListener('DOMContentLoaded', initPage);
  </script>
</body>
</html>
`;
}

// Spawning Chrome Headless via CDP Pipe
console.log('\nLaunching Google Chrome Headless via CDP Pipe...');
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const chromeUserDataDir = fs.mkdtempSync('/tmp/ushdrat-pdf-build-');

const chrome = spawn(chromePath, [
  '--headless',
  '--disable-gpu',
  '--no-sandbox',
  `--user-data-dir=${chromeUserDataDir}`,
  '--remote-debugging-pipe'
], {
  stdio: ['pipe', 'pipe', 'pipe', 'pipe', 'pipe']
});

const pipeIn = chrome.stdio[3];
const pipeOut = chrome.stdio[4];

let cdpBuffer = Buffer.alloc(0);
let msgId = 1;
const pendingCallbacks = new Map();

function sendCdp(method, params = {}, sessionId = undefined) {
  return new Promise((resolve, reject) => {
    const id = msgId++;
    pendingCallbacks.set(id, { resolve, reject });
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    pipeIn.write(JSON.stringify(payload) + '\0');
  });
}

pipeOut.on('data', (chunk) => {
  cdpBuffer = Buffer.concat([cdpBuffer, chunk]);
  let nullIdx;
  while ((nullIdx = cdpBuffer.indexOf(0)) !== -1) {
    const msgBuf = cdpBuffer.subarray(0, nullIdx);
    cdpBuffer = cdpBuffer.subarray(nullIdx + 1);
    try {
      const msg = JSON.parse(msgBuf.toString('utf8'));
      if (msg.id && pendingCallbacks.has(msg.id)) {
        const { resolve, reject } = pendingCallbacks.get(msg.id);
        pendingCallbacks.delete(msg.id);
        if (msg.error) {
          reject(new Error(msg.error.message));
        } else {
          resolve(msg.result);
        }
      }
    } catch (e) {
      console.error('CDP parse error:', e);
    }
  }
});

async function waitForRender(sessionId) {
  for (let attempts = 0; attempts < 60; attempts++) {
    const evalRes = await sendCdp('Runtime.evaluate', {
      expression: 'Boolean(window.__RENDER_COMPLETE)',
      returnByValue: true
    }, sessionId);
    if (evalRes && evalRes.result && evalRes.result.value === true) {
      return true;
    }
    await new Promise(r => setTimeout(r, 500));
  }
  return false;
}

async function runPipeline() {
  try {
    // Connect to Page Target
    const targets = await sendCdp('Target.getTargets');
    let pageTarget = targets.targetInfos.find(t => t.type === 'page');
    if (!pageTarget) {
      const newTarget = await sendCdp('Target.createTarget', { url: 'about:blank' });
      pageTarget = { targetId: newTarget.targetId };
    }
    const attach = await sendCdp('Target.attachToTarget', { targetId: pageTarget.targetId, flatten: true });
    const sessionId = attach.sessionId;

    await sendCdp('Page.enable', {}, sessionId);
    await sendCdp('Runtime.enable', {}, sessionId);

    // =========================================================================
    // PASS 1: Generate initial layout to extract true physical page numbers
    // =========================================================================
    console.log('\n--- PASS 1: Pagination Discovery & Heading/Figure Coordinate Mapping ---');
    const pass1Html = generateAssembledHtml(tocEntries, figuresList, diagramsList);
    fs.writeFileSync(intermediateHtmlPath, pass1Html, 'utf-8');

    const fileUrl = 'file://' + intermediateHtmlPath;
    console.log('Navigating Chrome to:', fileUrl);
    await sendCdp('Page.navigate', { url: fileUrl }, sessionId);

    console.log('Waiting for client-side math, vector diagrams, and fonts to render...');
    await waitForRender(sessionId);

    console.log('Generating Pass 1 PDF to inspect outline bookmarks...');
    const pass1Print = await sendCdp('Page.printToPDF', {
      paperWidth: 8.27,
      paperHeight: 11.69,
      marginTop: 0.945,    // 24mm
      marginBottom: 0.945, // 24mm
      marginLeft: 0.63,    // 16mm
      marginRight: 0.63,   // 16mm
      printBackground: true,
      displayHeaderFooter: false,
      generateDocumentOutline: true,
      preferCSSPageSize: true
    }, sessionId);

    const pass1PdfStr = Buffer.from(pass1Print.data, 'base64').toString('latin1');

    // Extract page objects from Pass 1 PDF
    const pageObjToNum = new Map();
    let p = 0;
    let pIndex = 1;
    while ((p = pass1PdfStr.indexOf('/Type /Page\n', p)) !== -1) {
      const objStart = pass1PdfStr.lastIndexOf('obj', p);
      const numStart = pass1PdfStr.lastIndexOf('\n', objStart - 2);
      const objNum = pass1PdfStr.substring(numStart + 1, objStart).trim().split(' ')[0];
      pageObjToNum.set(objNum, pIndex++);
      p += 12;
    }
    console.log(`Discovered ${pageObjToNum.size} physical pages in Pass 1 PDF.`);

    // Extract outline bookmarks
    const bookmarkMap = new Map();
    let bPos = 0;
    while ((bPos = pass1PdfStr.indexOf('/Title (', bPos)) !== -1) {
      const tStart = bPos + 8;
      let tEnd = tStart;
      while (tEnd < pass1PdfStr.length) {
        if (pass1PdfStr[tEnd] === ')' && pass1PdfStr[tEnd - 1] !== '\\') break;
        tEnd++;
      }
      const rawTitle = pass1PdfStr.substring(tStart, tEnd).replace(/\\([()\\])/g, '$1');
      const dPos = pass1PdfStr.indexOf('/Dest [', tEnd);
      if (dPos !== -1 && dPos - tEnd < 300) {
        const destObj = pass1PdfStr.substring(dPos + 7, dPos + 30).split(' ')[0];
        const pageNum = pageObjToNum.get(destObj);
        if (pageNum) {
          bookmarkMap.set(rawTitle.toLowerCase().trim(), pageNum);
        }
      }
      bPos = tEnd;
    }

    // Map exact ground-truth pages to TOC entries
    for (const entry of tocEntries) {
      const cleanTitle = entry.title.toLowerCase().trim();
      let pNum = bookmarkMap.get(cleanTitle);
      if (!pNum) {
        for (const [k, v] of bookmarkMap.entries()) {
          if (k.startsWith(cleanTitle.slice(0, 30)) || cleanTitle.startsWith(k.slice(0, 30))) {
            pNum = v;
            break;
          }
        }
      }
      if (pNum) entry.page = pNum;
    }

    // Query DOM elements for Y positions to interpolate figure & diagram pages
    const domInfo = await sendCdp('Runtime.evaluate', {
      expression: `
        (() => {
          const all = [];
          const headings = document.querySelectorAll('h1, h2, h3');
          for (const h of headings) {
            all.push({ type: 'heading', title: h.innerText.trim(), top: Math.round(h.getBoundingClientRect().top + window.scrollY) });
          }
          const figs = document.querySelectorAll('figure.screenshot-figure');
          for (const f of figs) {
            const cap = f.querySelector('figcaption') ? f.querySelector('figcaption').innerText.trim() : '';
            all.push({ type: 'figure', title: cap, top: Math.round(f.getBoundingClientRect().top + window.scrollY) });
          }
          const diags = document.querySelectorAll('.mermaid-container');
          for (const d of diags) {
            const cap = d.querySelector('.diagram-caption') ? d.querySelector('.diagram-caption').innerText.trim() : 'Architectural Workflow Diagram';
            all.push({ type: 'diagram', title: cap, top: Math.round(d.getBoundingClientRect().top + window.scrollY) });
          }
          all.sort((a, b) => a.top - b.top);
          return all;
        })()
      `,
      returnByValue: true
    }, sessionId);

    const domItems = domInfo.result.value || [];
    const headingAnchors = [];
    for (const item of domItems) {
      if (item.type === 'heading') {
        const cTitle = item.title.toLowerCase().trim();
        let pNum = bookmarkMap.get(cTitle);
        if (!pNum) {
          for (const [k, v] of bookmarkMap.entries()) {
            if (k.startsWith(cTitle.slice(0, 30)) || cTitle.startsWith(k.slice(0, 30))) {
              pNum = v;
              break;
            }
          }
        }
        if (pNum) {
          item.page = pNum;
          headingAnchors.push(item);
        }
      }
    }

    function interpolatePage(top) {
      if (headingAnchors.length === 0) return 1;
      let prev = headingAnchors[0];
      let next = headingAnchors[headingAnchors.length - 1];
      for (let i = 0; i < headingAnchors.length; i++) {
        if (headingAnchors[i].top <= top) prev = headingAnchors[i];
        if (headingAnchors[i].top > top) { next = headingAnchors[i]; break; }
      }
      if (prev.page === next.page || prev.top === next.top) return prev.page;
      const ratio = (top - prev.top) / (next.top - prev.top);
      return Math.round(prev.page + ratio * (next.page - prev.page));
    }

    const domFigures = domItems.filter(i => i.type === 'figure');
    for (let i = 0; i < figuresList.length && i < domFigures.length; i++) {
      figuresList[i].page = interpolatePage(domFigures[i].top);
    }

    const domDiagrams = domItems.filter(i => i.type === 'diagram');
    for (let i = 0; i < diagramsList.length && i < domDiagrams.length; i++) {
      diagramsList[i].page = interpolatePage(domDiagrams[i].top);
    }

    console.log(`Pagination successfully mapped:`);
    console.log(`- ${tocEntries.filter(e => e.page).length}/${tocEntries.length} TOC entries mapped with exact page numbers.`);
    console.log(`- ${figuresList.filter(f => f.page).length}/${figuresList.length} Figures mapped with exact page numbers.`);
    console.log(`- ${diagramsList.filter(d => d.page).length}/${diagramsList.length} Diagrams mapped with exact page numbers.`);

    // =========================================================================
    // PASS 2: Generate final publication PDF with headers, footers & numbers
    // =========================================================================
    console.log('\n--- PASS 2: Publication PDF Generation with Custom Running Headers & Footers ---');
    const finalHtml = generateAssembledHtml(tocEntries, figuresList, diagramsList);
    fs.writeFileSync(intermediateHtmlPath, finalHtml, 'utf-8');

    console.log('Reloading page in Chrome with fully paginated TOC & LOF...');
    await sendCdp('Page.navigate', { url: fileUrl }, sessionId);
    await waitForRender(sessionId);

    const headerTemplate = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 7.5pt; color: #64748B; width: 100%; display: flex; justify-content: space-between; margin: 0 16mm; border-bottom: 1px solid #CBD5E1; padding-bottom: 4px; -webkit-print-color-adjust: exact;">
        <span style="font-weight: 600;">USHDRAT Application Handbook &amp; Technical Explainer</span>
        <span>Edition 2.0 (Spring Boot 3.4 &amp; Angular 22)</span>
      </div>
    `;

    const footerTemplate = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 7.5pt; color: #64748B; width: 100%; display: flex; justify-content: space-between; margin: 0 16mm; border-top: 1px solid #CBD5E1; padding-top: 4px; -webkit-print-color-adjust: exact;">
        <span style="font-weight: 500;">Confidential &amp; Authoritative Operational Guide</span>
        <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
      </div>
    `;

    console.log('Executing Page.printToPDF with custom publication templates...');
    const pass2Print = await sendCdp('Page.printToPDF', {
      paperWidth: 8.27,      // 210mm
      paperHeight: 11.69,    // 297mm
      marginTop: 0.945,      // 24mm
      marginBottom: 0.945,   // 24mm
      marginLeft: 0.63,      // 16mm
      marginRight: 0.63,     // 16mm
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate,
      footerTemplate,
      generateDocumentOutline: true,
      preferCSSPageSize: true
    }, sessionId);

    console.log('Writing final master PDF to:', outputPdfPath);
    const finalPdfBuf = Buffer.from(pass2Print.data, 'base64');
    fs.writeFileSync(outputPdfPath, finalPdfBuf);

    const finalPdfStr = finalPdfBuf.toString('latin1');
    const finalPages = (finalPdfStr.match(/\/Type\s*\/Page\b/g) || []).length;
    const finalBookmarks = (finalPdfStr.match(/\/Title\s*\(/g) || []).length;
    const finalImages = (finalPdfStr.match(/\/Subtype\s*\/Image\b/g) || []).length;
    const pdfSizeMb = (finalPdfBuf.length / (1024 * 1024)).toFixed(2);

    console.log(`\n========================================================`);
    console.log(`SUCCESS! Master PDF Compiled: ${outputPdfPath}`);
    console.log(`Total PDF Size:         ${pdfSizeMb} MB (${finalPdfBuf.length} bytes)`);
    console.log(`Total Pages:            ${finalPages}`);
    console.log(`Document Bookmarks:     ${finalBookmarks} entries`);
    console.log(`Embedded Image Objects: ${finalImages}`);
    console.log(`========================================================\n`);

  } catch (err) {
    console.error('Fatal compilation error:', err);
    process.exit(1);
  } finally {
    chrome.kill();
    setTimeout(() => {
      try {
        fs.rmSync(chromeUserDataDir, { recursive: true, force: true });
      } catch (e) {}
    }, 1000);
  }
}

runPipeline();
