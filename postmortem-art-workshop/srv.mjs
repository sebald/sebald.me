import http from 'node:http';import{readFile}from'node:fs/promises';
http.createServer(async(q,r)=>{try{const u=q.url==='/'?'/index.html':q.url;const b=await readFile('page'+decodeURIComponent(u));r.writeHead(200,{'content-type':u.endsWith('html')?'text/html':u.endsWith('jpg')?'image/jpeg':'image/png'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(3489,'127.0.0.1');
