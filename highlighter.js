// Zero-dependency single-pass Java syntax highlighter & code block builder
window.TOPICS = [];
window.CODE_STORE = [];

const JAVA_KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char',
  'class', 'const', 'continue', 'default', 'do', 'double', 'else', 'enum',
  'extends', 'final', 'finally', 'float', 'for', 'goto', 'if', 'implements',
  'import', 'instanceof', 'int', 'interface', 'long', 'native', 'new', 'null',
  'package', 'private', 'protected', 'public', 'record', 'return', 'short',
  'static', 'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw',
  'throws', 'transient', 'true', 'false', 'try', 'var', 'void', 'volatile', 'while'
]);

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
window.escapeHtml = escapeHtml;

function highlightJava(source) {
  const tokenRegex = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@[A-Za-z_][A-Za-z0-9_]*)|\b(0x[0-9a-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?[lLfFdD]?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b/g;

  let result = '';
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(source)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(source.slice(lastIndex, match.index));
    }

    const [full, comment, strLit, annotation, numberLit, ident] = match;

    if (comment !== undefined) {
      result += `<span class="tok-com">${escapeHtml(comment)}</span>`;
    } else if (strLit !== undefined) {
      result += `<span class="tok-str">${escapeHtml(strLit)}</span>`;
    } else if (annotation !== undefined) {
      result += `<span class="tok-ann">${escapeHtml(annotation)}</span>`;
    } else if (numberLit !== undefined) {
      result += `<span class="tok-num">${escapeHtml(numberLit)}</span>`;
    } else if (ident !== undefined) {
      if (JAVA_KEYWORDS.has(ident)) {
        result += `<span class="tok-kw">${escapeHtml(ident)}</span>`;
      } else if (/^[A-Z]/.test(ident)) {
        result += `<span class="tok-ty">${escapeHtml(ident)}</span>`;
      } else {
        // Check if method call (followed by optional spaces and '(')
        const afterIdx = match.index + full.length;
        if (/^\s*\(/.test(source.slice(afterIdx))) {
          result += `<span class="tok-fn">${escapeHtml(ident)}</span>`;
        } else {
          result += escapeHtml(ident);
        }
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < source.length) {
    result += escapeHtml(source.slice(lastIndex));
  }

  return result;
}

window.javaBlock = function (filename, rawCode) {
  const cleaned = rawCode.replace(/^\n+/, '').replace(/\s+$/, '');
  const id = window.CODE_STORE.length;
  window.CODE_STORE.push(cleaned);

  const highlighted = highlightJava(cleaned);

  return `
    <div class="code-block">
      <div class="code-topbar">
        <div class="code-file">
          <div class="code-dots"><span></span><span></span><span></span></div>
          <span>${escapeHtml(filename)}</span>
        </div>
        <button class="copy-btn" data-copy-id="${id}" onclick="copyCode(${id}, this)">Másolás</button>
      </div>
      <pre class="code-pre"><code class="java-code">${highlighted}</code></pre>
    </div>
  `;
};
