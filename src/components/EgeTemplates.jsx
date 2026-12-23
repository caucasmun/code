import { useMemo, useState } from 'react';
import { EGE_TASKS } from '../data/egeTemplates';
import { runPython } from '../utils/pythonRunner';

export default function EgeTemplates() {
  const [taskNumber, setTaskNumber] = useState(1);
  const task = useMemo(() => EGE_TASKS.find((item) => item.n === taskNumber) || EGE_TASKS[0], [taskNumber]);
  const [templateIndex, setTemplateIndex] = useState(0);
  const template = task.templates[Math.min(templateIndex, task.templates.length - 1)];
  const [code, setCode] = useState(template.code);
  const [output, setOutput] = useState([]);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const chooseTask = (value) => {
    const next = EGE_TASKS.find((item) => item.n === Number(value)) || EGE_TASKS[0];
    setTaskNumber(next.n);
    setTemplateIndex(0);
    setCode(next.templates[0].code);
    setOutput([]);
    setError('');
    setStatus('');
  };

  const chooseTemplate = (value) => {
    const index = Number(value);
    setTemplateIndex(index);
    setCode(task.templates[index].code);
    setOutput([]);
    setError('');
    setStatus('');
  };

  const execute = async () => {
    if (running) return;
    setRunning(true);
    setOutput([]);
    setError('');
    setStatus('Загружаем Python…');
    try {
      const result = await runPython(code, {
        timeout: 10000,
        onStatus: (value) => setStatus(value === 'loading' ? 'Загружаем Python…' : 'Выполняем программу…'),
        onOutput: (line) => setOutput((current) => [...current, line]),
      });
      if (!result.ok) setError(result.error || 'Не удалось выполнить программу.');
      if (result.ok && !(result.output || []).length) setOutput((current) => current.length ? current : ['Программа выполнена без вывода.']);
    } catch (runError) {
      setError(runError?.message || 'Ошибка запуска Python.');
    } finally {
      setRunning(false);
      setStatus('');
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError('Браузер не разрешил копирование. Выдели код вручную.');
    }
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ege-task-' + task.n + '.py';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="tools-card ege-library">
      <div className="tools-card__heading">
        <div>
          <span className="profile-eyebrow">ЕГЭ · ИНФОРМАТИКА · № 1–23</span>
          <h2>Шаблоны и шпаргалки ЕГЭ</h2>
          <p className="tools-muted">Выбери номер задания, загрузи заготовку, измени данные и запусти Python прямо здесь.</p>
        </div>
        <span className="ege-library__count">23 задания</span>
      </div>

      <div className="ege-picker">
        <div className="ege-picker__top">
          <div><span className="profile-eyebrow">НАВИГАЦИЯ ПО КИМ</span><h3>Выбери задание</h3><p>23 темы · нажми на номер, чтобы открыть нужный шаблон</p></div>
          <div className="ege-picker__progress"><strong>{String(taskNumber).padStart(2,'0')}</strong><span>/ 23</span></div>
        </div>
        <div className="ege-picker__grid" role="group" aria-label="Выбор задания ЕГЭ">
          {EGE_TASKS.map((item) => <button type="button" key={item.n}
            className={taskNumber === item.n ? 'ege-picker__item ege-picker__item--active' : 'ege-picker__item'}
            onClick={() => chooseTask(item.n)} aria-pressed={taskNumber === item.n}>
            <span className="ege-picker__number">{String(item.n).padStart(2,'0')}</span>
            <span className="ege-picker__name">{item.area}</span>
            {taskNumber === item.n && <span className="ege-picker__check">✓</span>}
          </button>)}
        </div>
        <div className="ege-picker__selected"><span>ВЫБРАНО</span><strong>Задание № {task.n} · {task.area}</strong><span>{task.templates.length} {task.templates.length === 1 ? 'шаблон' : 'шаблона'}</span></div>
        <label className="tools-field ege-picker__template">Вариант шаблона
          <select value={templateIndex} onChange={(event) => chooseTemplate(event.target.value)}>
            {task.templates.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
          </select>
        </label>
      </div>

      <div className="ege-library__topic">
        <span>ЗАДАНИЕ № {task.n}</span><b>{task.area}</b>
      </div>
      <h3 className="ege-library__title">{task.title}</h3>
      <div className="ege-explanation ege-explanation--task">
        <div className="ege-explanation__eyebrow">КАК ПОДОЙТИ К РЕШЕНИЮ</div>
        <p>{task.explanation}</p>
        {task.approach?.length > 0 && <ol className="ege-explanation__steps">{task.approach.map((step, index) => <li key={index}><span>{index + 1}</span><p>{step}</p></li>)}</ol>}
      </div>
      <p className="tools-muted">Это учебная заготовка с демонстрационными данными. Перед решением варианта замени их на значения из своего условия и проверь границы перебора.</p>

      <div className="ege-library__editor-head"><span>PYTHON EDITOR</span><span>Python 3 · Pyodide</span></div>
      <textarea className="tools-code ege-library__editor" value={code} onChange={(event) => setCode(event.target.value)} spellCheck="false" aria-label="Редактор шаблона ЕГЭ" />
      <details className="ege-explanation ege-explanation--code" open>
        <summary>Как работает этот код</summary>
        <p>{template.explanation}</p>
      </details>
      <div className="ege-library__actions">
        <button type="button" className="button button--primary" onClick={execute} disabled={running}>{running ? 'Выполняется…' : '▶ Запустить код'}</button>
        <button type="button" className="button button--ghost" onClick={copyCode}>{copied ? 'Скопировано' : 'Копировать код'}</button>
        <button type="button" className="button button--ghost" onClick={downloadCode}>↓ Скачать .py</button>
        <button type="button" className="button button--ghost" onClick={() => { setCode(template.code); setOutput([]); setError(''); }}>Сбросить шаблон</button>
      </div>

      {(running || output.length > 0 || error) && <div className="ege-library__console">
        <div className="ege-library__console-head"><b>Результат выполнения</b>{running && <span>{status}</span>}</div>
        {output.length > 0 && <pre>{output.join('\n')}</pre>}
        {error && <pre className="tools-error">{error}</pre>}
      </div>}
      <p className="tools-footnote">Шаблоны созданы как учебные примеры по темам из приложенной шпаргалки. Они не содержат готовых ответов к конкретным вариантам: подставляй данные из условия и самостоятельно проверяй решение.</p>
    </section>
  );
}
