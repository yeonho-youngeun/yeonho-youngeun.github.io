// Encrypted contact/account data (AES-256-GCM). Decrypted only at click time.
// Note: the key is necessarily in this source, so this is obfuscation against
// casual scraping/crawlers, not strong secrecy.
(function(){
 const PASS='yeonho-youngeun-wedding-2026-contact-key';
 const DATA={
  phone:{
   groom:'CncQULSfqb6FcgggNUWV2D1ROyC9SoBeiNtBDTSiKcueVh5nSebeM5M=',
   bride:'UO/weohmswKfJpJQNefafTz40B244LeTaVJG5mqjedHFjSbn9SEgdhg='},
  account:{
   groom:'OE9CVWZJFx8zwEG0UBs9QjB4Z4Bjv1RubIrIi0ULSEfN5p8lU0nSGPE=',
   bride:'2GtzDLn7ulQzvHKi3Q4OtvHSTYYZrglc6aTWYpyA/FYI9wAiIj3uIA8='}
 };
 let keyPromise;
 function getKey(){
  return keyPromise||(keyPromise=crypto.subtle.digest('SHA-256',new TextEncoder().encode(PASS))
   .then(h=>crypto.subtle.importKey('raw',h,'AES-GCM',false,['decrypt'])));
 }
 window.secureData={
  async get(type,id){
   const b64=DATA[type]&&DATA[type][id];
   if(!b64)return '';
   try{
    const raw=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},await getKey(),raw.slice(12));
    return new TextDecoder().decode(plain);
   }catch{return '';}
  },
  has(type,id){return Boolean(DATA[type]&&DATA[type][id]);}
 };
})();
