import {$,N,desktop,el,download,icon,notify} from './common.js';
import {items,rows,busy,lock,report,init,valid} from './files.js';
import {zipSync} from 'fflate';
let undo=[],pending=[];
const fold=s=>s.normalize('NFC').toLowerCase();
const dir=path=>path.slice(0,path.lastIndexOf('/')+1);
const base=path=>path.slice(path.lastIndexOf('/')+1);
const planned=(name,index)=>{
 const pos=name.lastIndexOf('.');
 const stem=pos>0?name.slice(0,pos):name;
 const number=String(Number($('start').value)+index).padStart(+$('digits').value,'0');
 let result=$('pattern').value.replace(/\{(name|n)\}/g,(_,field)=>field==='name'?stem:number);
 if($('letter').value==='lower')result=result.toLowerCase();
 if($('letter').value==='upper')result=result.toUpperCase();
 return result+(pos>0?name.slice(pos):'');
};
function render(){
 const n=items.length;
 const correct=$('start').checkValidity()&&$('start').value!==''&&!!$('pattern').value.trim()&&!/[{}]/.test($('pattern').value.replace(/\{(name|n)\}/g,''));
 const keys=items.map((it,i)=>fold((it.dir||'')+planned(it.name,i)));
 const counts=new Map();
 for(const k of keys)counts.set(k,1+(counts.get(k)||0));
 let bad=0,changed=0;
 rows((it,i)=>{
  const box=el('div','flex'),next=planned(it.name,i);
  const err=!correct||!valid(next)?'Invalid name':counts.get(keys[i])>1?'Duplicate':desktop&&next!==it.name&&it.neighbors.has(fold(next))?'Already exists':'';
  const from=el('small','ellipsis',it.name);from.title=it.path||it.name;
  const to=el('strong','ellipsis'+(err?' warn':''),(err?err+' · ':'→ ')+next);
  to.style.color='var(--brand)';to.title=to.textContent;
  box.append(from,to);
  if(err)bad++;if(next!==it.name)changed++;it.next=next;
  return box
 },render);
 const example=items[0]?.name||'IMG_7294.jpg';
 $('source').textContent=(n?'First file':'Example')+' · '+example;
 $('sample').textContent=correct?planned(example,0):'Check the pattern and start number';
 $('save').replaceChildren(icon(desktop?'arrow':'save'),desktop?'Review rename':'Download ZIP');
 $('save').disabled=!correct||!!bad||!n||(desktop&&!changed)||busy;
 $('undo').hidden=!undo.length;
 $('summary').classList.toggle('warn',!!bad);
 $('summary').textContent=bad?bad+' name conflicts or invalid names. Adjust the pattern.':n?changed+' of '+n+' names will change.':'';
}
async function contents(folder){
 const entries=await N.filesystem.readDirectory(folder);
 return new Map(entries.map(e=>[fold(e.entry),e]));
}
async function refresh(){
 const dirs=new Map();
 for(const it of items){
  if(!dirs.has(it.dir))dirs.set(it.dir,await contents(it.dir));
  it.neighbors=dirs.get(it.dir)
 }
}
async function pick(){
 if(busy)return;
 lock(true);report('');
 try{
  const paths=await N.os.showOpenDialog('Choose files to rename',{multiSelections:true});
  const fresh=[];
  for(let path of paths){
   if(globalThis.NL_OS==='Windows')path=path.replaceAll('\\','/');
   if(!dir(path)||items.concat(fresh).some(it=>fold(it.path)===fold(path)))continue;
   const stat=await N.filesystem.getStats(path);
   if(!stat.isFile)continue;
   fresh.push({path,name:base(path),dir:dir(path),neighbors:new Map()})
  }
  if(items.length+fresh.length>500)throw Error('Choose up to 500 files at once.');
  items.push(...fresh);await refresh()
 }catch(e){report(e.message||'Could not read these files. Check folder access.',true)}
 finally{lock(false);render()}
}
function add(files){
 if([...items,...files].reduce((n,it)=>n+it.size,0)>250*1024*1024||items.length+files.length>500)return report('Use up to 500 files totaling 250 MB.',true);
 report('');items.push(...files);render()
}
async function check(pair){
 const folder=dir(pair.from),entries=await contents(folder);
 if(entries.has(fold(base(pair.to))))throw Error('Destination exists: '+base(pair.to));
 const current=entries.get(fold(base(pair.from)));
 if(!current||current.entry!==base(pair.from)||/link/i.test(current.type))throw Error('Original missing or unsupported: '+base(pair.from));
 const stat=await N.filesystem.getStats(pair.from);
 if(!stat.isFile||stat.size!==pair.size||stat.modifiedAt!==pair.modifiedAt)throw Error('File changed: '+base(pair.from));
}
function reverse(p){return {...p,from:p.to,to:p.from}}
async function execute(plan,isUndo){
 lock(true);const done=[];
 try{
  for(const step of plan)await check(step);
  for(const step of plan){
   await check(step);
   await N.filesystem.move(step.from,step.to);done.push(step);
   report('Renaming '+done.length+' / '+plan.length+'…')
  }
  undo=isUndo?[]:done.map(reverse).reverse();
  for(const it of items){
   const step=done.find(s=>s.from===it.path);
   if(step){it.path=step.to;it.name=base(it.path)}
  }
  if(!isUndo)$('pattern').value='{name}';
  $('letter').value='keep';
  report((isUndo?'Restored ':'Renamed ')+done.length+' files.');notify('Finished')
 }catch(e){
  const remaining=[];
  for(const step of done.reverse()){
   try{await check(reverse(step));await N.filesystem.move(step.to,step.from)}
   catch{remaining.push(step.to)}
  }
  if(remaining.length){items.length=0;undo=[]}
  report((e.message||'Rename failed.')+(remaining.length?'\nCheck these files manually:\n'+remaining.join('\n'):done.length?' All completed changes were reversed.':' No files renamed.'),true)
 }finally{
  try{await refresh()}catch{notify('Reload the files before another rename.')}
  lock(false);render()
 }
}
$('undo').onclick=()=>{if(undo.length&&!busy)execute(undo,true)};
$('save').onclick=async()=>{
 if(busy)return;
 lock(true);
 try{
  if(desktop){
   pending=[];
   for(const it of items.filter(t=>t.next!==t.name)){
    const {size,modifiedAt}=await N.filesystem.getStats(it.path);
    pending.push({from:it.path,to:it.dir+it.next,size,modifiedAt})
   }
   $('question').textContent=pending.length+' files will be renamed in their current folders. You can undo the last batch while this window stays open.';
   $('confirm').showModal();$('cancel').focus()
  }else{
   const data=Object.create(null);
   for(const it of items)data[it.next]=new Uint8Array(await it.arrayBuffer());
   download(zipSync(data,{level:0}),'BatchName.zip','application/zip');report('Archive prepared. The original files are unchanged.')
  }
 }catch{report('Could not prepare files. Check the selection and try again.',true)}
 finally{lock(false);render()}
};
$('cancel').onclick=()=>$('confirm').close();
$('apply').onclick=()=>{$('confirm').close();execute(pending,false)};
$('reset').onclick=()=>{for(const id of ['pattern','digits','start','letter'])$(id).value=({pattern:'Photo-{n}',digits:'3',start:'1',letter:'keep'})[id];render()};
for(const id of ['pattern','digits','start','letter'])$(id).oninput=render;
for(const id of ['original','num'])$(id).onclick=()=>{const p=$('pattern');p.setRangeText($(id).textContent,p.selectionStart,p.selectionEnd,'end');p.focus();render()};
if(desktop){
 $('headline').textContent='Choose files to rename';
 $('limit').textContent='Up to 500 regular files';
}
$('destination').textContent=desktop?'Rename in place after confirmation':'Renamed copies only · Originals stay intact';
init(add,render,desktop?pick:null);
