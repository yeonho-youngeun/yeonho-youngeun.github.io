(() => {
 const button=document.getElementById('kakaoShare'),status=document.getElementById('shareStatus');
 let config;
 fetch('share-config.json').then(r=>r.json()).then(value=>{config=value;button.disabled=false;}).catch(()=>{status.textContent='공유 정보를 불러오지 못했습니다.';});
 button.addEventListener('click',async()=>{
  try{if(!window.Kakao?.isInitialized()){await window.prepareSimpleShare();}if(!window.Kakao?.isInitialized())throw Error();
   Kakao.Share.sendDefault({objectType:'feed',content:{title:config.title,description:config.description,imageUrl:new URL(config.image,config.url).href,imageWidth:config.imageWidth,imageHeight:config.imageHeight,link:{mobileWebUrl:config.url,webUrl:config.url}},buttons:[{title:'청첩장 보기',link:{mobileWebUrl:config.url,webUrl:config.url}}]});
  }catch{status.textContent='카카오톡 공유를 열지 못했습니다. 잠시 후 다시 시도해주세요.';}
 });
})();
