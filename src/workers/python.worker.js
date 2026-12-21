let pyodidePromise;
let activeRunId = null;
let pendingInput = null;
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

function requestInput(id, prompt) {
  return new Promise((resolve) => {
    pendingInput = resolve;
    self.postMessage({ id, type: 'input', prompt: String(prompt ?? '') });
  });
}

async function executePython(pyodide, id, source) {
  pyodide.globals.set('_request_input', (prompt) => requestInput(id, prompt));
  const escapedSource = JSON.stringify(source);
  const bootstrap = `
import ast as _ast

class _InputAwaitTransformer(_ast.NodeTransformer):
    def visit_Call(self, node):
        self.generic_visit(node)
        if isinstance(node.func, _ast.Name) and node.func.id == "input":
            replacement = _ast.Await(
                value=_ast.Call(
                    func=_ast.Name(id="_request_input", ctx=_ast.Load()),
                    args=node.args,
                    keywords=node.keywords,
                )
            )
            return _ast.copy_location(replacement, node)
        return node

_tree = _ast.parse(${escapedSource})
_tree = _InputAwaitTransformer().visit(_tree)
_ast.fix_missing_locations(_tree)
_compiled = compile(_tree, "<user-code>", "exec", flags=_ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
_result = eval(_compiled, globals())
if _result is not None:
    await _result
`;
  await pyodide.runPythonAsync(bootstrap);
  pyodide.globals.delete('_request_input');
}

self.onmessage = async ({ data }) => {
  const { id, type, code, runtimeUrl, value } = data || {};

  if (type === 'input-response') {
    if (activeRunId === id && pendingInput) {
      const resolve = pendingInput;
      pendingInput = null;
      resolve(String(value ?? ''));
    }
    return;
  }

  if (type !== 'run') return;
  activeRunId = id;
  pendingInput = null;
  outputLines = [];
  let phase = 'loading';

  try {
    const pyodide = await getPyodide(runtimeUrl, id);
    phase = 'execution';
    self.postMessage({ id, type: 'status', status: 'running' });

    pyodide.setStdout({
      batched: (line) => {
        outputLines.push(line);
        self.postMessage({ id, type: 'output', line });
      },
    });
    pyodide.setStderr({
      batched: (line) => {
        outputLines.push(line);
        self.postMessage({ id, type: 'output', line });
      },
    });

    await executePython(pyodide, id, String(code ?? ''));
    self.postMessage({ id, ok: true, output: outputLines });
  } catch (error) {
    self.postMessage({
      id,
      ok: false,
      output: outputLines,
      phase,
      error: String(error?.message || error).replace(/^PythonError:\\s*/, ''),
    });
  } finally {
    pendingInput = null;
    activeRunId = null;
  }
};
