import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import EgeTemplates from '../components/EgeTemplates';

const TOPICS = [
  { id: 'basics', name: 'Переменные', level: 'Лёгкая', title: 'Создай переменную', task: 'Создай переменную age со значением 16 и выведи её с помощью print().', hint: 'age = 16', test: /age\s*=\s*16/ },
  { id: 'conditions', name: 'Условия', level: 'Лёгкая', title: 'Проверка числа', task: 'Создай переменную number. Если число больше 0, выведи «Положительное».', hint: 'if number > 0:', test: /if\s+number\s*>\s*0/ },
  { id: 'loops', name: 'Циклы', level: 'Средняя', title: 'Счётчик', task: 'Используй цикл for, чтобы вывести числа от 1 до 5.', hint: 'for number in range(1, 6):', test: /for\s+\w+\s+in\s+range/ },
  { id: 'lists', name: 'Списки', level: 'Средняя', title: 'Список покупок', task: 'Создай список shopping с тремя товарами и выведи его.', hint: 'shopping = ["хлеб", "молоко", "яблоки"]', test: /shopping\s*=\s*\[/ },
  { id: 'functions', name: 'Функции', level: 'Сложная', title: 'Своя функция', task: 'Создай функцию greet(), которая выводит приветствие.', hint: 'def greet():', test: /def\s+greet\s*\(/ },
];

const CHEATS = [
  { title: 'Переменные', code: 'name = "Аня"\nage = 16', text: 'Переменная хранит значение. Python сам определяет тип данных.' },
  { title: 'Условия if / elif / else', code: 'age = 16\nif age >= 18:\n    print("Можно")\nelse:\n    print("Пока нельзя")', text: 'Условия позволяют выполнять разные команды в зависимости от проверки.' },
  { title: 'Список list', code: 'fruits = ["яблоко", "груша"]\nfruits.append("слива")\nprint(fruits[0])', text: 'Список хранит несколько значений. Индексация начинается с нуля.' },
  { title: 'Словарь dict', code: 'user = {"name": "Аня", "age": 16}\nprint(user["name"])', text: 'Словарь хранит пары «ключ: значение».' },
  { title: 'Цикл for', code: 'for number in range(1, 4):\n    print(number)', text: 'for перебирает элементы последовательности.' },
  { title: 'Цикл while', code: 'count = 3\nwhile count > 0:\n    print(count)\n    count -= 1', text: 'while повторяет блок, пока условие истинно.' },
  { title: 'Функции', code: 'def add(a, b):\n    return a + b\n\nprint(add(2, 3))', text: 'Функция объединяет команды и может возвращать результат через return.' },
  { title: 'Строки', code: 'name = "Мир"\nprint(f"Привет, {name}!")', text: 'f-строки позволяют вставлять значения переменных в текст.' },
];

function downloadPython(code, filename = 'main.py') {
  const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = filename; link.click();
  URL.revokeObjectURL(url);
}

function explainStep(line, previous, current) {
  const clean = (line || '').trim();
  if (!clean) return 'Python перешёл к следующей строке.';
  if (/^#/.test(clean)) return 'Это комментарий: он помогает человеку читать код и не выполняется Python.';
  if (/^(if|elif)\b/.test(clean)) return 'Python проверяет условие и выбирает, какой блок кода выполнить.';
  if (/^else\s*:/.test(clean)) return 'Предыдущее условие не подошло, поэтому программа переходит в блок else.';
  if (/^for\b/.test(clean)) return 'Начинается или продолжается цикл: Python берёт следующий элемент последовательности.';
  if (/^while\b/.test(clean)) return 'Python снова проверяет условие цикла. Если оно истинно, тело цикла выполняется ещё раз.';
  if (/^def\b/.test(clean)) return 'Python создаёт функцию. Её команды выполнятся, когда функцию вызовут.';
  if (/^return\b/.test(clean)) return 'Функция возвращает результат туда, откуда её вызвали.';
  if (/^print\s*\(/.test(clean)) return 'Команда print() отправляет значение в вывод программы.';
  if (/^import\b|^from\b/.test(clean)) return 'Python подключает модуль, чтобы использовать готовые инструменты.';
  const assignment = clean.match(/^([A-Za-z_]\w*)\s*(?:\+=|-=|\*=|\/=|=)/);
  if (assignment) {
    const name = assignment[1];
    const oldValue = previous?.variables?.[name];
    const newValue = current?.variables?.[name];
    if (oldValue === undefined) return 'Создаётся переменная ' + name + '. В ней теперь хранится ' + (newValue ?? 'новое значение') + '.';
    if (oldValue !== newValue) return 'Значение ' + name + ' изменилось: было ' + oldValue + ', стало ' + newValue + '.';
    return 'Python обработал присваивание переменной ' + name + '.';
  }
  if (clean.includes('(')) return 'Python выполняет выражение или вызывает функцию. Посмотри, как изменились значения в памяти.';
  return 'Python выполнил эту инструкцию. Сравни память до и после шага.';
}

function Visualizer() {
  const initialCode = 'total = 0\nfor number in range(1, 5):\n    total += number\n    print("Шаг:", number, "Сумма:", total)\n\nmessage = "Готово!"\nprint(message)';
  const [code, setCode] = useState(initialCode);
  const [steps, setSteps] = useState([]);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(850);
  const [error, setError] = useState('');
  const [output, setOutput] = useState('');
  const workerRef = useRef(null);

  useEffect(() => {
    if (!playing || !steps.length) return undefined;
    const timer = window.setInterval(() => {
      setIndex(current => {
        if (current >= steps.length - 1) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, speed);
    return () => window.clearInterval(timer);
  }, [playing, speed, steps.length]);

  useEffect(() => () => workerRef.current?.terminate(), []);

  const run = () => {
    workerRef.current?.terminate();
    const worker = new Worker(new URL('../workers/visualizer.worker.js', import.meta.url));
    workerRef.current = worker;
    setSteps([]);
    setIndex(0);
    setPlaying(false);
    setError('');
    setOutput('');
    setBusy(true);
    const id = Date.now();
    worker.onmessage = ({ data }) => {
      if (data.id !== id) return;
      if (data.type === 'step') setSteps(current => [...current, {
        line: data.line, variables: data.variables || {}, stack: data.stack || []
      }]);
      if (data.type === 'output') setOutput(value => value + data.value);
      if (data.type === 'error') {
        setError(data.error); setBusy(false); worker.terminate();
      }
      if (data.type === 'done') { setBusy(false); worker.terminate(); }
    };
    worker.onerror = event => {
      setError(event.message || 'Не удалось запустить визуализатор.');
      setBusy(false); worker.terminate();
    };
    const runtimeUrl = new URL(import.meta.env.BASE_URL + 'pyodide/pyodide.js', window.location.href).href;
    worker.postMessage({ id, code, runtimeUrl });
  };

  const lines = code.split('\n');
  const current = steps[index];
  const previous = steps[index - 1];
  const variableRows = current ? Object.entries(current.variables) : [];
  const changedNames = current
    ? [...new Set([...Object.keys(previous?.variables || {}), ...Object.keys(current.variables)])]
      .filter(name => previous?.variables?.[name] !== current.variables[name])
    : [];
  const currentLine = current?.line ? lines[current.line - 1] : '';
  const progress = steps.length > 1 ? ((index + 1) / steps.length) * 100 : 0;

  return <section className="tools-card visualizer">
    <div className="visualizer__hero">
      <div><span className="profile-eyebrow">PYTHON EXECUTION LAB</span><h2>Посмотри, как думает Python</h2>
        <p>Запусти свой код и исследуй каждый шаг: от первой переменной до результата.</p></div>
      <div className="visualizer__orb" aria-hidden="true"><span>Py</span><i /><i /><i /></div>
    </div>
    <div className="visualizer__editor-head">
      <label className="visualizer__editor-label" htmlFor="visualizer-code">РЕДАКТОР КОДА</label>
      <span className="visualizer__editor-meta">Python 3 · Pyodide</span>
    </div>
    <textarea id="visualizer-code" className="tools-code visualizer__editor" value={code}
      onChange={event => setCode(event.target.value)} spellCheck="false" aria-label="Код для визуализации" />
    <div className="visualizer__actions">
      <button className="button button--primary" onClick={run} disabled={busy}>{busy ? 'Выполняется…' : '▶ Запустить визуализацию'}</button>
      <button className="button button--ghost" onClick={() => {
        setCode(initialCode); setSteps([]); setIndex(0); setOutput(''); setError(''); setPlaying(false);
      }}>Восстановить пример</button>
    </div>
    {error && <pre className="tools-error visualizer__error">{error}</pre>}
    {busy && <div className="visualizer__loading"><span className="visualizer__pulse" /> Python выполняет программу и записывает каждый шаг…</div>}
    {steps.length > 0 && <div className="visualizer__lab">
      <div className="visualizer__overview">
        <div><span className="visualizer__metric-label">ШАГ ВЫПОЛНЕНИЯ</span><strong>{index + 1}<small> / {steps.length}</small></strong></div>
        <div><span className="visualizer__metric-label">СТРОКА КОДА</span><strong>{current?.line ?? '—'}</strong></div>
        <div><span className="visualizer__metric-label">ПЕРЕМЕННЫЕ</span><strong>{variableRows.length}</strong></div>
        <div><span className="visualizer__metric-label">ВЛОЖЕННОСТЬ</span><strong>{Math.max(0, (current?.stack?.length || 1) - 1)}</strong></div>
      </div>
      <div className="visualizer__progress"><span style={{ width: progress + '%' }} /></div>
      <div className="visualizer__grid">
        <section className="visualizer__panel visualizer__panel--source">
          <div className="visualizer__panel-title"><span>01</span><b>Выполнение кода</b><small>LIVE TRACE</small></div>
          <div className="visualizer__source" aria-label="Исходный код с текущей строкой">
            {lines.map((line, lineIndex) => <div key={lineIndex}
              className={current?.line === lineIndex + 1 ? 'visualizer__line visualizer__line--active' : 'visualizer__line'}>
              <span>{String(lineIndex + 1).padStart(2, '0')}</span><code>{line || ' '}</code>
              {current?.line === lineIndex + 1 && <b>▶</b>}
            </div>)}
          </div>
        </section>
        <section className="visualizer__panel visualizer__panel--memory">
          <div className="visualizer__panel-title"><span>02</span><b>Память программы</b><small>{variableRows.length} OBJECTS</small></div>
          {variableRows.length ? <div className="visualizer__memory">
            {variableRows.map(([name, value]) => <article key={name}
              className={changedNames.includes(name) ? 'visualizer__memory-card visualizer__memory-card--changed' : 'visualizer__memory-card'}>
              <div><span className="visualizer__memory-dot" /><code>{name}</code></div>
              <strong key={value}>{value}</strong>
              {changedNames.includes(name) && <small>{previous?.variables?.[name] === undefined ? 'создано' : 'значение обновлено'}</small>}
            </article>)}
          </div> : <div className="visualizer__empty">Переменные появятся здесь, когда программа начнёт их создавать.</div>}
        </section>
        <section className="visualizer__panel visualizer__panel--explain">
          <div className="visualizer__panel-title"><span>03</span><b>Что сейчас происходит?</b><small>ПРОСТЫМИ СЛОВАМИ</small></div>
          <div className="visualizer__explain-icon">✳</div>
          <p>{explainStep(currentLine, previous, current)}</p>
          <div className="visualizer__code-caption"><span>ТЕКУЩАЯ ИНСТРУКЦИЯ</span><code>{currentLine?.trim() || 'Переход между строками'}</code></div>
        </section>
        <section className="visualizer__panel visualizer__panel--stack">
          <div className="visualizer__panel-title"><span>04</span><b>Стек вызовов</b><small>CALL STACK</small></div>
          <div className="visualizer__stack">
            {(current?.stack || []).slice().reverse().map((name, stackIndex) =>
              <div className={stackIndex === 0 ? 'visualizer__stack-item visualizer__stack-item--active' : 'visualizer__stack-item'} key={stackIndex}>
                <span>{stackIndex === 0 ? '●' : '↳'}</span><code>{name}</code>
                {stackIndex === 0 && <small>сейчас выполняется</small>}
              </div>)}
          </div>
        </section>
        <section className="visualizer__panel visualizer__panel--timeline">
          <div className="visualizer__panel-title"><span>05</span><b>Путешествие по программе</b><small>{Math.round(progress)}%</small></div>
          <input aria-label="Выбрать шаг выполнения" type="range" min="0" max={Math.max(0, steps.length - 1)}
            value={index} onChange={event => { setPlaying(false); setIndex(Number(event.target.value)); }} />
          <div className="visualizer__playback">
            <button className="button button--ghost" onClick={() => { setPlaying(false); setIndex(0); }} disabled={index === 0}>↤ В начало</button>
            <button className="button button--ghost" onClick={() => { setPlaying(false); setIndex(value => Math.max(0, value - 1)); }} disabled={index === 0}>← Назад</button>
            <button className="button button--primary" onClick={() => {
              if (index >= steps.length - 1) setIndex(0);
              setPlaying(value => !value);
            }} disabled={steps.length < 2}>{playing ? 'Ⅱ Пауза' : index >= steps.length - 1 ? '↻ Повторить' : '▶ Автопоказ'}</button>
            <button className="button button--ghost" onClick={() => { setPlaying(false); setIndex(value => Math.min(steps.length - 1, value + 1)); }} disabled={index >= steps.length - 1}>Далее →</button>
            <label className="visualizer__speed">Скорость<select value={speed} onChange={event => setSpeed(Number(event.target.value))}>
              <option value="1400">0.5×</option><option value="850">1×</option><option value="400">2×</option>
            </select></label>
          </div>
        </section>
        <section className="visualizer__panel visualizer__panel--output">
          <div className="visualizer__panel-title"><span>06</span><b>Результат программы</b><small>TERMINAL</small></div>
          <pre className="visualizer__output">{output || 'Программа пока ничего не вывела.'}</pre>
        </section>
      </div>
    </div>}
    <p className="tools-footnote">Используется трассировка реального выполнения Python. Снимки показывают переменные и стек вызовов на выполненных строках. Визуализация ограничена 1200 шагами за один запуск; input() и некоторые динамические возможности Python пока не поддерживаются.</p>
  </section>;
}

export default function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(() => searchParams.get('tab') === 'ege' ? 'ege' : 'visualizer');
  const [topic, setTopic] = useState('all');
  const [task, setTask] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [filter, setFilter] = useState('');
  const visibleCheats = useMemo(() => CHEATS.filter(item => item.title.toLowerCase().includes(filter.toLowerCase())), [filter]);
  const pickTask = () => {
    const pool = topic === 'all' ? TOPICS : TOPICS.filter(item => item.id === topic);
    setTask(pool[Math.floor(Math.random() * pool.length)]); setAnswer(''); setFeedback('');
  };
  return <div className="tools-page">
    <header className="sandbox-heading"><p className="profile-eyebrow">ИНСТРУМЕНТЫ ДЛЯ ПРАКТИКИ</p><h1>Инструменты Python</h1><p>Исследуй код, тренируйся и быстро находи нужные конструкции.</p></header>
    <nav className="tools-tabs" aria-label="Инструменты">
      {[['visualizer','Визуализатор'],['tasks','Случайные задания'],['cheats','Шпаргалка'],['ege','ЕГЭ по информатике']].map(([id,label]) => <button key={id} className={tab === id ? 'tools-tab tools-tab--active' : 'tools-tab'} onClick={() => { setTab(id); setSearchParams(id === 'visualizer' ? {} : { tab: id }); }}>{label}</button>)}
    </nav>
    {tab === 'visualizer' && <Visualizer />}
    {tab === 'ege' && <EgeTemplates />}
    {tab === 'tasks' && <section className="tools-card">
      <div className="tools-card__heading"><div><span className="profile-eyebrow">ТРЕНИРОВКА</span><h2>Случайное задание</h2></div></div>
      <label className="tools-field">Тема<select value={topic} onChange={e => setTopic(e.target.value)}><option value="all">Любая тема</option>{TOPICS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <button className="button button--primary" onClick={pickTask}>🎲 Получить задание</button>
      {task && <div className="tools-task"><div className="tools-task__meta">{task.name} · {task.level}</div><h3>{task.title}</h3><p>{task.task}</p><textarea className="tools-code tools-code--answer" value={answer} onChange={e => { setAnswer(e.target.value); setFeedback(''); }} placeholder="Напиши решение на Python…" /><div className="tools-task__actions"><button className="button button--ghost" onClick={() => setFeedback('Подсказка: ' + task.hint)}>Подсказка</button><button className="button button--primary" onClick={() => setFeedback(task.test.test(answer) ? 'Похоже, нужная конструкция есть! Запусти код в песочнице, чтобы проверить результат.' : 'Пока не найден нужный фрагмент. Попробуй ещё раз или воспользуйся подсказкой.')}>Проверить</button><button className="button button--ghost" onClick={() => downloadPython(answer)}>Скачать .py</button></div>{feedback && <p className="tools-feedback">{feedback}</p>}</div>}
    </section>}
    {tab === 'cheats' && <section className="tools-card"><div className="tools-card__heading"><div><span className="profile-eyebrow">КРАТКИЙ СПРАВОЧНИК</span><h2>Шпаргалка Python</h2></div></div><input className="tools-search" value={filter} onChange={e => setFilter(e.target.value)} placeholder="Найти тему…" aria-label="Поиск по шпаргалке" />{visibleCheats.map(item => <details className="tools-cheat" key={item.title}><summary>{item.title}</summary><p>{item.text}</p><pre><code>{item.code}</code></pre><button className="button button--ghost button--small" onClick={() => downloadPython(item.code, 'example.py')}>Скачать пример</button></details>)}</section>}
    <p className="tools-back"><Link to="/sandbox">Открыть песочницу →</Link></p>
  </div>;
}