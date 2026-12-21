const DEFAULT_TIMEOUT = 5000;
const RUNTIME_LOAD_TIMEOUT = 120000;
const runtimeUrl = new URL(import.meta.env.BASE_URL + 'pyodide/pyodide.js', window.location.href).href;

let worker = null;
let activeRun = null;
const queue = [];

function notifyStatus(request, status) {
  try {
    request.onStatus?.(status);
  } catch {
    // A UI status callback must not interrupt Python execution.
  }
}

function createWorker() {
  const instance = new Worker(new URL('../workers/python.worker.js', import.meta.url));
  instance.onmessage = ({ data }) => {
    if (!activeRun || data.id !== activeRun.id) return;
    const current = activeRun;

    if (data.type === 'status') {
      if (data.status === 'loading') {
        notifyStatus(current, 'loading');
        return;
      }

      if (data.status === 'running') {
        clearTimeout(current.timer);
        current.phase = 'execution';
        notifyStatus(current, 'running');
        current.timer = setTimeout(() => {
          if (activeRun !== current) return;
          activeRun = null;
          worker?.terminate();
          worker = null;
          current.resolve({
            ok: false,
            output: [],
            error: 'Выполнение программы заняло слишком много времени. Возможно, в программе бесконечный цикл.',
            errorType: 'ExecutionTimeout',
          });
          runNext();
        }, current.timeout);
        return;
      }
    }

    activeRun = null;
    clearTimeout(current.timer);
    current.resolve({
      ...data,
      errorType: data.ok ? null : data.phase === 'loading' ? 'RuntimeLoadError' : 'PythonError',
    });
    runNext();
  };

  instance.onerror = (event) => {
    if (worker !== instance) return;
    const current = activeRun;
    if (current) {
      clearTimeout(current.timer);
      activeRun = null;
      current.resolve({
        ok: false,
        output: [],
        error: event.message || 'Не удалось запустить Python.',
        errorType: current.phase === 'loading' ? 'RuntimeLoadError' : 'WorkerError',
      });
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
    request.phase = 'loading';
    notifyStatus(request, 'loading');
    request.timer = setTimeout(() => {
      if (activeRun !== request) return;
      activeRun = null;
      worker?.terminate();
      worker = null;
      request.resolve({
        ok: false,
        output: [],
        error: 'Не удалось загрузить среду Python за 2 минуты. Проверьте подключение к интернету и попробуйте ещё раз.',
        errorType: 'RuntimeLoadTimeout',
      });
      runNext();
    }, RUNTIME_LOAD_TIMEOUT);

    worker.postMessage({
      id: request.id,
      type: 'run',
      code: request.code,
      inputs: request.inputs,
      runtimeUrl,
    });
  } catch (error) {
    if (request.timer) clearTimeout(request.timer);
    activeRun = null;
    worker?.terminate();
    worker = null;
    request.resolve({
      ok: false,
      output: [],
      error: error?.message || 'Не удалось запустить Python.',
      errorType: 'WorkerError',
    });
    runNext();
  }
}

/**
 * Выполняет код последовательно в одном Worker.
 * Первичная загрузка Pyodide имеет отдельный увеличенный тайм-аут,
 * а ограничение времени пользовательской программы начинается только
 * после того, как среда Python готова.
 */
export function runPython(code, options = {}) {
  return new Promise((resolve) => {
    queue.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      code: String(code ?? ''),
      inputs: String(options.inputs ?? ''),
      timeout: Number.isFinite(options.timeout) && options.timeout > 0 ? options.timeout : DEFAULT_TIMEOUT,
      onStatus: typeof options.onStatus === 'function' ? options.onStatus : null,
      resolve,
      timer: null,
      phase: 'loading',
    });
    runNext();
  });
}

export { DEFAULT_TIMEOUT, RUNTIME_LOAD_TIMEOUT };
