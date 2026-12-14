const source='https://raw.githubusercontent.com/Hoar012/Awesome-Multimodal-Embodied-AI/main/'
function safeURL(value){
 if(!value)return ''
 try{const u=new URL(value,source);return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}
}
function parse(md){
 const text=md.replace(/<!--[\s\S]*?-->/g,'').replaceAll('\r','')
 const items=[],works=[]
 let kind=-1,group=''
 const link=s=>safeURL(s.match(/\]\((.+)\)/)?.[1]?.trim().replace(/\?$/,''))
 for(const line of text.split('\n').map(l=>l.trim())){
  if(/^## /.test(line)){kind=/\bPapers$/i.test(line)?0:/Benchmarks.*Datasets$/i.test(line)?1:-1;group='';continue}
  if(kind<0)continue
  if(/^###/.test(line)){group=line.replace(/^#+\s*/,'');continue}
  if(!line.startsWith('|')||!group)continue
  const [t,v,w,c]=line.slice(1).split('|').map(x=>x.trim())
  if(!v||!w||!c||/^(Venue|:?--+:?)$/i.test(v))continue
  const title=t.replace(/^\[(.*)\]\(.*\)$/,'$1').replaceAll('**','').trim()
  const paper=link(t),site=link(w)
  if(!title||(!paper&&!site))throw Error('Invalid resource')
  items.push([title,v.replace('Arxiv','arXiv').replace('CORL','CoRL'),group,kind,paper,site,link(c)])
 }
 if(![0,1].every(k=>items.some(r=>r[3]===k)))throw Error('Incomplete library')
 const section=text.split(/^## Our works?\s*$/im)[1]?.split(/^## /m)[0]||''
 for(const block of section.split(/^---\s*$/m)){
  const title=block.match(/\*\*(.+?)\*\*/)?.[1]
  if(!title)continue
  const image=block.match(/<img[^>]*src=["']([^"']+)/i)?.[1]
  const urls=['','','']
  for(const [,url,label] of block.matchAll(/<a[^>]*href=["']([^"']+)["'][^>]*>([^<]*)<\/a>/gi)){
   const i=['paper','website','code'].findIndex(s=>label.toLowerCase().includes(s))
   if(i>=0)urls[i]=safeURL(url)
  }
  works.push([title,safeURL(image),...urls])
 }
 return {rows:items,works,bib:text.match(/\x60{3}bibtex\s*([\s\S]*?)\x60{3}/i)?.[1].trim()||''}
}
const cacheKey='embodied-readme-v1'
let raw=fallback
try{const cached=localStorage.getItem(cacheKey);if(cached){parse(cached);raw=cached}}catch{}
let {rows,works,bib}=parse(raw)
async function sync(){
 const status=$('#sync')
 status.disabled=true
 status.textContent='Checking GitHub…'
 try{
  const res=await fetch(source+'README.md',{cache:'no-store',signal:AbortSignal.timeout(12000),referrerPolicy:'no-referrer'})
  if(!res.ok)throw Error()
  const next=await res.text()
  if(raw!==next){
   const parsed=parse(next)
   ;({rows,works,bib}=parsed)
   updateFilters()
   render()
   if($('dialog').open)popup($('h2').textContent==='Our Work')
   raw=next
   try{localStorage.setItem(cacheKey,next)}catch{}
  }
  status.textContent='GitHub checked at '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+' · Refresh'
 }catch{status.textContent='Showing saved README · Retry'}
 finally{status.disabled=false}
}
