import { useEffect, useRef } from 'react';
import { basicSetup } from 'codemirror';
import { python } from '@codemirror/lang-python';
import { indentRange, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput } from '@codemirror/language';
import { keymap, Compartment, EditorState } from '@codemirror/state';
import { Decoration, EditorView, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view';
import { syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import pythonPrism from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import { oneDark as prismOneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

SyntaxHighlighter.registerLanguage('python', pythonPrism);

const editorTheme = EditorView.theme({
  '&': { color: 'var(--text)', backgroundColor: 'var(--bg-code)', fontSize: '14px' },
  '.cm-content': { fontFamily: 'var(--font-mono)', caretColor: 'var(--text)', padding: '12px 0', minHeight: '220px' },
  '.cm-line': { padding: '0 12px' },
  '.cm-gutters': { backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)', border: 'none', borderRight: '1px solid var(--border)' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--accent) 7%, transparent)' },
  '.cm-activeLineGutter': { color: 'var(--accent)', backgroundColor: 'color-mix(in srgb, var(--accent) 9%, transparent)' },
  '.cm-cursor': { borderLeftColor: 'var(--accent)', borderLeftWidth: '2px' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { backgroundColor: 'color-mix(in srgb, var(--accent) 28%, transparent)' },
  '.cm-matchingBracket': { backgroundColor: 'color-mix(in srgb, var(--accent) 22%, transparent)', outline: '1px solid var(--accent-border)' },
  '.cm-error-line': { backgroundColor: 'color-mix(in srgb, var(--danger) 11%, transparent)' },
  '.cm-scroller': { overflow: 'auto', fontFamily: 'var(--font-mono)', lineHeight: '1.65', overscrollBehavior: 'contain' },
}, { dark: false });

const darkEditorTheme = EditorView.theme({
  '&': { color: 'var(--text)', backgroundColor: 'var(--bg-code)' },
}, { dark: true });

function createErrorLineExtension(lineNumber) {
  return EditorView.decorations.of((view) => {
    if (!lineNumber || lineNumber < 1 || lineNumber > view.state.doc.lines) return Decoration.none;
    return Decoration.set(Decoration.line({ class: 'cm-error-line' }).range(view.state.doc.line(lineNumber).from));
  });
}

export default function CodeEditor({
  value,
  onChange,
  errorLine = null,
  label = 'Редактор Python',
  readOnly = false,
  minRows = 10,
  onRun,
}) {
  const hostRef = useRef(null);
  const viewRef = useRef(null);
  const errorCompartment = useRef(new Compartment());
  const editableCompartment = useRef(new Compartment());
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;

  useEffect(() => {
    if (!hostRef.current) return undefined;
    const runKeymap = onRun ? [{
      key: 'Mod-Enter',
      run: () => { onRunRef.current?.(); return true; },
    }] : [];
    const state = EditorState.create({
      doc: typeof value === 'string' ? value : '',
      extensions: [
        basicSetup,
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        drawSelection(),
        python(),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        bracketMatching(),
        indentOnInput(),
        keymap.of([...runKeymap, indentWithTab]),
        EditorState.tabSize.of(4),
        editableCompartment.current.of(EditorView.editable.of(!readOnly)),
        EditorView.lineWrapping,
        editorTheme,
        darkEditorTheme,
        errorCompartment.current.of(createErrorLineExtension(errorLine)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChange?.(update.state.doc.toString());
        }),
      ],
    });
    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Editor is created once; external changes are synchronized below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const nextValue = typeof value === 'string' ? value : '';
    if (view.state.doc.toString() !== nextValue) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: nextValue } });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: errorCompartment.current.reconfigure(createErrorLineExtension(errorLine)) });
  }, [errorLine]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: editableCompartment.current.reconfigure(EditorView.editable.of(!readOnly)) });
  }, [readOnly]);

  const formatCode = () => {
    const view = viewRef.current;
    if (!view || readOnly) return;
    indentRange(view, 0, view.state.doc.length);
    view.focus();
  };

  return (
    <section className="code-editor-shell" aria-label={label}>
      <div className="code-editor-toolbar">
        <span className="code-editor-toolbar__language">Python</span>
        <div className="code-editor-toolbar__actions">
          <button type="button" className="button button--ghost button--small" onClick={formatCode} disabled={readOnly}>
            Форматировать
          </button>
        </div>
      </div>
      <div className={`code-editor ${errorLine ? 'code-editor--has-error' : ''}`.trim()} ref={hostRef} />
    </section>
  );
}

export function CopyableCode({ code }) {
  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard unavailable */ }
  };
  return (
    <div className="code-editor__preview">
      <SyntaxHighlighter language="python" style={prismOneDark}>{code}</SyntaxHighlighter>
      <button type="button" className="button button--ghost button--small" onClick={handleCopy}>Скопировать</button>
    </div>
  );
}
