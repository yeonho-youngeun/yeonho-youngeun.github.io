// Phone numbers are stored encrypted in secure-data.js and decrypted on click.
const invitationContacts = [
 {role:'신랑',name:'이연호',phoneId:'groom',kakao:''},
 {role:'신부',name:'김영은',phoneId:'bride',kakao:'0000eun22',kakaoQr:'assets/kakao-profile-qr.png'},
 {role:'신랑 아버지',name:'이종일',phoneId:'',kakao:''},
 {role:'신부 아버지',name:'김종덕',phoneId:'',kakao:''},
 {role:'신랑 어머니',name:'김상금',phoneId:'',kakao:''},
 {role:'신부 어머니',name:'이을순',phoneId:'',kakao:''},
];
const contactIcons={phone:'<path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c0 2-2 3-4 2A20 20 0 0 1 3 7c-1-2 0-4 2-4Z"/>',sms:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7" fill="none" stroke="white" stroke-width="1.8"/>',kakao:'<path d="M21 11c0 5-5 8-11 7l-5 3 1-5C0 11 4 3 12 3c5 0 9 3 9 8Z"/>'};
const contactDialog=document.getElementById('contactDialog');
let contactTrigger;
let kakaoQrDialog;
function openKakaoQr(person){
 if(!kakaoQrDialog){
  kakaoQrDialog=document.createElement('dialog');
  kakaoQrDialog.className='contact-dialog kakao-qr-dialog';
  kakaoQrDialog.setAttribute('aria-labelledby','kakaoQrTitle');
  kakaoQrDialog.innerHTML='<button type="button" class="contact-close" aria-label="QR 닫기">×</button><h2 id="kakaoQrTitle">카카오톡 프로필</h2><img class="kakao-profile-qr" alt="카카오톡 프로필 QR 코드"><p class="kakao-profile-id"></p><button type="button" class="kakao-id-copy">ID 복사</button><p class="kakao-qr-status" role="status" aria-live="polite">다른 기기로 QR 코드를 스캔해 주세요.</p>';
  document.body.append(kakaoQrDialog);
  kakaoQrDialog.querySelector('.contact-close').addEventListener('click',()=>kakaoQrDialog.close());
  kakaoQrDialog.querySelector('.kakao-id-copy').addEventListener('click',async()=>{
   const status=kakaoQrDialog.querySelector('.kakao-qr-status');
   try{await navigator.clipboard.writeText(kakaoQrDialog.dataset.kakaoId);status.textContent='카카오톡 ID를 복사했어요.';}
   catch{status.textContent=`카카오톡에서 ID ${kakaoQrDialog.dataset.kakaoId}를 검색해 주세요.`;}
  });
  kakaoQrDialog.addEventListener('click',event=>{if(event.target===kakaoQrDialog){const r=kakaoQrDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)kakaoQrDialog.close();}});
 }
 kakaoQrDialog.querySelector('.kakao-profile-qr').src=person.kakaoQr;
 kakaoQrDialog.querySelector('.kakao-profile-id').textContent=`카카오톡 ID · ${person.kakao}`;
 kakaoQrDialog.querySelector('.kakao-qr-status').textContent='다른 기기로 QR 코드를 스캔해 주세요.';
 kakaoQrDialog.dataset.kakaoId=person.kakao;
 kakaoQrDialog.showModal();
}
for(const person of invitationContacts){
 const card=document.createElement('article');card.className='family-card';
 const role=document.createElement('small');role.textContent=person.role;
 const name=document.createElement('h3');name.textContent=person.name;
 const actions=document.createElement('div');actions.className='family-actions';
 const isParent=person.role.includes('아버지')||person.role.includes('어머니');
 const hasPhone=Boolean(person.phoneId)&&window.secureData.has('phone',person.phoneId);
 for(const [kind,label] of (isParent?[['phone','전화'],['sms','문자']]:[['phone','전화'],['sms','문자'],['kakao','카카오톡']])){
  const isQrKakao=kind==='kakao'&&Boolean(person.kakaoQr);
  const url=kind==='kakao'?(/^https:\/\/(open\.kakao\.com|pf\.kakao\.com)\//.test(person.kakao)?person.kakao:''):'';
  const isPhoneAction=kind!=='kakao'&&hasPhone;
  const action=document.createElement(url?'a':'button');
  if(isQrKakao){action.type='button';action.addEventListener('click',()=>openKakaoQr(person));}
  else if(isPhoneAction){action.type='button';action.addEventListener('click',async()=>{
   const phone=(await window.secureData.get('phone',person.phoneId)).replace(/[^\d+]/g,'');
   if(phone)window.location.href=`${kind==='phone'?'tel':'sms'}:${phone}`;
  });}
  else if(url){action.href=url;action.target='_blank';action.rel='noopener noreferrer';}
  else{action.type='button';action.disabled=true;}
  action.setAttribute('aria-label',`${person.role} ${label}${url||isQrKakao||isPhoneAction?'':' 준비 중'}`);
  action.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${contactIcons[kind]}</svg>`;actions.append(action);
 }
 const note=document.createElement('p');note.className='pending';note.textContent=hasPhone||person.kakao?'':'연락처 준비 중';card.append(role,name,actions,note);document.getElementById('familyGrid').append(card);
}
document.querySelectorAll('[data-open-contact]').forEach(button=>button.addEventListener('click',()=>{contactTrigger=button;contactDialog.showModal();}));
contactDialog.querySelector('.contact-close').addEventListener('click',()=>contactDialog.close());
contactDialog.addEventListener('click',event=>{if(event.target===contactDialog){const r=contactDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)contactDialog.close();}});
contactDialog.addEventListener('close',()=>contactTrigger?.focus());
