import {build} from 'esbuild';
import {readFileSync as read, writeFileSync as write, copyFileSync as copy,mkdirSync as mkdir,readdirSync} from 'node:fs';
for(const dir of ['resources','release'])mkdir(dir,{recursive:true});
const app=JSON.parse(read('package.json')).app;
const data=(path,format)=>'data:'+format+';base64,'+read(path).toString('base64');
const text=f=>read(f,'utf8');
const js=(await build({entryPoints:['src/app.js'],bundle:true,format:'iife',platform:'browser',target:'es2020',define:{APP:JSON.stringify(app.id)},minify:true,write:false,legalComments:'none'})).outputFiles[0].text;
const style=text('src/common.css')+text('src/style.css');
const notices=readdirSync('licenses').sort().map(f=>f+'\n'+text('licenses/'+f)).join('\n\n');
const strings={
 CONTENT:text('src/content.html'),APPNAME:app.name,APPICON:data('src/icon.svg','image/svg+xml'),STYLES:style,
 COLOR:app.color,BRIGHT:app.bright,TINT:app.tint,FONTDATA:data('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2','font/woff2'),
 ARTDATA:data('src/art.svg','image/svg+xml'),GUIDE:text('docs/guide.txt'),NOTICES:notices,APPSCRIPT:js.replace(/<\/script/gi,'<\\/script')
};
let html=text('src/shell.html');
for(const [key,value] of Object.entries(strings))html=html.replaceAll(key,()=>['GUIDE','NOTICES'].includes(key)?value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'):value);
write('release/'+app.id+'.html',html.replace('NATIVE',''));
write('resources/index.html',html.replace('NATIVE','<script src="/neutralino.js"></script>'));
copy('node_modules/@neutralinojs/lib/dist/neutralino.js','resources/neutralino.js');
copy('src/icon.png','resources/icon.png');
