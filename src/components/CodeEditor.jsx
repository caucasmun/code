import { useEffect, useMemo, useRef } from 'react';
import CodeBlock from './CodeBlock';

/**
 * Редактор кода с нумерацией строк и подсветкой строки с ошибкой.
 *
 * Сделан на обычном textarea: это надёжно работает без внешних
 * зависимостей, поддерживает вставку из буфера, автодополнение браузера
 * и доступен с клавиатуры.
 *
 * @param {string} value Текст кода.
 * @param {function} onChange Обработчик изменения.
 * @param {number} [errorLine] Номер строки с ошибкой — подсвечивается.
 * @param {string} [label] Подпись поля для скринридеров.
 * @param {boolean} [readOnly] Запрет редактирования.
 */
export default function CodeEditor({
  value,
  onChange,
  errorLine = null,
  label = 'Редактор кода',
  readOnly = false,
  minRows = 10,
  onRun,
}) {
  const textareaRef = useRef(null);
  const gutterRef = useRef(null);

  const lines = useMemo(() => (typeof value === 'string' ? value : '').split('\n'), [value]);

  // Прокрутка номера строк синхронна с прокруткой текста.
  useEffect(() => {
    const textarea = textareaRef.current;
    const gutter = gutterRef.current;

    if (!textarea || !gutter) return undefined;

    const sync = () => {
      gutter.scrollTop = textarea.scrollTop;
    };

    textarea.addEventListener('scroll', sync);
    return () => textarea.removeEventListener('scroll', sync);
  }, []);

  const handleKeyDown = (event) => {
    if (readOnly) return;
    const textarea = event.currentTarget;
    const { selectionStart, selectionEnd } = textarea;
    const current = textarea.value;
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); onRun?.(); return; }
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
        requestAnimationFrame(() => { textarea.selectionStart = Math.max(lineStart, selectionStart - remove); textarea.selectionEnd = Math.max(lineStart, selectionEnd - remove); });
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
          <span
            key={index}
            className={`code-editor__line-number ${
              errorLine === index + 1 ? 'code-editor__line-number--error' : ''
            }`.trim()}
          >
            {index + 1}
          </span>
        ))}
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
      />
    </div>
  );
}

/**
 * Блок с кодом и кнопкой «Скопировать» — используется в подсказках курса.
 */
export function CopyableCode({ code }) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch (error) {
      // Буфер обмена может быть недоступен — молча игнорируем.
    }
  };

  return (
    <div className="code-editor__preview">
      <CodeBlock code={code} />
      <button type="button" className="button button--ghost button--small" onClick={handleCopy}>
        Скопировать
      </button>
    </div>
  );
}
