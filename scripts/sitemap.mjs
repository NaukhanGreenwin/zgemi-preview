import fs from 'fs'; import path from 'path';
const out=[]; const walk=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f); if(fs.statSync(p).isDirectory()) walk(p); else if(f==='index.html') out.push(p);}}; walk('dist');
const urls=out.map(p=>'https://itrapidsupport.github.io/zgemi-preview/'+path.relative('dist',path.dirname(p)).replace(/\\/g,'/')+(path.dirname(p)==='dist'?'':'/')).map(u=>u.replace(/\/\/$/,'/'));
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`); console.log(urls.length);
