(() => {
 const grid=document.getElementById('galleryGrid'),more=document.getElementById('galleryMore');
 const modal=document.getElementById('galleryLightbox'),image=document.getElementById('lightboxImg'),caption=document.getElementById('lightboxCaption');
 const close=document.getElementById('closeLightboxBtn'),prev=document.getElementById('galleryPrev'),next=document.getElementById('galleryNext'),position=document.getElementById('galleryPosition');
 let photos=[],shown=0,current=0,trigger,version=0;const cache=new Map();const queue=[];let active=0;
 modal.inert=true;modal.setAttribute('aria-hidden','true');
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);queue.push(entry.target);pump();}}, {root:matchMedia('(min-width:768px)').matches?document.querySelector('.mobile-shell'):null,rootMargin:'240px 0px'});
 function pump() {
  while (active < 3 && queue.length) {
   const img = queue.shift();
   active++;
   img.src = img.dataset.src;
   img.decode()
    .then(() => img.classList.add('is-ready'))
    .catch(() => {
     img.closest('button').setAttribute('aria-label', `${img.alt} 크게 보기 (썸네일 불러오기 실패)`);
    })
    .finally(() => {
     active--;
     pump();
    });
  }
 }
 function addPhotos(){const batch=photos.slice(shown,shown+9),fragment=document.createDocumentFragment();for(const photo of batch){const index=shown++;const card=document.createElement('button');card.type='button';card.className='notion-gallery-card';card.setAttribute('aria-label',`${index+1}번째 웨딩 사진 크게 보기`);const img=document.createElement('img');img.dataset.src=photo.thumb;img.width=400;img.height=400;img.alt=photo.alt;img.decoding='async';card.append(img);card.addEventListener('click',()=>open(index,card));fragment.append(card);}grid.append(fragment);grid.querySelectorAll('img:not([src])').forEach(img=>observer.observe(img));more.hidden=shown>=photos.length;}
 function fit(){if(!modal.classList.contains('open'))return;const shell=document.querySelector('.mobile-shell'),r=shell.getBoundingClientRect(),desktop=matchMedia('(min-width:768px)').matches;Object.assign(modal.style,{left:desktop?r.left+shell.clientLeft+'px':'0',top:desktop?r.top+shell.clientTop+'px':'0',width:desktop?shell.clientWidth+'px':'100%',height:desktop?shell.clientHeight+'px':'100dvh'});}
 function load(index){const src=photos[index].src;if(cache.has(src))return cache.get(src);const img=new Image();img.decoding='async';img.src=src;const promise=img.decode().then(()=>src).catch(error=>{cache.delete(src);throw error;});cache.set(src,promise);return promise;}
 async function show(index){current=(index+photos.length)%photos.length;const token=++version;const selected=current;modal.classList.add('loading');position.textContent=`${current+1} / ${photos.length}`;caption.textContent='사진을 불러오는 중…';try{const src=await load(selected);if(token!==version)return;image.src=src;image.width=photos[selected].width;image.height=photos[selected].height;image.alt=photos[selected].alt;caption.textContent='';// Only retain current and adjacent decoded promises.
 const neighbors=[selected,(selected+1)%photos.length,(selected-1+photos.length)%photos.length];for(const [src] of cache)if(!neighbors.some(i=>photos[i].src===src))cache.delete(src);if(modal.classList.contains('open'))neighbors.slice(1).forEach(i=>load(i).catch(()=>{}));}catch{if(token===version)caption.textContent='사진을 불러오지 못했습니다. 화살표로 다시 시도해주세요.';}finally{if(token===version)modal.classList.remove('loading');}}
 function open(index,button){trigger=button;modal.inert=false;modal.setAttribute('aria-hidden','false');modal.classList.add('open');fit();document.querySelector('.mobile-shell').inert=true;document.body.style.overflow='hidden';show(index);close.focus();}
 function dismiss(){version++;modal.classList.remove('open','loading');modal.inert=true;modal.setAttribute('aria-hidden','true');document.querySelector('.mobile-shell').inert=false;document.body.style.overflow='';trigger?.focus({preventScroll:true});image.removeAttribute('src');cache.clear();}
 close.addEventListener('click',dismiss);prev.addEventListener('click',()=>show(current-1));next.addEventListener('click',()=>show(current+1));modal.addEventListener('click',e=>{if(e.target===modal)dismiss();});modal.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss();if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1);if(e.key==='Tab'){e.preventDefault();const controls=[close,prev,next],i=controls.indexOf(document.activeElement);controls[(i+(e.shiftKey?-1:1)+3)%3].focus();}});
 let resizeFrame;window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(fit);},{passive:true});
 more.addEventListener('click',addPhotos);
 fetch('gallery-manifest.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{photos=data.photos;grid.replaceChildren();if(photos.length)addPhotos();else grid.textContent='갤러리 사진을 준비 중입니다.';}).catch(()=>{grid.textContent='사진을 불러오지 못했습니다. 새로고침해주세요.';more.hidden=true;});
})();
