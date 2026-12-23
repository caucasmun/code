(function(){"use strict";let n;async function i(s){return n||(importScripts(s),n=loadPyodide({indexURL:new URL(".",s).href})),n}self.onmessage=async({data:s})=>{const{id:t,code:r,runtimeUrl:d}=s||{};if(t)try{const e=await i(d),a=JSON.stringify(String(r||""));e.globals.set("_emit_step",(f,u)=>{let o={};try{o=JSON.parse(u)}catch{}self.postMessage({id:t,type:"step",line:f,variables:o})});const l=`
import ast, json, sys
_source = ${a}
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
`;await e.runPythonAsync(l),self.postMessage({id:t,type:"done"})}catch(e){self.postMessage({id:t,type:"error",error:String((e==null?void 0:e.message)||e)})}}})();
