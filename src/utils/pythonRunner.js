const DEFAULT_TIMEOUT = 5000;
const runtimeUrl = new URL(import.meta.env.BASE_URL + 'pyodide/pyodide.js', window.location.href).href;
export function runPython(code, options = {}) {
  const inputs = options.inputs || '';
  const timeout = options.timeout || DEFAULT_TIMEOUT;
  return new Promise((resolve) => {
    const worker = new Worker(new URL('../workers/python.worker.js', import.meta.url));
    const id = Date.now() + Math.random();
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = setTimeout(() => finish({ ok: false, output: [], error: 'Время выполнения истекло. Возможно, в программе бесконечный цикл.', errorType: 'timeout' }), timeout);
    worker.onmessage = ({ data }) => { if (data.id === id) finish({ ...data, errorType: data.ok ? null : 'PythonError' }); };
    worker.onerror = (event) => finish({ ok: false, output: [], error: event.message || 'Не удалось запустить Python.', errorType: 'WorkerError' });
    worker.postMessage({ id, type: 'run', code, inputs, runtimeUrl });
  });
}
export { DEFAULT_TIMEOUT };