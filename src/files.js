import {$,el,tool,notify} from './common.js';
export const items=[];
export let busy=false;
let dragging;
export function report(msg,error=false){
 $('report').textContent=msg;$('report').classList.toggle('warn',error);
}
export function lock(state){
 busy=state;
 for(const n of document.querySelectorAll('main button,main input,main select'))n.disabled=state;
}
export function sizes(bytes){return bytes<1024?bytes+' B':bytes<1048576?(bytes/1024).toFixed(1)+' KB':(bytes/1048576).toFixed(1)+' MB'}
export function init(add,render,pick){
 const browse=pick||(()=>$('files').click());
 $('browse').onclick=$('add').onclick=browse;
 $('files').onchange=e=>{const list=[...e.target.files];e.target.value='';if(list.length&&!busy)add(list)};
 $('clear').onclick=()=>{items.length=0;report('');render()};
 window.ondragover=e=>{e.preventDefault();if(!pick&&!busy&&e.dataTransfer.types.includes('Files'))$('drop').hidden=false};
 window.ondragleave=e=>{if(!e.relatedTarget)$('drop').hidden=true};
 window.ondrop=e=>{e.preventDefault();$('drop').hidden=true;if(busy||!e.dataTransfer.files.length)return;if(pick)notify('Use Choose files to grant access to the original paths.');else add([...e.dataTransfer.files])};
 render()
}
export function rows(make,render){
 const n=items.length;
 $('qty').textContent=n;$('list').hidden=$('actions').hidden=!n;$('empty').hidden=!!n;
 const move=(from,to)=>{
  if(busy||from<0||from>=n)return;
  const [item]=items.splice(from,1);if(to!==null)items.splice(to,0,item);render()
 };
 const children=items.map((it,i)=>{
  const row=el('div','item');row.draggable=true;
  row.ondragstart=e=>{if(busy)return e.preventDefault();dragging=i;e.dataTransfer.setData('text/plain',String(i))};
  row.ondragend=()=>{dragging=undefined};
  row.ondragover=e=>{if(dragging!==undefined){e.preventDefault();row.classList.add('over')}};
  row.ondragleave=()=>row.classList.remove('over');
  row.ondrop=e=>{if(dragging!==undefined){e.preventDefault();move(dragging,i);dragging=undefined}};
  const buttons=el('div','actions');
  const up=tool('up','Move up',()=>move(i,i-1)),down=tool('down','Move down',()=>move(i,i+1));
  up.disabled=i===0;down.disabled=i===n-1;
  buttons.append(up,down,tool('x','Remove '+it.name,()=>move(i,null)));
  row.append(el('span','number',String(i+1).padStart(2,'0')),make(it,i),buttons);return row
 });
 $('list').replaceChildren(...children);
}
export function valid(s){
 return s&&s.trim()===s&&!/[<>:"/\\|?*\u0000-\u001f]/.test(s)&&!/[. ]$/.test(s)&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(s)&&new TextEncoder().encode(s).length<=240
}
