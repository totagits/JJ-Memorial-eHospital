import path from 'node:path';
import express from 'express';
import compression from 'compression';

// Entirely separate static evaluation container: no database, no API routes.
if (process.env.PUBLIC_DEMO_ONLY !== 'true') {
  throw new Error('Dedicated public demo must set PUBLIC_DEMO_ONLY=true');
}
if (process.env.DATABASE_URL || process.env.REGISTRY_ORIGIN) {
  throw new Error('Public demo must not have hospital database or registry credentials');
}
const app=express();
const dist=path.join(import.meta.dirname,'dist');
app.disable('x-powered-by');
app.use((_req,res,next)=>{
  res.set({
    'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff',
    'X-Frame-Options':'DENY',
    'Referrer-Policy':'no-referrer',
    'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'none'; media-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
  });
  next();
});
app.use(compression());
app.get('/health/ready',(_req,res)=>res.json({status:'ready',mode:'isolated-fictional-demo'}));
app.use('/api',(_req,res)=>res.status(404).json({error:'Public demo has no API'}));
app.use('/staff/registry',(_req,res)=>res.status(404).end());
app.use('/assets',express.static(path.join(dist,'assets'),{immutable:true,maxAge:'1y'}));
app.use(express.static(dist));
app.get('*',(_req,res)=>res.sendFile(path.join(dist,'index.html')));
app.listen(Number(process.env.PORT||80),'0.0.0.0');
