(function(){"use strict";let n;async function r(s){return n||(importScripts(s),n=loadPyodide({indexURL:new URL(".",s).href})),n}self.onmessage=async({data:s})=>{const{id:t,code:d,runtimeUrl:a}=s||{};if(t)try{const e=await r(a),l=JSON.stringify(String(d||""));e.globals.set("_emit_output",o=>self.postMessage({id:t,type:"output",value:o})),e.globals.set("_emit_step",(o,f)=>{let i={};try{i=JSON.parse(f)}catch{}self.postMessage({id:t,type:"step",line:o,variables:i})});const u=`
import ast, contextlib, io, json
_source = ${l}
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
`;await e.runPythonAsync(u),self.postMessage({id:t,type:"done"})}catch(e){self.postMessage({id:t,type:"error",error:String((e==null?void 0:e.message)||e)})}}})();
