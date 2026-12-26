'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const books=window.folio, pad=n=>String(n).padStart(2,'0')
const release='https://github.com/DolomitiAugust/library/releases/', repo='https://github.com/DolomitiAugust/library/blob/main/fall-of-hyperion/'
const frames=books.flatMap((c,k)=>{
 let elapsed=0
 return c.shots.map((s,j)=>{
  const n=Math.floor(j/3),time=elapsed
  elapsed+=s.sec
  return {...s,j,k,c,n,time,scene:c.scenes[n],art:c.path+'/images/'+s.id+'.webp',board:c.path+'/boards/'+pad(n+1)+'.webp'}
 })
})
const home=$('#contents'),reader=$('#reader'),gallery=$('#gallery'),light=$('#light'),large=$('#large'),vol=$('#vol'),key='library.fall-of-hyperion.frame'
let current=-1, sheet=false, last=''
const nearby=new Map()
function warmFrames(idx,dir){
 if(navigator.connection?.saveData)return
 const wanted=[idx+dir,idx+2*dir,idx-dir].filter(n=>frames[n])
 for(const n of nearby.keys())if(!wanted.includes(n))nearby.delete(n)
 for(const n of wanted){
  if(nearby.has(n))continue
  const img=new Image()
  img.fetchPriority='low'
  img.src=frames[n].art
  nearby.set(n,img)
  img.decode?.().catch(()=>{})
 }
}
// An img can keep painting the last frame while a slow replacement loads.
function picture(img,file,alt){
 const box=img.parentElement
 img.alt=alt
 if(img.getAttribute('src')===file&&img.naturalWidth&&img.complete)return
 const sync=()=>{
  if(img.getAttribute('src')!==file)return
  if(img.complete&&img.naturalWidth)delete box.dataset.wait
  else box.dataset.wait=img.complete?'画面未能载入':'正在载入…'
 }
 img.onload=img.onerror=sync
 img.src=file
 sync()
}
const label=c=>c.label+'　'+c.title
const t=(sel,value)=>$(sel).textContent=value
const fmt=sec=>pad(Math.floor(sec/60))+':'+pad(Math.floor(sec%60))+((sec%1)?':'+pad(Math.round((sec%1)*24)):'')
const remember=id=>{last=id;try{localStorage.setItem(key,id)}catch{}}
try{last=localStorage.getItem(key)||''}catch{}
let chosen=books.length-1
const tag=c=>'fall-of-hyperion-'+c.path.slice(8)
const tools=$('#tools')
document.addEventListener('click',e=>{
 if(!e.target.closest('#tools')||e.target.closest('.menu button,.menu a'))tools.open=false
})
document.addEventListener('focusin',e=>{if(!tools.contains(e.target))tools.open=false})
function selectChapter(i){
 chosen=i
 const c=books[chosen],mark=frames.find(s=>s.id===last),start='#'+c.shots[0].id
 const resume=mark?.k===i&&mark.j<c.shots.length-1
 all('.chapter-link').forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
 const cover=$('.frontispiece')
 cover.href=start;cover.setAttribute('aria-label','从'+c.label+'读起')
 const img=cover.querySelector('img')
 img.src=c.path+'/images/'+c.cover+'.webp'
 img.alt=c.desc
 $('#resume').href=resume?'#'+last:start
 t('#current-title',label(c))
 t('#resume',resume?'接着读 · '+pad(mark.j+1):'从这里读')
 $('#pdf').href=c.path+'/'+c.pdf;t('#pdf',c.label+'手稿 PDF')
 $('#continuity').href=repo+c.path+'/continuity.md'
 $('#archive').href=release+'tag/'+tag(c)
}
function expand(i){
 const panels=all('.parts'),buttons=all('.expand')
 panels.forEach((panel,k)=>{
  panel.hidden=k!==i
  buttons[k].setAttribute('aria-expanded',String(k===i))
 })
}
for(const [i,c] of books.entries()){
 vol.add(new Option(label(c),String(i)))
 const line=document.createElement('div')
 line.className='chapter-line'
 line.innerHTML='<a class="chapter-link" href="#'+c.shots[0].id+'"><small>'+c.label+'</small><strong>'+c.title+'</strong></a>'+
 '<button class="expand" aria-expanded="false" aria-controls="parts-'+i+'" aria-label="'+c.label+'场次"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>'
 const panel=document.createElement('div')
 panel.className='parts';panel.id='parts-'+i;panel.hidden=true
 const button=line.querySelector('button')
 button.onclick=()=>{
  const open=panel.hidden
  selectChapter(i);expand(open?i:-1)
  const rect=line.getBoundingClientRect()
  if(rect.top<0||rect.bottom>innerHeight-50)line.scrollIntoView({block:'start'})
 }
 c.scenes.forEach((scene,n)=>{
  const f=frames.find(x=>x.k===i&&x.n===n)
  const a=document.createElement('a')
  a.href='#'+f.id;a.className='part'
  a.innerHTML='<span>'+pad(n+1)+'</span><span>'+scene.title+'</span><em>'+fmt(f.time)+'</em>'
  panel.append(a)
 })
 const meta=document.createElement('p')
 meta.textContent=c.scenes.length+' 页　·　'+c.shots.length+' 镜　·　'+fmt(c.shots.reduce((n,s)=>n+s.sec,0))
 panel.append(meta)
 $('#chapters').append(line,panel)
}
function contents(){
 const mark=frames.find(s=>s.id===last)
 const selected=books.findIndex(c=>c.path===location.hash.slice(1))
 const next=mark&&mark.j===mark.c.shots.length-1&&books[mark.k+1]
 selectChapter(selected!==-1?selected:next?mark.k+1:mark?.k??books.length-1)
 expand(selected)
}
function render(){
 const idx=frames.findIndex(f=>f.id===location.hash.slice(1).toUpperCase())
 const first=idx<0, dir=current>=0&&idx<current?-1:1
 current=idx;home.hidden=!first;reader.hidden=first
 tools.open=false
 for(const x of ['#chapter','#toc','#sheet','#home'])$(x).hidden=first
 for(const x of ['.shelf','#credit'])$(x).hidden=!first
 if(first){
  nearby.clear()
  if(light.open)light.close()
  if(gallery.open)gallery.close()
  document.title='海伯利安的陨落 · 导演分镜手稿'
  contents();return
 }
 const s=frames[idx],c=s.c
 document.title=s.title+' · 海伯利安的陨落 · '+c.label
 t('#chapter',label(c))
 $('#chapter').setAttribute('aria-label',label(c)+' · 分镜总览')
 t('.scene',pad(s.n+1)+'　'+s.scene.title)
 t('#time',fmt(s.time)+' – '+fmt(s.time+s.sec))
 picture($('#art'),s.art,s.alt||s.title);remember(s.id)
 t('.scene-text',s.alt);$('.scene-text').hidden=!s.voice;t('.location',s.scene.place);t('#no',pad(idx+1));t('#title',s.title)
 t('.camera',s.camera+'　·　'+(s.sec<1?Math.round(s.sec*24)+' 格':s.sec+' 秒'))
 t('.speaker',s.voice?(s.speaker||'旁白'):'画面');t('.dialogue',s.voice||s.alt)
 t('.audio b',s.sound);$('.audio').hidden=!s.sound;t('.pencil',s.note);t('.memo p',s.scene.note)
 t('#pdf','本章手稿 PDF');$('#pdf').href=c.path+'/'+c.pdf+'#page='+(s.n+1)
 $('#continuity').href=repo+c.path+'/continuity.md'
 $('#archive').href=release+'tag/'+tag(c)
 $('.plate .counter').textContent=pad(s.j+1)+' / '+c.shots.length
 for(const [dir,cl] of [[-1,'.prev'],[1,'.next']]){
  const b=$('.plate '+cl),f=frames[idx+dir]
  b.disabled=!f&&dir>0;b.textContent=idx===0&&dir<0?'上部末镜':f&&f.c!==c?(dir>0?'下一章':'上一章'):(dir>0?'下一镜':'上一镜')
 }
 if(light.open)drawLight()
 warmFrames(idx,dir)
}
function move(n){
 if(!frames[n])return
 history.replaceState(null,'','#'+frames[n].id)
 render()
 if(!light.open&&window.scrollY>0)window.scrollTo(0,0)
}
function turn(dir){
 if(gallery.open)return
 if(current<0)return
 const s=frames[current]
 if(!light.open&&dir<0&&current===0){location.href='../hyperion/#E018';return}
 if(sheet&&light.open){
  let k=current-s.j%3+3*dir
  if(!frames[k])return
  move(k)
 }else move(current+dir)
}
all('.prev').forEach(el=>el.onclick=()=>turn(-1))
all('.next').forEach(el=>el.onclick=()=>turn(1))
function drawLight(){
 const s=frames[current],f=sheet?s.board:s.art
 t('#lightname',s.c.label+'　'+(sheet?s.scene.title:s.title))
 const n=sheet?s.n:s.j, count=sheet?s.c.scenes.length:s.c.shots.length
 picture(large,f,sheet?s.scene.title+'　分镜页':s.alt)
 $('#full').href=f;t('#light .counter',pad(n+1)+' / '+count)
 for(const [dir,cl] of [[-1,'.prev'],[1,'.next']]){
  const b=$('#light '+cl);b.textContent=(dir>0?'下一':'上一')+(sheet?'页':'镜')
  if(sheet&&(n+dir<0||n+dir>=count)&&frames[current-s.j%3+dir*3])b.textContent=dir<0?'上一章':'下一章'
  b.disabled=sheet?!frames[current-s.j%3+dir*3]:!frames[current+dir]
 }
}
function showLight(board){sheet=board;drawLight();light.showModal()}
$('#sheet').onclick=()=>showLight(true);$('#open').onclick=()=>showLight(false)
function tiles(){
 const c=books[Number(vol.value)],dst=$('#tiles')
 dst.replaceChildren()
 c.scenes.forEach((scene,n)=>{
  const h=document.createElement('h3');h.textContent=pad(n+1)+'　'+scene.title
  const row=document.createElement('div');row.className='row'
  for(const s of c.shots.slice(n*3,n*3+3)){
   const a=document.createElement('a'),img=new Image()
   a.href='#'+s.id;if(frames[current]?.id===s.id)a.setAttribute('aria-current','true')
   img.loading='lazy';img.alt=s.title;img.src=c.path+'/images/'+s.id+'.webp'
   a.append(img,document.createTextNode(pad(Number(s.id.slice(1)))+'　'+s.title))
   a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();gallery.close()
    if(current<0)location.hash=s.id;else move(frames.findIndex(x=>x.id===s.id))
   };row.append(a)
  }
  dst.append(h,row)
 });gallery.scrollTop=0
}
function grid(){
 vol.value=String(Math.max(0,frames[current]?.k??chosen));tiles();gallery.showModal()
 $('#tiles [aria-current]')?.scrollIntoView({block:'center'})
}
vol.onchange=tiles;$('#grid').onclick=grid;$('#chapter').onclick=grid
for(const d of [gallery,light]){
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d || e.target===$('#stage'))d.close()}
}
light.onclose=()=>{sheet=false}
document.addEventListener('keydown',e=>{
 if(tools.open){
  if(e.key==='Escape'){tools.open=false;tools.querySelector('summary').focus();e.preventDefault()}
  return
 }
 if(window.ShotStudy?.active||e.metaKey||e.ctrlKey||e.altKey||gallery.open||current<0||e.defaultPrevented)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
 if(!light.open && e.key==='Escape')location.hash='contents'
})
for(const area of [$('.plate'),$('#stage')]){
 let touch
 area.addEventListener('touchstart',e=>{
  if(e.target.closest('.turn')){touch=null;return}
  let a=e.touches[0];touch=e.touches.length===1&&a.clientX>20&&a.clientX<innerWidth-20?a:null
 },{passive:true})
 area.addEventListener('touchmove',e=>{
  if(!touch||e.touches.length!==1||!e.cancelable||window.visualViewport?.scale>1.03)return
  const x=e.touches[0].clientX-touch.clientX,y=e.touches[0].clientY-touch.clientY
  if(Math.abs(x)>Math.max(12,1.5*Math.abs(y)))e.preventDefault()
 },{passive:false})
 area.addEventListener('touchcancel',()=>touch=null)
 area.addEventListener('touchend',e=>{
  if(!touch||e.touches.length||window.visualViewport?.scale>1.03)return
  const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;touch=null
  if(Math.abs(x)>Math.max(42,1.5*Math.abs(y))){if(e.cancelable)e.preventDefault();turn(x<0?1:-1)}
 },{passive:false})
}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)})
window.addEventListener('pageshow',e=>{if(e.persisted&&current<0){try{last=localStorage.getItem(key)}catch{}render()}})
render()
const findFrames=frames.map(s=>({
 code:s.id,localNo:s.j+1,file:s.art,title:s.title,chapter:s.c.path,keywords:[s.scene.title,s.c.title,s.speaker,s.alt,s.voice,s.note,s.scene.place].join(' '),ratio:1.5
}))
if(!window.ShotStudy||!window.ShotPairs)all('[data-cut-mode]').forEach(b=>b.hidden=true)
else all('[data-cut-mode]').forEach(b=>b.onclick=()=>{
 const start=frames[current]?.id||books[chosen].shots.find(s=>s.id===last)?.id||books[chosen].shots[0].id
 ShotStudy.launch('fall',findFrames,start,code=>{
  if(current<0)location.hash=code
  else{sheet=false;move(frames.findIndex(s=>s.id===code))}
 },b.dataset.cutMode==='find')
})
