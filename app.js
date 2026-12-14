const $=s=>document.querySelector(s),icons={
paper:'M5 2h9l5 5v15H5z M14 2v6h5M9 12h6M9 16h6',
db:'M3 6a9 4 0 1 0 18 0a9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
git:'M9 22v-4q0-2 1-2C3 15 2 10 5 6L5 2l5 2h4l5-2v4c3 4 2 9-5 10q1 0 1 2v4M9 20C4 22 5 17 2 17',
save:'M5 3h14v18l-7-5-7 5z',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',close:'M5 5l14 14M5 19L19 5',down:'M5 9l7 7 7-7',web:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(x=>x.insertAdjacentHTML('afterbegin',icon(x.dataset.icon)))
let saved=new Set(),tab=0,topic='All',limit=20
try{saved=new Set(JSON.parse(localStorage.embodiedSaved))}catch{}
const input=$('input'),year=r=>(/^.* [0-9]{4}$/.test(r[1])?r[1].slice(-4):'-'),venue=r=>(r[1]=='-'?'':r[1].replace(/ [0-9]{4}$/,'')),key=r=>r[3]+r[2]+r[0]
function filter(name,choices){
$('.bar').insertAdjacentHTML('beforeend','<div class=select><select aria-label="'+name+'"><option value="">'+name+'</option>'+choices.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select>'+icon('down')+'</div>')
let el=$('.bar div:last-child select');el.onchange=reset;return el}
const years=filter('All years',[...new Set(rows.map(year))].filter(x=>x.length==4).sort().reverse()),venues=filter('All venues',[...new Set(rows.map(venue))].filter(Boolean).sort()),order=filter('Default order',['Newest first','Oldest first','Title A–Z'])
function links(urls){return '<div class="flex links">'+urls.map((u,i)=>u?'<a target=_blank rel=noopener href="'+esc(u)+'">'+icon(['paper','web','git'][i])+['Paper','Website','Code'][i]+'</a>':'').join('')+'</div>'}
function reset(){limit=20;render()}
function render(){
let items=rows.filter(r=>(tab==2?saved.has(key(r)):r[3]==tab)&&(!years.value||years.value==year(r))&&(!venues.value||venues.value==venue(r))&&(topic=='All'||topic==r[2])&&input.value.toLowerCase().trim().split(/\s+/).every(q=>r.slice(0,3).join(' ').toLowerCase().includes(q)))
if(order.selectedIndex)items.sort((a,b)=>order.selectedIndex==3?a[0].localeCompare(b[0]):year(a)=='-'?1:year(b)=='-'?-1:(year(a)-year(b))*(order.selectedIndex==1?-1:1))
$('.tabs').innerHTML=['Papers','Benchmarks & Datasets','Saved'].map((t,i)=>'<button class="'+(i==tab?'on':'')+'" onclick="tab='+i+';reset()">'+icon(['paper','db','save'][i])+t+'<small>'+(i==2?saved.size:rows.filter(r=>r[3]==i).length)+'</small></button>').join('')
$('.topics').innerHTML=['All',...new Set(rows.map(r=>r[2]))].map(t=>'<button class="'+(t==topic?'on':'')+'" onclick="topic=this.innerText;reset()">'+esc(t)+'</button>').join('')
$('#list').innerHTML=items.slice(0,limit).map(r=>'<article><div><h3><a target=_blank rel=noopener href="'+esc(r[4]||r[5])+'">'+esc(r[0])+'</a></h3><div class="flex meta"><span class="tag '+esc(r[2])+'">'+esc(r[2])+'</span>'+(r[1]=='-'?'':esc(r[1]))+'</div></div>'+links(r.slice(4))+'<button aria-label="Toggle bookmark" aria-pressed="'+saved.has(key(r))+'" class="'+(saved.has(key(r))?'saved':'')+'" onclick="toggle('+rows.indexOf(r)+')">'+icon('save')+'</button></article>').join('')||(tab==2&&!saved.size?'<h3>Use the bookmark icon to save resources on this device.</h3>':'<h3>No matching resources</h3><button class=clear onclick="input.value=years.value=venues.value=order.value=\'\';topic=\'All\';reset()">Clear filters</button>')
$('#more').style.display=items.length>limit?'flex':'none'
}
function toggle(i){let k=key(rows[i]);if(!saved.delete(k))saved.add(k);try{localStorage.embodiedSaved=JSON.stringify([...saved])}catch{}render()}
input.oninput=reset;$('#more').onclick=()=>{limit+=20;render()}
document.onkeydown=e=>{if(e.key=='/'&&document.activeElement!=input&&!$('dialog').open){e.preventDefault();input.focus()}}
function popup(work){
$('h2').textContent=work?'Our Work':'Citation'
$('#content').innerHTML=work?works.map(([t,img,...urls])=>'<section><h3>'+esc(t)+'</h3>'+(img?'<img alt="" referrerpolicy="no-referrer" src="'+esc(img)+'">':'')+links(urls)+'</section>').join('')||'No projects listed.':'<pre>'+esc(bib)+'</pre><button class=clear onclick="copyBib(this)">Copy BibTeX</button>'
$('#content').querySelectorAll('img').forEach(el=>{
 const name=el.src.split('/').pop()
 if(['HSR.png','OC-VLA.png','vlaser.png'].includes(name)){
  const local='assets/'+name
  el.onerror=()=>{el.onerror=null;el.src=local}
  if(!navigator.onLine)el.src=local
 }
})
if(!$('dialog').open)$('dialog').showModal()
$('dialog').scrollTop=0}
async function copyBib(btn){try{await navigator.clipboard.writeText(bib);btn.textContent='Copied'}catch{btn.textContent='Select text above to copy'}}
function esc(t){return t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')}
function updateFilters(){
 for(const [el,values] of [[years,[...new Set(rows.map(year))].filter(x=>x.length===4).sort().reverse()],[venues,[...new Set(rows.map(venue))].filter(Boolean).sort()]]){
  const old=el.value
  el.length=1
  for(const value of values)el.add(new Option(value,value))
  el.value=values.includes(old)?old:''
 }
 document.querySelectorAll('.stats b').forEach((e,i)=>e.textContent=rows.filter(r=>r[3]===i).length)
 if(!rows.some(r=>r[2]===topic))topic='All'
}
updateFilters()
render()
sync()
