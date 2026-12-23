import { useEffect, useState } from 'react';
import CodeEditor from '../components/CodeEditor';
import PythonConsole from '../components/PythonConsole';
import { runPython, submitPythonInput } from '../utils/pythonRunner';
import { explainPythonError } from '../utils/pythonErrors';

function downloadCurrentPython(code) {
  const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'main.py'; link.click();
  URL.revokeObjectURL(url);
}

const STARTER = "name = input('Как тебя зовут? ')\nprint(f'Привет, {name}!')";

export default function SandboxPage() {
  const [code, setCode] = useState(STARTER);
  const [output, setOutput] = useState([]);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [runStatus, setRunStatus] = useState('idle');
  const [pendingPrompt, setPendingPrompt] = useState(null);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => { document.title = 'Песочница Python — Код в игре'; }, []);

  const execute = async () => {
    if (running) return;
    setRunning(true);
    setRunStatus('loading');
    setError('');
    setOutput([]);
    setPendingPrompt(null);
    setInputValue('');

    try {
      const result = await runPython(code, {
        timeout: 5000,
        onStatus: setRunStatus,
        onOutput: (line) => setOutput((current) => [...current, line]),
        onInput: (prompt) => setPendingPrompt(prompt),
      });
      if (!result.ok) setError(result.error || 'Не удалось выполнить программу.');
    } catch (runError) {
      setError(runError?.message || 'Не удалось выполнить программу.');
    } finally {
      setRunning(false);
      setRunStatus('idle');
      setPendingPrompt(null);
    }
  };

  const handleInputSubmit = () => {
    if (pendingPrompt === null) return;
    setOutput((current) => [...current, `${pendingPrompt}${inputValue}`]);
    submitPythonInput(inputValue);
    setInputValue('');
    setPendingPrompt(null);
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
        <div className="sandbox-run-row">
          <button type="button" className="button button--primary" onClick={execute} disabled={running}>
            {running ? runLabel : '▶ Запустить код'}
          </button>
          <button type="button" className="button button--ghost" onClick={() => downloadCurrentPython(code)}>↓ Скачать .py</button>
          <button type="button" className="button button--ghost" onClick={() => { setCode(STARTER); setOutput([]); setError(''); setPendingPrompt(null); }}>Сбросить пример</button>
          <span>Ctrl / ⌘ + Enter — запуск</span>
        </div>
      </section>
      <PythonConsole
        lines={output}
        pendingPrompt={pendingPrompt}
        inputValue={inputValue}
        onInputChange={setInputValue}
        onInputSubmit={handleInputSubmit}
        running={running}
        emptyText="Результат выполнения появится здесь."
        onClear={() => { setOutput([]); setError(''); }}
      />
      {error ? (
        <div className="python-error-explanation">
          <p className="python-error-explanation__title">{explainedError.title}{explainedError.line ? ` · строка ${explainedError.line}` : ''}</p>
          <p>{explainedError.message}</p>
          <p className="python-error-explanation__hint">{explainedError.hint}</p>
          <details><summary>Техническое сообщение</summary><pre className="sandbox-error">{error}</pre></details>
        </div>
      ) : null}
      <p className="sandbox-note">Код выполняется в браузере через Pyodide. Не вводи в программы личные данные и не используй песочницу для кода, которому не доверяешь.</p>
    </div>
  );
}
