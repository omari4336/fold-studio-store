const $=id=>document.getElementById(id)
const root=document.documentElement
const store=location.pathname.endsWith('store.html')
function theme(mode){
 root.dataset.theme=mode
 $('theme').textContent=mode==='dark'?'☀':'◐'
}
theme(localStorage.theme|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))
$('theme').onclick=()=>theme(localStorage.theme=root.dataset.theme==='dark'?'light':'dark')
function translate(lang){
 root.lang=lang
 root.dir=lang==='ar'?'rtl':'ltr'
 document.querySelectorAll('[data-ar]').forEach(el=>{
 el.dataset.en??=el.textContent
 el.textContent=el.dataset[lang]
 })
}
if(!store){
 translate(localStorage.lang||'en')
 $('lang').onclick=()=>translate(localStorage.lang=root.lang==='en'?'ar':'en')
}
