import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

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

function Visualizer() {
  const [code, setCode] = useState('total = 0\nfor number in range(1, 5):\n    total += number\n    print("Шаг:", number, "Сумма:", total)\n\nmessage = "Готово!"\nprint(message)');
  const [steps, setSteps] = useState([]);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState('');
  const workerRef = useRef(null);
  const run = () => {
    workerRef.current?.terminate();
    const worker = new Worker(new URL('../workers/visualizer.worker.js', import.meta.url));
    workerRef.current = worker;
    setSteps([]); setIndex(0); setError(''); setOutput(''); setBusy(true);
    const id = Date.now();
    worker.onmessage = ({ data }) => {
      if (data.id !== id) return;
      if (data.type === 'step') setSteps(current => [...current, { line: data.line, variables: data.variables }]);
      if (data.type === 'output') setOutput(value => value + data.value);
      if (data.type === 'error') { setError(data.error); setBusy(false); worker.terminate(); }
      if (data.type === 'done') { setBusy(false); worker.terminate(); }
    };
    worker.onerror = event => { setError(event.message || 'Не удалось запустить визуализатор.'); setBusy(false); worker.terminate(); };
    const runtimeUrl = new URL(import.meta.env.BASE_URL + 'pyodide/pyodide.js', window.location.href).href;
    worker.postMessage({ id, code, runtimeUrl });
  };
  const lines = code.split('\n');
  const current = steps[index];
  const previous = steps[index - 1];
  const variableRows = current ? Object.entries(current.variables) : [];
  const changedNames = current ? variableRows.filter(([name, value]) => previous?.variables?.[name] !== value).map(([name]) => name) : [];
  return <section className="tools-card visualizer">
    <div className="tools-card__heading">
      <div><span className="profile-eyebrow">PYTHON EXECUTION LAB</span><h2>Визуализатор Python</h2></div>
      <button className="button button--primary" onClick={run} disabled={busy}>{busy ? 'Выполняется…' : '▶ Запустить код'}</button>
    </div>
    <p className="tools-muted">Смотри, как программа выполняется, какие ветки срабатывают и как меняются значения переменных. Код исполняется настоящим Python в Pyodide.</p>
    <label className="visualizer__editor-label" htmlFor="visualizer-code">ТВОЙ PYTHON-КОД</label>
    <textarea id="visualizer-code" className="tools-code visualizer__editor" value={code} onChange={e => setCode(e.target.value)} spellCheck="false" aria-label="Код для визуализации" />
    <div className="visualizer__actions">
      <button className="button button--primary" onClick={run} disabled={busy}>Запустить визуализацию</button>
      <button className="button button--ghost" onClick={() => { setCode('total = 0\nfor number in range(1, 5):\n    total += number\n    print("Шаг:", number, "Сумма:", total)\n\nmessage = "Готово!"\nprint(message)'); setSteps([]); setIndex(0); setOutput(''); setError(''); }}>Сбросить пример</button>
    </div>
    {error && <pre className="tools-error visualizer__error">{error}</pre>}
    {busy && <p className="tools-muted" role="status">Выполняем программу и записываем шаги…</p>}
    {steps.length > 0 && <div className="visualizer__workspace">
      <div className="visualizer__panel">
        <div className="visualizer__panel-title"><span>01 / ХОД ВЫПОЛНЕНИЯ</span><span>{steps.length} шагов</span></div>
        <div className="visualizer__source" aria-label="Исходный код с текущей строкой">
          {lines.map((line, i) => <div key={i} className={current?.line === i + 1 ? 'visualizer__line visualizer__line--active' : 'visualizer__line'}><span>{i + 1}</span><code>{line || ' '}</code>{current?.line === i + 1 && <b>▶</b>}</div>)}
        </div>
      </div>
      <div className="visualizer__panel">
        <div className="visualizer__panel-title"><span>02 / ПЕРЕМЕННЫЕ</span><span>{variableRows.length} значений</span></div>
        {variableRows.length ? <div className="visualizer__variables">{variableRows.map(([name, value]) => <div className={changedNames.includes(name) ? 'visualizer__variable visualizer__variable--changed' : 'visualizer__variable'} key={name}><span><code>{name}</code>{changedNames.includes(name) && <small>изменилось</small>}</span><strong>{value}</strong></div>)}</div> : <p className="tools-muted">На этом шаге переменных ещё нет.</p>}
        <div className="visualizer__hint">{current ? 'Последний снимок состояния после выполнения строки ' + current.line : 'Выбери шаг, чтобы посмотреть состояние программы.'}</div>
      </div>
      <div className="visualizer__panel visualizer__timeline">
        <div className="visualizer__panel-title"><span>03 / НАВИГАЦИЯ ПО ШАГАМ</span><span>{index + 1} / {steps.length}</span></div>
        <input aria-label="Выбрать шаг выполнения" type="range" min="0" max={Math.max(0, steps.length - 1)} value={index} onChange={e => setIndex(Number(e.target.value))} />
        <div className="visualizer__controls"><button className="button button--ghost" onClick={() => setIndex(i => Math.max(0, i - 1))} disabled={index === 0}>← Назад</button><button className="button button--primary" onClick={() => setIndex(i => Math.min(steps.length - 1, i + 1))} disabled={index >= steps.length - 1}>Следующий шаг →</button></div>
      </div>
      <div className="visualizer__panel">
        <div className="visualizer__panel-title"><span>04 / ВЫВОД ПРОГРАММЫ</span><span>stdout</span></div>
        <pre className="visualizer__output">{output || 'Программа пока ничего не вывела.'}</pre>
      </div>
    </div>}
    <p className="tools-footnote">Визуализация строится по реально выполненным инструкциям: видны присваивания, ветвления, циклы и снимки локальных переменных. Это запись выполнения, которую можно просматривать назад и вперёд; это не интерактивная остановка интерпретатора. input() и некоторые динамические конструкции пока не поддерживаются.</p>
  </section>;
}

export default function ToolsPage() {
  const [tab, setTab] = useState('visualizer');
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
      {[['visualizer','Визуализатор'],['tasks','Случайные задания'],['cheats','Шпаргалка']].map(([id,label]) => <button key={id} className={tab === id ? 'tools-tab tools-tab--active' : 'tools-tab'} onClick={() => setTab(id)}>{label}</button>)}
    </nav>
    {tab === 'visualizer' && <Visualizer />}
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