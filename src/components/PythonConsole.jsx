export default function PythonConsole({
  lines = [],
  pendingPrompt = null,
  inputValue = '',
  onInputChange,
  onInputSubmit,
  running = false,
  emptyText = 'Здесь появится вывод программы.',
  onClear,
}) {
  const waiting = pendingPrompt !== null;

  return (
    <section className="python-console" aria-label="Консоль Python" aria-live="polite">
      <div className="python-console__header">
        <strong>Консоль</strong>
        <span>{waiting ? 'Ожидание ввода' : running ? 'Выполнение' : 'Python'}</span>
        {onClear ? <button type="button" className="button button--ghost button--small" onClick={onClear}>Очистить</button> : null}
      </div>
      <div className="python-console__body">
        {lines.length ? lines.map((line, index) => (
          <div className="python-console__line" key={index}>{line || ' '}</div>
        )) : !waiting ? <p className="python-console__empty">{running ? 'Запускаем программу…' : emptyText}</p> : null}
        {waiting ? (
          <form className="python-console__input-row" onSubmit={(event) => { event.preventDefault(); onInputSubmit?.(); }}>
            <span className="python-console__prompt">{pendingPrompt || '› '}</span>
            <input
              className="python-console__input"
              type="text"
              value={inputValue}
              onChange={(event) => onInputChange?.(event.target.value)}
              placeholder="Введите значение"
              aria-label="Ввод для программы Python"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
            />
            <button type="submit" className="button button--primary button--small" disabled={!waiting}>Enter</button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
