const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');require('../js/cenario-data.js');const d=global.CenarioData;
const html=fs.readFileSync(path.join(root,'labella/index.html'),'utf8');
test('LaBella fica fora do catálogo público, do sitemap e da indexação',()=>{
 assert.ok(!d.artists.some(a=>a.id==='labella'));assert.equal(d.draftArtists.find(a=>a.id==='labella').profile,'/labella/');
 assert.ok(!fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('/labella/'));
 assert.ok(!fs.readFileSync(path.join(root,'index.html'),'utf8').includes('/labella/'));
 assert.match(html,/<meta name="robots" content="noindex,nofollow">/);
});
test('LaBella: recursos locais existem, âncoras resolvem e o booking usa o número da bio',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 for(const [,raw]of html.matchAll(/(?:href|src)="([^"]+)"/g)){if(raw.startsWith('#')){assert.ok(ids.includes(raw.slice(1)),raw);continue;}const url=new URL(raw.replace(/&amp;/g,'&'),'https://www.cenariodj.com.br/labella/');if(url.host!=='www.cenariodj.com.br')continue;let t=path.join(root,url.pathname);if(url.pathname.endsWith('/'))t=path.join(t,'index.html');assert.ok(fs.existsSync(t),raw);}
 for(const [,href]of html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g))assert.equal(new URL(href.replace(/&amp;/g,'&')).pathname,'/5517988103610');
 assert.ok(html.includes('href="/" class="cenario-return"'));
});
