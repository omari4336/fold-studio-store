const products=$('products'), category=$('category'), search=$('search'), sort=$('sort')
let catalog=[], page=1, query='', timer, ready=false
const money=n=>'$'+n.toFixed(2)
function make(tag,text,cls){
 const el=document.createElement(tag)
 if(text!=null)el.textContent=text
 if(cls)el.className=cls
 return el
}
function button(label,action){
 const el=make('button',label)
 el.onclick=action
 return el
}
function image(p){
 const el=make('img')
 el.src=p.image
 el.alt=p.title
 return el
}
function view(mode){
 localStorage.layout=mode
 products.className=mode
 for(const id of ['grid','list'])$(id).setAttribute('aria-pressed',id===mode)
}
$('grid').onclick=()=>view('grid')
$('list').onclick=()=>view('list')
view(localStorage.layout||'grid')
async function request(path){
 const res=await fetch('https://fakestoreapi.com/products'+path)
 if(!res.ok)throw Error(res.status)
 return res.json()
}
async function load(){
 $('status').textContent='Loading products…'
 products.replaceChildren(...Array.from({length:8},()=>make('div','','card skeleton')))
 try{
  const [items,categories]=await Promise.all([request(''),request('/categories')])
  catalog=items
  categories.forEach(c=>category.add(new Option(c,c)))
  category.className=''
  ready=true
  render()
 }catch(err){
  products.replaceChildren()
  $('status').replaceChildren('Could not load products ',button('Try again',load))
  console.info('[catalog] unavailable',err.message)
 }
}
function reset(){page=1;if(ready)render()}
search.oninput=()=>{
 clearTimeout(timer)
 timer=setTimeout(()=>{
  query=search.value.trim()
  console.log('[search] running for',query)
  reset()
 },300)
}
for(const el of [category,sort])el.onchange=()=>{
 console.log('[filter]',el.id,el.value)
 reset()
}
function render(){
 const matches=catalog.filter(p=>!category.value||p.category===category.value)
 .filter(p=>p.title.toLowerCase().includes(query.toLowerCase()))
 if(sort.value)matches.sort((a,b)=>Number(sort.value)*(a.price-b.price))
 const start=(page-1)*8, total=matches.length
 products.replaceChildren()
 $('pages').replaceChildren()
 if(!total){
  $('status').replaceChildren('No products match “'+query+'” ',button('Clear filters',()=>{
   clearTimeout(timer)
   search.value=query=category.value=sort.value=''
   reset()
  }))
  return
 }
 $('status').textContent='Showing '+(start+1)+'–'+Math.min(start+8,total)+' of '+total
 for(const p of matches.slice(start,start+8)){
  const card=make('article',null,'card')
  const open=button('',()=>details(p))
  open.append(image(p),make('strong',p.title))
  card.append(open,make('b',money(p.price)),addButton(p))
  products.append(card)
 }
 const last=Math.ceil(total/8)
 function link(label,n){
  const el=button(label,()=>{page=n;render();$('status').scrollIntoView({block:'center'})})
  el.disabled=n<1||n>last
  if(n===page)el.setAttribute('aria-current','page')
  $('pages').append(el)
 }
 link('Previous',page-1)
 for(let n=1;n<=last;n++)link(n,n)
 link('Next',page+1)
}
