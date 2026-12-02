/**
 * VIRAL CPNS SQUAD - Universal KaTeX Math Renderer
 * Merender seluruh format rumus matematika secara konsisten di semua halaman:
 * - <span class="math-tex">...</span>
 * - $$...$$ (display), $...$ (inline), \[...\] (display), \(...\) (inline)
 * - Otomatis memperbesar pecahan (\frac -> \dfrac) agar mudah dibaca.
 */
(function (global) {
  'use strict';

  function upgradeFractions(tex) {
    if (!tex || typeof tex !== 'string') return '';
    return tex.replace(/\\frac(?![a-zA-Z])/g, '\\dfrac');
  }

  function renderMathInContainer(container) {
    if (!container || typeof katex === 'undefined') return;

    // 1. Render <span class="math-tex">...</span>
    try {
      const mathSpans = container.querySelectorAll('span.math-tex, .math-tex');
      mathSpans.forEach((span) => {
        if (span.classList.contains('katex-rendered') || span.querySelector('.katex')) return;
        let raw = (span.textContent || span.innerText || '').trim();
        if (!raw) return;
        // Strip outer delimiters if present
        raw = raw.replace(/^\\\(|\\\)$/g, '').replace(/^\\\[|\\\]$/g, '').replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '').trim();
        try {
          span.innerHTML = katex.renderToString(upgradeFractions(raw), {
            throwOnError: false,
            displayMode: false,
            strict: false
          });
          span.classList.add('katex-rendered');
        } catch (err) {
          console.warn('[math_renderer] KaTeX span error:', raw, err);
        }
      });
    } catch (e) {
      console.warn('[math_renderer] span pass error:', e);
    }

    // 2. Render delimiters ($$...$$, $...$, \[...\], \(...\)) via auto-render
    if (typeof global.renderMathInElement === 'function') {
      try {
        global.renderMathInElement(container, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false }
          ],
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
          ignoredClasses: ['katex', 'katex-rendered', 'html-fraction', 'html-math-rendered'],
          throwOnError: false,
          strict: false,
          preProcess: function (math) {
            return upgradeFractions(math);
          }
        });
      } catch (e) {
        console.warn('[math_renderer] auto-render error:', e);
      }
      return;
    }

    // 3. Fallback manual jika auto-render.min.js belum ter-load tapi katex.min.js sudah ada
    try {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
      const textNodes = [];
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent) continue;
        if (parent.closest('.katex, .katex-rendered, script, style, textarea, pre, code')) continue;
        if (/(\$\$[\s\S]+?\$\$|\$[^$\n]+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/.test(node.nodeValue || '')) {
          textNodes.push(node);
        }
      }
      textNodes.forEach((tn) => {
        const val = tn.nodeValue || '';
        const frag = document.createDocumentFragment();
        const regex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+\$|\\\([\s\S]+?\\\))/g;
        let lastIdx = 0;
        let m;
        while ((m = regex.exec(val)) !== null) {
          if (m.index > lastIdx) {
            frag.appendChild(document.createTextNode(val.slice(lastIdx, m.index)));
          }
          const token = m[0];
          const isDisplay = token.startsWith('$$') || token.startsWith('\\[');
          const inner = token.startsWith('$$')
            ? token.slice(2, -2)
            : token.startsWith('\\[') || token.startsWith('\\(')
              ? token.slice(2, -2)
              : token.slice(1, -1);
          const holder = document.createElement('span');
          holder.className = 'katex-rendered';
          try {
            holder.innerHTML = katex.renderToString(upgradeFractions(inner.trim()), {
              throwOnError: false,
              displayMode: isDisplay,
              strict: false
            });
          } catch (err) {
            holder.textContent = token;
          }
          frag.appendChild(holder);
          lastIdx = regex.lastIndex;
        }
        if (lastIdx < val.length) {
          frag.appendChild(document.createTextNode(val.slice(lastIdx)));
        }
        if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
      });
    } catch (e) {
      console.warn('[math_renderer] fallback error:', e);
    }
  }

  global.renderUniversalMath = renderMathInContainer;
})(typeof window !== 'undefined' ? window : this);
