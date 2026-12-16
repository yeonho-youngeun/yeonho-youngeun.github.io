// Shared by the main invitation (/) and the game version (/weddingstory/).
// Encrypted contact/account data (AES-256-GCM). Decrypted only at click time.
// Note: the key is necessarily in this source, so this is obfuscation against
// casual scraping/crawlers, not strong secrecy.
(function(){
 const PASS='yeonho-youngeun-wedding-2026-contact-key';
 const DATA={
  phone:{
   groom:'CncQULSfqb6FcgggNUWV2D1ROyC9SoBeiNtBDTSiKcueVh5nSebeM5M=',
   bride:'UO/weohmswKfJpJQNefafTz40B244LeTaVJG5mqjedHFjSbn9SEgdhg='},
  kakao:{
   bride:'jjl2oIAuvCaPlVH3rRyfS0x4qsPEsmzwasrpZZl6T0kBayhIIA=='},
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
  has(type,id){return Boolean(DATA[type]&&DATA[type][id]);},
  // Copies an account number to the clipboard without ever rendering it. Returns true on success.
  async copyAccount(id){
   const account=await window.secureData.get('account',id);
   if(!account)return false;
   try{await navigator.clipboard.writeText(account);return true;}catch{return false;}
  },
  // Copies the account number, then opens the KakaoPay app (store page as fallback).
  // Returns whether the copy succeeded.
  async openKakaoPay(id){
   const copied=id?await window.secureData.copyAccount(id):false;
   const ua=navigator.userAgent;
   const isIOS=/iPhone|iPad|iPod/.test(ua);
   const isAndroid=/Android/.test(ua);
   const fallback=isIOS?'https://apps.apple.com/kr/app/id1464496236':'https://play.google.com/store/apps/details?id=com.kakaopay.app';
   const timer=setTimeout(()=>{if(document.visibilityState!=='hidden')location.href=fallback;},1800);
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')clearTimeout(timer);},{once:true});
   location.href=isAndroid?'intent://#Intent;scheme=kakaopay;package=com.kakaopay.app;end':'kakaopay://';
   return copied;
  },
  // Opens the phone dialer or SMS app for an encrypted phone number.
  async dial(id,kind='tel'){
   const phone=(await window.secureData.get('phone',id)).replace(/[^\d+]/g,'');
   if(phone)location.href=`${kind==='sms'?'sms':'tel'}:${phone}`;
  }
 };
})();
