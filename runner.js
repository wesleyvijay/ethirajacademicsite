let current;
export function stopPython(){if(current)current.fail(new Error('Execution stopped.'))}
export function runPython({code,cases,onReady,trace=false}){stopPython();return new Promise((resolve,reject)=>{const token=crypto.randomUUID(),frame=document.createElement('iframe');frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');let timer,ready=false;const cleanup=()=>{clearTimeout(timer);window.removeEventListener('message',listen);frame.remove();current=null};const fail=e=>{cleanup();reject(e)};current={fail};const listen=e=>{if(e.source!==frame.contentWindow||e.data?.token!==token)return;const m=e.data;if(m.kind==='ready'&&!ready){ready=true;clearTimeout(timer);timer=setTimeout(()=>fail(Error('Execution exceeded 8 seconds and was stopped.')),8000);onReady?.()}if(m.kind==='result'){cleanup();resolve(m.results)}if(m.kind==='error')fail(Error(m.message||'Python runtime failed to load.'))};window.addEventListener('message',listen);timer=setTimeout(()=>fail(Error('Python download timed out. Check your internet connection and try again.')),90000);
const harness=`import io, json, contextlib, builtins, traceback, tempfile, os, shutil, sys
class LimitedOutput(io.StringIO):
    def write(self, value):
        if self.tell() + len(value) > 30000:
            raise RuntimeError('Output limit exceeded (30,000 characters).')
        return super().write(value)
results = []
for case in json.loads(cases_json):
    output = LimitedOutput()
    stream = io.StringIO(case.get('input', ''))
    original_input = builtins.input
    original_cwd = os.getcwd()
    snapshots = []
    def tracer(frame, event, arg):
        if frame.f_code.co_filename == 'student.py' and event in ('line', 'call', 'return') and frame.f_lineno > 0 and len(snapshots) < 1000:
            local_values = {}
            for key, value in list(frame.f_locals.items())[:20]:
                if not key.startswith('__'):
                    try: local_values[key] = repr(value)[:150]
                    except Exception: local_values[key] = '<unavailable>'
            lines = student_code.splitlines()
            snapshots.append({'line': frame.f_lineno, 'event': event, 'function': frame.f_code.co_name, 'locals': local_values, 'source': lines[frame.f_lineno-1] if 0 < frame.f_lineno <= len(lines) else '', 'output': output.getvalue()[-2000:]})
        return tracer
    directory = tempfile.mkdtemp()
    def read_input(prompt=''):
        line = stream.readline()
        if line == '':
            raise EOFError('No more input. Add input values, one per line.')
        return line.rstrip('\\n')
    error = ''
    try:
        os.chdir(directory)
        builtins.input = read_input
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            if trace_enabled: sys.settrace(tracer)
            exec(compile(student_code, 'student.py', 'exec'), {'__name__': '__main__'})
    except BaseException as exc:
        error = ''.join(traceback.format_exception_only(type(exc), exc)).strip()
    finally:
        sys.settrace(None)
        builtins.input = original_input
        os.chdir(original_cwd)
        shutil.rmtree(directory, ignore_errors=True)
    results.append({'output': output.getvalue(), 'error': error, 'trace': snapshots})
json.dumps(results)`;
const worker=`self.onmessage=async e=>{try{importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');const py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});postMessage({kind:'ready'});py.globals.set('trace_enabled',e.data.trace);py.globals.set('student_code',e.data.code);py.globals.set('cases_json',JSON.stringify(e.data.cases));const result=await py.runPythonAsync(${JSON.stringify(harness)});postMessage({kind:'result',results:JSON.parse(result)});}catch(e){postMessage({kind:'error',message:e.message})}}`;
const script=`const token=${JSON.stringify(token)};const w=new Worker(URL.createObjectURL(new Blob([${JSON.stringify(worker)}],{type:'text/javascript'})));w.onmessage=e=>parent.postMessage({...e.data,token},'*');w.onerror=e=>parent.postMessage({kind:'error',message:e.message||'Unable to start Python worker',token},'*');w.postMessage(${JSON.stringify({code,cases,trace})});`;
frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net; worker-src blob:; connect-src https://cdn.jsdelivr.net;"><script>${script.replace(/<\/script/gi,'<\\/script')}<\/script>`;document.body.append(frame);
})}
