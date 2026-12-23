let pyodidePromise;
async function getPyodide(url) {
  if (!pyodidePromise) {
    importScripts(url);
    pyodidePromise = loadPyodide({ indexURL: new URL('.', url).href });
  }
  return pyodidePromise;
}

self.onmessage = async ({ data }) => {
  const { id, code, runtimeUrl } = data || {};
  if (!id) return;
  try {
    const pyodide = await getPyodide(runtimeUrl);
    const source = JSON.stringify(String(code || ''));
    pyodide.globals.set('_emit_output', (value) => self.postMessage({ id, type: 'output', value }));
    pyodide.globals.set('_emit_step', (line, values) => {
      let variables = {};
      try { variables = JSON.parse(values); } catch {}
      self.postMessage({ id, type: 'step', line, variables });
    });
    const bootstrap = `
import ast, contextlib, io, json
_source = ${source}
_tree = ast.parse(_source)

class Instrument(ast.NodeTransformer):
    def instrument_body(self, body):
        result = []
        for node in body:
            node = self.visit(node)
            # A snapshot after each executed statement makes assignments,
            # branches, loop iterations and function calls observable.
            result.append(node)
            if isinstance(node, (ast.Assign, ast.AnnAssign, ast.AugAssign, ast.Expr, ast.Return, ast.If, ast.For, ast.While)):
                line = getattr(node, "lineno", 1)
                result.append(ast.Expr(value=ast.Call(
                    func=ast.Name(id="_snapshot", ctx=ast.Load()),
                    args=[ast.Constant(line), ast.Call(func=ast.Name(id="locals", ctx=ast.Load()), args=[], keywords=[])],
                    keywords=[])))
        return result

    def visit_Module(self, node):
        node.body = self.instrument_body(node.body)
        return node

    def visit_If(self, node):
        node.test = self.visit(node.test)
        node.body = self.instrument_body(node.body)
        node.orelse = self.instrument_body(node.orelse)
        return node

    def visit_For(self, node):
        node.target = self.visit(node.target)
        node.iter = self.visit(node.iter)
        node.body = self.instrument_body(node.body)
        node.orelse = self.instrument_body(node.orelse)
        return node

    def visit_While(self, node):
        node.test = self.visit(node.test)
        node.body = self.instrument_body(node.body)
        node.orelse = self.instrument_body(node.orelse)
        return node

    def visit_FunctionDef(self, node):
        node.body = self.instrument_body(node.body)
        return node

    visit_AsyncFunctionDef = visit_FunctionDef

_tree = Instrument().visit(_tree)
ast.fix_missing_locations(_tree)

def _safe(value):
    try:
        text = repr(value)
        return text if len(text) <= 180 else text[:177] + "..."
    except Exception:
        return "<не удалось показать>"

def _snapshot(line, scope):
    ignored = {"_snapshot", "_emit_step"}
    values = {str(k): _safe(v) for k, v in scope.items()
              if not str(k).startswith("__") and str(k) not in ignored}
    _emit_step(line, json.dumps(values, ensure_ascii=False))

_output = io.StringIO()
_namespace = {"_snapshot": _snapshot}
_code = compile(_tree, "<visualizer>", "exec")
with contextlib.redirect_stdout(_output):
    exec(_code, _namespace, _namespace)
_emit_output(_output.getvalue())
`;
    await pyodide.runPythonAsync(bootstrap);
    self.postMessage({ id, type: 'done' });
  } catch (error) {
    self.postMessage({ id, type: 'error', error: String(error?.message || error) });
  }
};