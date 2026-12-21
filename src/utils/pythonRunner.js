const DEFAULT_TIMEOUT = 5000;
const runtimeUrl = new URL(import.meta.env.BASE_URL + 'pyodide/pyodide.js', window.location.href).href;

let worker = null;
let activeRun = null;
const queue = [];

function createWorker() {
  const instance = new Worker(new URL('../workers/python.worker.js', import.meta.url));
  instance.onmessage = ({ data }) => {
    if (!activeRun || data.id !== activeRun.id) return;
    const current = activeRun;
    activeRun = null;
    clearTimeout(current.timer);
    current.resolve({ ...data, errorType: data.ok ? null : 'PythonError' });
    runNext();
  };
  instance.onerror = (event) => {
    if (worker !== instance) return;
    const current = activeRun;
    if (current) {
      clearTimeout(current.timer);
      activeRun = null;
      current.resolve({ ok: false, output: [], error: event.message || 'Не удалось запустить Python.', errorType: 'WorkerError' });
    }
    instance.terminate();
    if (worker === instance) worker = null;
    runNext();
  };
  return instance;
}

function runNext() {
  if (activeRun || queue.length === 0) return;
  const request = queue.shift();
  try {
    if (!worker) worker = createWorker();
    activeRun = request;
    request.timer = setTimeout(() => {
      if (activeRun !== request) return;
      activeRun = null;
      worker?.terminate();
      worker = null;
      request.resolve({
        ok: false,
        output: [],
        error: 'Время выполнения истекло. Возможно, в программе бесконечный цикл.',
        errorType: 'timeout',
      });
      runNext();
    }, request.timeout);
    worker.postMessage({ id: request.id, type: 'run', code: request.code, inputs: request.inputs, runtimeUrl });
  } catch (error) {
    if (request.timer) clearTimeout(request.timer);
    activeRun = null;
    worker?.terminate();
    worker = null;
    request.resolve({ ok: false, output: [], error: error?.message || 'Не удалось запустить Python.', errorType: 'WorkerError' });
    runNext();
  }
}

/**
 * Выполняет код последовательно в одном Worker.
 * Успешные запуски повторно используют загруженный Pyodide; при тайм-ауте
 * Worker завершается и создаётся заново для следующего задания.
 */
export function runPython(code, options = {}) {
  return new Promise((resolve) => {
    queue.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      code: String(code ?? ''),
      inputs: String(options.inputs ?? ''),
      timeout: Number.isFinite(options.timeout) && options.timeout > 0 ? options.timeout : DEFAULT_TIMEOUT,
      resolve,
      timer: null,
    });
    runNext();
  });
}

export { DEFAULT_TIMEOUT };
