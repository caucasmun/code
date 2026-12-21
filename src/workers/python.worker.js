let pyodidePromise;
let inputLines = [];
let outputLines = [];

async function getPyodide(runtimeUrl, id) {
  if (!pyodidePromise) {
    self.postMessage({ id, type: 'status', status: 'loading' });
    try {
      importScripts(runtimeUrl);
      pyodidePromise = loadPyodide({ indexURL: new URL('.', runtimeUrl).href });
    } catch (error) {
      pyodidePromise = null;
      throw error;
    }
  }

  try {
    return await pyodidePromise;
  } catch (error) {
    pyodidePromise = null;
    throw error;
  }
}

self.onmessage = async ({ data }) => {
  const { id, type, code, inputs = '', runtimeUrl } = data || {};
  if (type !== 'run') return;

  inputLines = String(inputs).split(/\r?\n/);
  outputLines = [];
  let phase = 'loading';

  try {
    const pyodide = await getPyodide(runtimeUrl, id);
    phase = 'execution';
    self.postMessage({ id, type: 'status', status: 'running' });

    pyodide.setStdout({ batched: (line) => outputLines.push(line) });
    pyodide.setStderr({ batched: (line) => outputLines.push(line) });
    pyodide.setStdin({ stdin: () => inputLines.length ? inputLines.shift() : '' });
    await pyodide.runPythonAsync(code);
    self.postMessage({ id, ok: true, output: outputLines });
  } catch (error) {
    self.postMessage({
      id,
      ok: false,
      output: outputLines,
      phase,
      error: String(error?.message || error).replace(/^PythonError:\s*/, ''),
    });
  }
};
