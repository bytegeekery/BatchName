export const $=id=>document.getElementById(id), N=globalThis.Neutralino, desktop=!!N&&typeof globalThis.NL_OS==='string';
if(desktop){
 N.init();
 for(const a of document.links)a.onclick=e=>{e.preventDefault();N.os.open('https://www.bytegeekery.com/')};
}
const paths={lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .5-1 2M12 17h.1',sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',x:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',folder:'M3 6h7l2 2h9v3M3 6v14h16l3-9H7L3 20',up:'M6 14l6-6 6 6',down:'M6 10l6 6 6-6',arrow:'M4 12h16m-6-6 6 6-6 6',reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',play:'M7 4l12 8-12 8Z',pause:'M8 5v14M16 5v14',skip:'M5 5l10 7-10 7ZM19 5v14',save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'};
export function icon(id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',stroke:'currentColor',fill:'none','stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))svg.setAttribute(k,v);
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',paths[id]);svg.append(p);return svg
}
export const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n};
export function tool(key,label,cb){const b=el('button','icon');b.title=label;b.setAttribute('aria-label',label);b.onclick=cb;b.append(icon(key));return b}
document.querySelectorAll('[data-i]').forEach(i=>i.replaceWith(icon(i.dataset.i)));
let timer;
export function notify(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,4400)}
export async function get(key){
 try{return JSON.parse(desktop?await N.storage.getData(key):localStorage.getItem(APP+key))}catch{return null}
}
export async function put(key,v){
 try{if(desktop)await N.storage.setData(key,JSON.stringify(v));else localStorage.setItem(APP+key,JSON.stringify(v))}catch{notify('Could not save preferences on this device.')}
}
function theme(dark){document.documentElement.className=dark?'dark':'light';$('theme').replaceChildren(icon(dark?'sun':'moon'))}
theme(matchMedia('(prefers-color-scheme: dark)').matches);
get('theme').then(v=>{if(typeof v==='boolean')theme(v)});
$('theme').onclick=()=>{const v=document.documentElement.className!=='dark';theme(v);put('theme',v)};
$('help').onclick=()=>$('info').showModal();$('close').onclick=()=>$('info').close();
export function download(bytes,name,type){
 const a=el('a');a.download=name;a.href=URL.createObjectURL(new Blob([bytes],{type}));
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000)
}
