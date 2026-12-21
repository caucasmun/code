import { useState } from 'react';
import CodeEditor from './CodeEditor';
import { runPython } from '../utils/pythonRunner';
import { explainPythonError } from '../utils/pythonErrors';

function readDraft(draftKey, fallback) {
  try { return window.localStorage.getItem(draftKey) ?? fallback; }
  catch { return fallback; }
}

export default function PythonTask({ task, isCompleted = false, onSolved }) {
  const draftKey = 'python-draft:' + task.id + ':' + (task.title || '');
  const [code, setCode] = useState(() => readDraft(draftKey, task.starterCode || ''));
  const [inputs, setInputs] = useState(task.inputData || '');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [runStatus, setRunStatus] = useState('idle');
  const [solved, setSolved] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const hints = Array.isArray(task.hints) && task.hints.length
    ? task.hints
    : task.hint ? [task.hint] : [];
  const explainedError = result?.error ? explainPythonError(result.error) : null;
  const errorLine = explainedError?.line;
  const runLabel = runStatus === 'loading' ? 'Загружаем Python…' : 'Выполняем…';

  const handleCodeChange = (nextCode) => {
    setCode(nextCode);
    try { window.localStorage.setItem(draftKey, nextCode); } catch { /* draft remains in memory */ }
  };

  const clearDraft = () => {
    setCode(task.starterCode || '');
    try { window.localStorage.removeItem(draftKey); } catch { /* ignore storage errors */ }
    setResult(null);
  };

  const execute = async (check = false) => {
    if (busy) return;
    setBusy(true);
    setRunStatus('loading');
    setResult(null);

    let response;
    try {
      response = await runPython(code, { inputs, onStatus: setRunStatus });
    } catch (error) {
      response = { ok: false, output: [], error: error?.message || 'Не удалось запустить Python.' };
    } finally {
      setBusy(false);
      setRunStatus('idle');
    }

    if (check && response.ok) {
      const expected = String(task.expectedOutput ?? '').trim();
      const actual = (response.output || []).join('\n').trim();
      const passed = actual === expected;
      setResult({ ...response, passed, expected });
      if (passed && !solved) {
        setSolved(true);
        onSolved?.(task.id);
      }
    } else {
      setResult({ ...response, passed: false });
    }
  };

  return <div className="practice">
    <div className="practice__description">
      <h4 className="practice__title">{task.title}</h4>
      <p className="practice__text">{task.description}</p>
      {hints.length ? (
        <div className="practice__hint">
          {hintIndex > 0 ? (
            <p className="practice__criteria"><strong>Подсказка {hintIndex} из {hints.length}: </strong>{hints[hintIndex - 1]}</p>
          ) : null}
          {hintIndex < hints.length ? (
            <button type="button" className="button button--ghost button--small" onClick={() => setHintIndex((current) => Math.min(current + 1, hints.length))}>
              {hintIndex === 0 ? 'Показать подсказку' : 'Следующая подсказка'}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
    <div className="practice__workspace">
      <CodeEditor
        value={code}
        onChange={handleCodeChange}
        onRun={() => execute(false)}
        errorLine={errorLine ? Number(errorLine) : null}
        label={'Редактор Python: ' + task.title}
      />
      <label className="python-input-label">
        Данные для input() (каждое значение с новой строки)
        <textarea className="python-input" value={inputs} onChange={(event) => setInputs(event.target.value)} rows={2} />
      </label>
      <div className="practice__actions">
        <button type="button" className="button button--ghost" onClick={clearDraft} disabled={busy || isCompleted}>Сбросить пример</button>
        <button type="button" className="button button--ghost" onClick={() => execute(false)} disabled={busy || isCompleted}>
          {busy ? runLabel : 'Запустить'}
        </button>
        <button type="button" className="button button--primary" onClick={() => execute(true)} disabled={busy || isCompleted}>
          {busy ? runLabel : 'Проверить'}
        </button>
        {isCompleted ? <span className="badge badge--success">Выполнено</span> : null}
      </div>
      {result ? (
        <div className={'feedback ' + (result.passed ? 'feedback--success' : result.ok ? 'feedback--idle' : 'feedback--error')} role="status" aria-live="polite">
          <p className="feedback__title">{result.passed ? 'Всё верно! 🎉' : result.ok ? 'Код выполнен' : 'Ошибка выполнения'}</p>
          {explainedError ? <div className="python-error-explanation"><p className="python-error-explanation__title">{explainedError.title}{explainedError.line ? ` · строка ${explainedError.line}` : ''}</p><p>{explainedError.message}</p><p className="python-error-explanation__hint">{explainedError.hint}</p><details><summary>Техническое сообщение</summary><pre className="feedback__error-message">{result.error}</pre></details></div> : null}
          <div className="python-console-heading">
            <p className="feedback__console-title">Вывод программы</p>
            <button type="button" className="button button--ghost button--small" onClick={() => setResult(null)}>Очистить вывод</button>
          </div>
          <pre className="feedback__console">{result.output?.join('\n') || 'Нет вывода'}</pre>
          {result.ok && !result.passed && result.expected !== undefined ? <p>Ожидаемый вывод: <code>{result.expected || '(пусто)'}</code></p> : null}
        </div>
      ) : null}
      <p className="python-editor-shortcut">Ctrl/⌘ + Enter — запустить код. Черновик сохраняется в этом браузере.</p>
    </div>
  </div>;
}
