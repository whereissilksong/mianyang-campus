const campusPath='/HiMianYangZhongXue'
export default {async fetch(request,env){
 const url=new URL(request.url)
 if(url.pathname.startsWith('/api/')){
  try{return await room(request,env.DB)}
  catch{return new Response('Temporary service interruption',{status:503,headers:{'cache-control':'no-store'}})}
 }
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
 if(!['/',campusPath,campusPath+'/', '/index.html'].includes(url.pathname))return new Response(null,{status:404})
 return new Response(request.method==='HEAD'?null:html,{headers:{
  'content-type':'text/html; charset=utf-8',
  'cache-control':'public, max-age=0, must-revalidate',
  'referrer-policy':'no-referrer',
  'x-content-type-options':'nosniff',
  'permissions-policy':'camera=(), microphone=(), geolocation=()'
 }})
}}
