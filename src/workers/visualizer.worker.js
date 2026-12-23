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
    pyodide.globals.set('_emit_step', (line, values) => {
      let snapshot = {};
      try { snapshot = JSON.parse(values); } catch {}
      self.postMessage({ id, type: 'step', line, variables: snapshot });
    });
    const bootstrap = `
import ast, json, sys
_source = ${source}
_tree = ast.parse(_source)
class Instrument(ast.NodeTransformer):
    def _instrument(self, body):
        result = []
        for node in body:
            node = self.visit(node)
            result.append(node)
            if isinstance(node, (ast.Assign, ast.AnnAssign, ast.AugAssign, ast.Expr, ast.Return)):
                line = getattr(node, "lineno", 1)
                result.append(ast.Expr(value=ast.Call(
                    func=ast.Name(id="_snapshot", ctx=ast.Load()),
                    args=[ast.Constant(line), ast.Call(func=ast.Name(id="locals", ctx=ast.Load()), args=[], keywords=[])],
                    keywords=[])))
        return result
    def visit_Module(self, node):
        node.body = self._instrument(node.body)
        return node
    def visit_For(self, node):
        self.generic_visit(node); node.body = self._instrument(node.body); return node
    def visit_While(self, node):
        self.generic_visit(node); node.body = self._instrument(node.body); return node
    def visit_If(self, node):
        self.generic_visit(node); node.body = self._instrument(node.body); node.orelse = self._instrument(node.orelse); return node
    def visit_FunctionDef(self, node):
        self.generic_visit(node); node.body = self._instrument(node.body); return node
    visit_AsyncFunctionDef = visit_FunctionDef
_tree = Instrument().visit(_tree)
ast.fix_missing_locations(_tree)
def _safe(value):
    try:
        text = repr(value)
        return text if len(text) < 120 else text[:117] + "..."
    except Exception:
        return "<объект>"
def _snapshot(line, scope):
    values = {str(k): _safe(v) for k, v in scope.items() if not str(k).startswith("_")}
    _emit_step(line, json.dumps(values, ensure_ascii=False))
_code = compile(_tree, "<visualizer>", "exec")
exec(_code, {})
`;
    await pyodide.runPythonAsync(bootstrap);
    self.postMessage({ id, type: 'done' });
  } catch (error) {
    self.postMessage({ id, type: 'error', error: String(error?.message || error) });
  }
};