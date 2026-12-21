const DEFAULT_TIMEOUT = 5000;
const INPUT_TIMEOUT = 120000;
const RUNTIME_LOAD_TIMEOUT = 120000;
const runtimeUrl = new URL(import.meta.env.BASE_URL + 'pyodide/pyodide.js', window.location.href).href;

let worker = null;
let activeRun = null;
const queue = [];

function notify(request, name, value) {
  try { request[name]?.(value); } catch { /* UI callbacks must not interrupt Python. */ }
}

function armExecutionTimeout(request, timeout = request.timeout) {
  clearTimeout(request.timer);
  request.timer = setTimeout(() => {
    if (activeRun !== request) return;
    activeRun = null;
    worker?.terminate();
    worker = null;
    request.resolve({
      ok: false,
      output: request.output,
      error: 'Выполнение программы заняло слишком много времени. Возможно, в программе бесконечный цикл.',
      errorType: 'ExecutionTimeout',
    });
    runNext();
  }, timeout);
}

export function submitPythonInput(value) {
  if (!activeRun || !activeRun.waitingForInput || !worker) return false;
  const request = activeRun;
  request.waitingForInput = false;
  worker.postMessage({ id: request.id, type: 'input-response', value: String(value ?? '') });
  armExecutionTimeout(request);
  return true;
}

function createWorker() {
  const instance = new Worker(new URL('../workers/python.worker.js', import.meta.url));
  instance.onmessage = ({ data }) => {
    if (!activeRun || data.id !== activeRun.id) return;
    const current = activeRun;

    if (data.type === 'status') {
      if (data.status === 'loading') {
        notify(current, 'onStatus', 'loading');
      } else if (data.status === 'running') {
        clearTimeout(current.timer);
        current.phase = 'execution';
        notify(current, 'onStatus', 'running');
        armExecutionTimeout(current);
      }
      return;
    }

    if (data.type === 'output') {
      current.output.push(data.line);
      notify(current, 'onOutput', data.line);
      return;
    }

    if (data.type === 'input') {
      clearTimeout(current.timer);
      current.waitingForInput = true;
      current.timer = setTimeout(() => {
        if (activeRun !== current) return;
        activeRun = null;
        worker?.terminate();
        worker = null;
        current.resolve({
          ok: false,
          output: current.output,
          error: 'Ввод не был завершён за 2 минуты. Запустите программу ещё раз.',
          errorType: 'InputTimeout',
        });
        runNext();
      }, INPUT_TIMEOUT);
      notify(current, 'onInput', data.prompt || '');
      return;
    }

    activeRun = null;
    clearTimeout(current.timer);
    current.resolve({
      ...data,
      output: Array.isArray(data.output) ? data.output : current.output,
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
        output: current.output,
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
    notify(request, 'onStatus', 'loading');
    request.timer = setTimeout(() => {
      if (activeRun !== request) return;
      activeRun = null;
      worker?.terminate();
      worker = null;
      request.resolve({
        ok: false,
        output: request.output,
        error: 'Не удалось загрузить среду Python за 2 минуты. Проверьте подключение к интернету и попробуйте ещё раз.',
        errorType: 'RuntimeLoadTimeout',
      });
      runNext();
    }, RUNTIME_LOAD_TIMEOUT);
    worker.postMessage({ id: request.id, type: 'run', code: request.code, runtimeUrl });
  } catch (error) {
    clearTimeout(request.timer);
    activeRun = null;
    worker?.terminate();
    worker = null;
    request.resolve({
      ok: false,
      output: request.output,
      error: error?.message || 'Не удалось запустить Python.',
      errorType: 'WorkerError',
    });
    runNext();
  }
}

export function runPython(code, options = {}) {
  return new Promise((resolve) => {
    queue.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      code: String(code ?? ''),
      timeout: Number.isFinite(options.timeout) && options.timeout > 0 ? options.timeout : DEFAULT_TIMEOUT,
      onStatus: typeof options.onStatus === 'function' ? options.onStatus : null,
      onOutput: typeof options.onOutput === 'function' ? options.onOutput : null,
      onInput: typeof options.onInput === 'function' ? options.onInput : null,
      output: [],
      resolve,
      timer: null,
      phase: 'loading',
      waitingForInput: false,
    });
    runNext();
  });
}

export { DEFAULT_TIMEOUT, INPUT_TIMEOUT, RUNTIME_LOAD_TIMEOUT };
