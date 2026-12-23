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
  const [code, setCode] = useState('a = 5\nb = 10\nc = a + b\na = 20\nprint(c)');
  const [steps, setSteps] = useState([]);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const workerRef = useRef(null);
  const run = () => {
    workerRef.current?.terminate();
    const worker = new Worker(new URL('../workers/visualizer.worker.js', import.meta.url));
    workerRef.current = worker; setSteps([]); setIndex(0); setError(''); setBusy(true);
    const id = Date.now();
    worker.onmessage = ({ data }) => {
      if (data.id !== id) return;
      if (data.type === 'step') setSteps(current => [...current, { line: data.line, variables: data.variables }]);
      if (data.type === 'error') { setError(data.error); setBusy(false); worker.terminate(); }
      if (data.type === 'done') { setBusy(false); worker.terminate(); }
    };
    const runtimeUrl = new URL(import.meta.env.BASE_URL + 'pyodide/pyodide.js', window.location.href).href;
    worker.postMessage({ id, code, runtimeUrl });
  };
  const current = steps[index];
  const variableRows = current ? Object.entries(current.variables) : [];
  return <section className="tools-card">
    <div className="tools-card__heading"><div><span className="profile-eyebrow">ПОШАГОВОЕ ВЫПОЛНЕНИЕ</span><h2>Визуализатор Python</h2></div><button className="button button--primary" onClick={run} disabled={busy}>▶ Запустить</button></div>
    <p className="tools-muted">Показывает снимки переменных после выполнения строк. Код выполняется в Pyodide.</p>
    <textarea className="tools-code" value={code} onChange={e => setCode(e.target.value)} spellCheck="false" aria-label="Код для визуализации" />
    {error && <p className="tools-error">{error}</p>}
    {busy && <p className="tools-muted">Выполняем программу и собираем шаги…</p>}
    {steps.length > 0 && <div className="tools-trace">
      <div className="tools-trace__controls"><button className="button button--ghost" onClick={() => setIndex(i => Math.max(0, i - 1))} disabled={index === 0}>← Назад</button><span>Шаг {index + 1} из {steps.length}</span><button className="button button--ghost" onClick={() => setIndex(i => Math.min(steps.length - 1, i + 1))} disabled={index >= steps.length - 1}>Далее →</button></div>
      <p>Выполнена строка <strong>{current.line}</strong></p>
      <div className="tools-vars">{variableRows.length ? variableRows.map(([name, value]) => <div className="tools-var" key={name}><code>{name}</code><code>{value}</code></div>) : <p className="tools-muted">Пока нет переменных.</p>}</div>
    </div>}
    <p className="tools-footnote">Ограничение: отображаются снимки после присваиваний и выражений. Ввод input() в визуализаторе пока не поддерживается; для обычного запуска используй песочницу.</p>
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