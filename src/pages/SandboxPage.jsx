import { useEffect, useState } from 'react';
import CodeEditor from '../components/CodeEditor';
import { runPython } from '../utils/pythonRunner';
import { explainPythonError } from '../utils/pythonErrors';

const STARTER = "name = input('Как тебя зовут? ')\nprint(f'Привет, {name}!')";

export default function SandboxPage() {
  const [code, setCode] = useState(STARTER);
  const [inputs, setInputs] = useState('Ученик');
  const [output, setOutput] = useState([]);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [runStatus, setRunStatus] = useState('idle');

  useEffect(() => { document.title = 'Песочница Python — Код в игре'; }, []);

  const execute = async () => {
    if (running) return;
    setRunning(true);
    setRunStatus('loading');
    setError('');
    setOutput([]);

    try {
      const result = await runPython(code, { inputs, timeout: 5000, onStatus: setRunStatus });
      setOutput(Array.isArray(result.output) ? result.output : []);
      if (!result.ok) setError(result.error || 'Не удалось выполнить программу.');
    } catch (runError) {
      setError(runError?.message || 'Не удалось выполнить программу.');
    } finally {
      setRunning(false);
      setRunStatus('idle');
    }
  };

  const runLabel = runStatus === 'loading' ? 'Загружаем Python…' : 'Выполняется…';
  const explainedError = error ? explainPythonError(error) : null;

  return (
    <div className="sandbox-page">
      <header className="sandbox-heading">
        <p className="profile-eyebrow">СВОБОДНАЯ ПРАКТИКА</p>
        <h1>Песочница Python</h1>
        <p>Пиши код, экспериментируй и проверяй идеи без привязки к урокам.</p>
      </header>
      <section className="sandbox-panel">
        <div className="sandbox-toolbar"><span>main.py</span><span>Python · Pyodide</span></div>
        <CodeEditor value={code} onChange={setCode} errorLine={explainedError?.line} label="Редактор Python в песочнице" minRows={16} onRun={execute} />
        <label className="profile-label" htmlFor="sandbox-inputs">Ввод для input() — каждое значение с новой строки</label>
        <textarea id="sandbox-inputs" className="field__input sandbox-inputs" value={inputs} onChange={(event) => setInputs(event.target.value)} rows={3} />
        <div className="sandbox-run-row">
          <button type="button" className="button button--primary" onClick={execute} disabled={running}>
            {running ? runLabel : '▶ Запустить код'}
          </button>
          <button type="button" className="button button--ghost" onClick={() => { setCode(STARTER); setOutput([]); setError(''); }}>Сбросить пример</button>
          <span>Ctrl / ⌘ + Enter — запуск</span>
        </div>
      </section>
      <section className="sandbox-console" aria-live="polite">
        <div className="sandbox-toolbar">
          <strong>Консоль</strong>
          <button type="button" className="button button--ghost button--small" onClick={() => { setOutput([]); setError(''); }}>Очистить вывод</button>
        </div>
        {error ? <div className="python-error-explanation"><p className="python-error-explanation__title">{explainedError.title}{explainedError.line ? ` · строка ${explainedError.line}` : ''}</p><p>{explainedError.message}</p><p className="python-error-explanation__hint">{explainedError.hint}</p><details><summary>Техническое сообщение</summary><pre className="sandbox-error">{error}</pre></details></div> : output.length ? <pre>{output.join('\n')}</pre> : <p>Результат выполнения появится здесь.</p>}
      </section>
      <p className="sandbox-note">Код выполняется в браузере через Pyodide. Не вводи в программы личные данные и не используй песочницу для кода, которому не доверяешь.</p>
    </div>
  );
}
