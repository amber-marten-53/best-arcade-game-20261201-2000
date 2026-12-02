import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const base=resolve(process.cwd(),'game');
const port=Number(process.env.PORT||18173);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml'};
const server=createServer(async(request,response)=>{
  try {
    const url=new URL(request.url||'/',`http://${request.headers.host||'localhost'}`);
    const decoded=decodeURIComponent(url.pathname);
    const path=resolve(base,`.${decoded==='/'?'/index.html':decoded}`);
    if(path!==base&&!path.startsWith(base+sep))throw new Error('Not found');
    const body=await readFile(path);
    response.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    response.end(body);
  } catch {
    response.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});response.end('Not found');
  }
});
server.listen(port,'0.0.0.0',()=>process.stdout.write(`IONWAKE serves http://localhost:${port}\n`));
