// Some embedded browsers support WebGL 2 but lack newer JavaScript APIs.
// This module runs before places.js and gym-route.js evaluate their data.
function fallback(target,name,value){
 if(typeof target[name]!=='function')Object.defineProperty(target,name,{value,configurable:true,writable:true})
}
function at(index){
 const i=Math.trunc(index)||0
 return this[i<0?this.length+i:i]
}
fallback(Object,'fromEntries',function(entries){
 const result={}
 for(const [key,value] of entries)Object.defineProperty(result,key,{value,enumerable:true,writable:true,configurable:true})
 return result
})
fallback(Array.prototype,'flatMap',function(map,thisArg){
 const result=[]
 this.forEach((item,index,array)=>{
  const mapped=map.call(thisArg,item,index,array)
  if(Array.isArray(mapped))mapped.forEach(value=>result.push(value))
  else result.push(mapped)
 })
 return result
})
fallback(String.prototype,'trimStart',function(){return this.replace(/^\s+/,'')})
fallback(String.prototype,'trimEnd',function(){return this.replace(/\s+$/,'')})
fallback(Array.prototype,'at',at)
fallback(String.prototype,'at',at)
fallback(Object,'hasOwn',(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key))
fallback(String.prototype,'replaceAll',function(search,replacement){
 if(search instanceof RegExp){
  if(!search.global)throw new TypeError('Expected a global RegExp')
  return this.replace(search,replacement)
 }
 return this.replace(new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),replacement)
})
fallback(Element.prototype,'replaceChildren',function(...nodes){
 this.textContent=''
 this.append(...nodes)
})
// Name tags, the lunch marker and held exercise books use one corner radius.
if(typeof CanvasRenderingContext2D!=='undefined'){
 fallback(CanvasRenderingContext2D.prototype,'roundRect',function(x,y,w,h,r=0){
  r=Math.min(r,w/2,h/2)
  this.moveTo(x+r,y)
  this.arcTo(x+w,y,x+w,y+h,r)
  this.arcTo(x+w,y+h,x,y+h,r)
  this.arcTo(x,y+h,x,y,r)
  this.arcTo(x,y,x+w,y,r)
  this.closePath()
 })
}

// Older iOS treats <dialog> as a plain element. Limit the fallback to
// these three existing nodes so unrelated HTML elements remain untouched.
export function installDialogFallback(){
 for(const dlg of document.querySelectorAll('#popup,#campusPlay,#skyAtlas')){
  if(typeof dlg.showModal==='function')continue
  const shade=document.createElement('div')
  shade.style.cssText='position:fixed;top:0;right:0;bottom:0;left:0;background:#071a356f;z-index:55'
  shade.hidden=true
  dlg.parentNode.insertBefore(shade,dlg)
  dlg.setAttribute('role','dialog')
  dlg.setAttribute('aria-modal','true')
  Object.assign(dlg.style,{display:'none',position:'fixed',zIndex:56})
  if(dlg.id!=='skyAtlas')Object.assign(dlg.style,{
   top:'50%',left:'50%',bottom:'auto',right:'auto',margin:0,transform:'translate(-50%,-50%)',maxHeight:'85vh'
  })
  let previous
  dlg.showModal=()=>{
   previous=document.activeElement
   dlg.setAttribute('open','')
   dlg.style.display='block'
   shade.hidden=false
  }
  dlg.close=()=>{
   if(!dlg.hasAttribute('open'))return
   dlg.removeAttribute('open')
   dlg.style.display='none'
   shade.hidden=true
   previous?.focus?.()
   dlg.dispatchEvent(new Event('close'))
  }
  if(!('open' in dlg))Object.defineProperty(dlg,'open',{get:()=>dlg.hasAttribute('open')})
  function cancel(){
   if(!dlg.open)return
   if(dlg.oncancel)dlg.oncancel(new Event('cancel',{cancelable:true}))
   else dlg.close()
  }
  shade.onclick=cancel
  window.addEventListener('keydown',e=>{
   if(dlg.open&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();cancel()}
  },true)
 }
}
