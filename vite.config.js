import {defineConfig} from 'vite';
import {readFileSync} from 'node:fs';
const pkg=JSON.parse(readFileSync(new URL('./package.json',import.meta.url),'utf8'));
const studioOrigin='http://127.0.0.1:8765';
export default defineConfig({
 base:'./',
 define:{__APP_VERSION__:JSON.stringify(pkg.version)},
 server:{
  proxy:{
   '^/api/tts(?:/|$)':{
    target:studioOrigin,
    changeOrigin:true,
    configure(proxy){
     proxy.on('proxyReq',(out,req)=>{
      const {host,origin}=req.headers;
      const local=/^(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(host||'');
      // Translate only the same-origin loopback request. The Python
      // handler still rejects requests with a missing or foreign Origin.
      if(local&&origin==='http://'+host)out.setHeader('Origin',studioOrigin);
      else out.removeHeader('Origin');
     });
    }
   }
  }
 }
});
