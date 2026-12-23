(function(){"use strict";let n;async function a(r){return n||(importScripts(r),n=loadPyodide({indexURL:new URL(".",r).href})),n}self.onmessage=async({data:r})=>{const{id:s,code:c,runtimeUrl:o}=r||{};if(s)try{const t=await a(o),l=JSON.stringify(String(c||""));t.globals.set("_visualizer_emit",e=>{let i;try{i=e&&typeof e.toJs=="function"?e.toJs({dict_converter:Object.fromEntries}):e,self.postMessage({id:s,type:"step",...i})}finally{e&&typeof e.destroy=="function"&&e.destroy()}}),t.globals.set("_visualizer_output",e=>{self.postMessage({id:s,type:"output",value:e})});const _=`
import sys, io, json, contextlib, linecache

_source = ${l}
_filename = "<code>"
_lines = _source.splitlines()
_events = 0
_max_events = 1200
_truncated = False
_output = io.StringIO()

def _safe(value):
    try:
        if value is None or isinstance(value, (bool, int, float, str)):
            result = repr(value)
        elif isinstance(value, (list, tuple, set, dict)):
            result = repr(value)
        else:
            result = repr(value)
        return result if len(result) <= 220 else result[:217] + "..."
    except Exception:
        return "<не удалось отобразить>"

class _TraceLimitReached(Exception):
    pass

def _trace(frame, event, arg):
    global _events, _truncated
    if frame.f_code.co_filename != _filename:
        return _trace
    if event == "line":
        if _events >= _max_events:
            _truncated = True
            raise _TraceLimitReached()
        _events += 1
        local_values = {}
        for key, value in frame.f_locals.items():
            name = str(key)
            if not name.startswith("__") and name not in ("_trace",):
                local_values[name] = _safe(value)
        stack = []
        current = frame
        while current is not None:
            if current.f_code.co_filename == _filename:
                stack.append(current.f_code.co_name if current.f_code.co_name != "<module>" else "основная программа")
            current = current.f_back
        stack.reverse()
        _visualizer_emit({
            "line": frame.f_lineno,
            "variables": local_values,
            "stack": stack,
            "event": event
        })
    return _trace

_code = compile(_source, _filename, "exec")
linecache.cache[_filename] = (len(_source), None, _lines, _filename)
try:
    with contextlib.redirect_stdout(_output):
        sys.settrace(_trace)
        try:
            try:
                exec(_code, {"__name__": "__main__"})
            except _TraceLimitReached:
                pass
        finally:
            sys.settrace(None)
finally:
    _visualizer_output(_output.getvalue())
if _truncated:
    _visualizer_output("\\n[Визуализация остановлена после 1200 шагов, чтобы страница оставалась быстрой.]")
`;await t.runPythonAsync(_),self.postMessage({id:s,type:"done"})}catch(t){self.postMessage({id:s,type:"error",error:String((t==null?void 0:t.message)||t)})}}})();
