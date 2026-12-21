import { useEffect, useMemo, useRef } from 'react';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

SyntaxHighlighter.registerLanguage('python', python);

/**
 * Редактор Python с подсветкой синтаксиса, нумерацией строк и горячими клавишами.
 * Использует уже установленный Prism, поэтому не требует внешнего CDN.
 */
export default function CodeEditor({
  value,
  onChange,
  errorLine = null,
  label = 'Редактор Python',
  readOnly = false,
  minRows = 10,
  onRun,
}) {
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);
  const gutterRef = useRef(null);
  const lines = useMemo(() => (typeof value === 'string' ? value : '').split('\n'), [value]);

  useEffect(() => {
    const textarea = textareaRef.current;
    const highlight = highlightRef.current;
    const gutter = gutterRef.current;
    if (!textarea || !highlight || !gutter) return undefined;
    const sync = () => {
      highlight.scrollTop = textarea.scrollTop;
      highlight.scrollLeft = textarea.scrollLeft;
      gutter.scrollTop = textarea.scrollTop;
    };
    textarea.addEventListener('scroll', sync);
    sync();
    return () => textarea.removeEventListener('scroll', sync);
  }, []);

  const handleKeyDown = (event) => {
    if (readOnly) return;
    const textarea = event.currentTarget;
    const { selectionStart, selectionEnd } = textarea;
    const current = textarea.value;
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      onRun?.();
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const lineStart = current.lastIndexOf('\n', selectionStart - 1) + 1;
      if (event.shiftKey) {
        const lineEnd = current.indexOf('\n', selectionStart);
        const endLine = lineEnd === -1 ? current.length : lineEnd;
        const line = current.slice(lineStart, endLine);
        const remove = line.startsWith('  ') ? 2 : line.startsWith('\t') ? 1 : 0;
        if (!remove) return;
        onChange(current.slice(0, lineStart) + line.slice(remove) + current.slice(endLine));
        requestAnimationFrame(() => {
          textarea.selectionStart = Math.max(lineStart, selectionStart - remove);
          textarea.selectionEnd = Math.max(lineStart, selectionEnd - remove);
        });
      } else {
        onChange(current.slice(0, selectionStart) + '  ' + current.slice(selectionEnd));
        requestAnimationFrame(() => { textarea.selectionStart = textarea.selectionEnd = selectionStart + 2; });
      }
      return;
    }
    if (event.key === 'Enter' && selectionStart === selectionEnd) {
      const lineStart = current.lastIndexOf('\n', selectionStart - 1) + 1;
      const beforeCursor = current.slice(lineStart, selectionStart);
      const indent = (beforeCursor.match(/^\s*/) || [''])[0];
      const extraIndent = /:\s*$/.test(beforeCursor) ? '  ' : '';
      if (indent || extraIndent) {
        event.preventDefault();
        const insertion = '\n' + indent + extraIndent;
        onChange(current.slice(0, selectionStart) + insertion + current.slice(selectionEnd));
        requestAnimationFrame(() => { textarea.selectionStart = textarea.selectionEnd = selectionStart + insertion.length; });
      }
    }
  };

  return (
    <div className={`code-editor ${errorLine ? 'code-editor--has-error' : ''}`.trim()}>
      <div className="code-editor__gutter" ref={gutterRef} aria-hidden="true">
        {lines.map((_, index) => (
          <span key={index} className={`code-editor__line-number ${errorLine === index + 1 ? 'code-editor__line-number--error' : ''}`.trim()}>
            {index + 1}
          </span>
        ))}
      </div>
      <div className="code-editor__input-wrap">
        <div className="code-editor__highlight" ref={highlightRef} aria-hidden="true">
          <SyntaxHighlighter
            language="python"
            style={oneDark}
            customStyle={{ margin: 0, padding: 0, background: 'transparent', font: 'inherit', lineHeight: 'inherit', overflow: 'visible' }}
            codeTagProps={{ style: { font: 'inherit', lineHeight: 'inherit', whiteSpace: 'pre' } }}
            PreTag="pre"
          >
            {value || ' '}
          </SyntaxHighlighter>
        </div>
        <textarea
          ref={textareaRef}
          className="code-editor__textarea"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={label}
          rows={minRows}
          wrap="off"
        />
      </div>
    </div>
  );
}

export function CopyableCode({ code }) {
  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard unavailable */ }
  };
  return (
    <div className="code-editor__preview">
      <SyntaxHighlighter language="python" style={oneDark}>{code}</SyntaxHighlighter>
      <button type="button" className="button button--ghost button--small" onClick={handleCopy}>Скопировать</button>
    </div>
  );
}
