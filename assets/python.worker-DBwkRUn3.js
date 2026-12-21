(function(){"use strict";let o,_=null,a=null,i=[];async function f(n,e){if(!o){self.postMessage({id:e,type:"status",status:"loading"});try{importScripts(n),o=loadPyodide({indexURL:new URL(".",n).href})}catch(t){throw o=null,t}}try{return await o}catch(t){throw o=null,t}}function p(n,e){return new Promise(t=>{a=t,self.postMessage({id:n,type:"input",prompt:String(e??"")})})}async function y(n,e,t){n.globals.set("_request_input",c=>p(e,c));const u=`
import ast as _ast

_tree = _ast.parse(${JSON.stringify(t)})
_async_names = set()

def _calls_input_or_async(function_node):
    for _child in _ast.walk(function_node):
        if isinstance(_child, _ast.Call) and isinstance(_child.func, _ast.Name):
            if _child.func.id == "input" or _child.func.id in _async_names:
                return True
    return False

_changed = True
while _changed:
    _changed = False
    for _node in _ast.walk(_tree):
        if isinstance(_node, (_ast.FunctionDef, _ast.AsyncFunctionDef)) and _node.name not in _async_names:
            if _calls_input_or_async(_node):
                _async_names.add(_node.name)
                _changed = True

class _InputAwaitTransformer(_ast.NodeTransformer):
    def visit_FunctionDef(self, node):
        self.generic_visit(node)
        if node.name in _async_names:
            return _ast.copy_location(
                _ast.AsyncFunctionDef(
                    name=node.name,
                    args=node.args,
                    body=node.body,
                    decorator_list=node.decorator_list,
                    returns=node.returns,
                    type_comment=node.type_comment,
                    **({"type_params": node.type_params} if hasattr(node, "type_params") else {}),
                ),
                node,
            )
        return node

    def visit_Await(self, node):
        self.generic_visit(node)
        if isinstance(node.value, _ast.Await):
            node.value = node.value.value
        return node

    def visit_Call(self, node):
        self.generic_visit(node)
        if isinstance(node.func, _ast.Name) and node.func.id == "input":
            node.func = _ast.Name(id="_request_input", ctx=_ast.Load())
            return _ast.copy_location(_ast.Await(value=node), node)
        if isinstance(node.func, _ast.Name) and node.func.id in _async_names:
            return _ast.copy_location(_ast.Await(value=node), node)
        return node

_tree = _InputAwaitTransformer().visit(_tree)
_ast.fix_missing_locations(_tree)
_compiled = compile(_tree, "<user-code>", "exec", flags=_ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
_result = eval(_compiled, globals())
if _result is not None:
    await _result
`;await n.runPythonAsync(u),n.globals.delete("_request_input")}self.onmessage=async({data:n})=>{const{id:e,type:t,code:d,runtimeUrl:u,value:c}=n||{};if(t==="input-response"){if(_===e&&a){const s=a;a=null,s(String(c??""))}return}if(t!=="run")return;_=e,a=null,i=[];let l="loading";try{const s=await f(u,e);l="execution",self.postMessage({id:e,type:"status",status:"running"}),s.setStdout({batched:r=>{i.push(r),self.postMessage({id:e,type:"output",line:r})}}),s.setStderr({batched:r=>{i.push(r),self.postMessage({id:e,type:"output",line:r})}}),await y(s,e,String(d??"")),self.postMessage({id:e,ok:!0,output:i})}catch(s){self.postMessage({id:e,ok:!1,output:i,phase:l,error:String((s==null?void 0:s.message)||s).replace(/^PythonError:\\s*/,"")})}finally{a=null,_=null}}})();
