/* Local wildlife photo deck. The encyclopedia and account scripts are independent. */
(()=>{
"use strict";
const hero=document.querySelector('body > header');
if(!hero)return;
hero.classList.add('cfa-live-hero');
const bar=document.querySelector('body > .topbar');
function measure(){
 const h=bar?Math.ceil(bar.getBoundingClientRect().height):0;
 hero.style.setProperty('--cfa-topbar-height',h+'px');
 const ticker=document.querySelector('#sl-project-knowledge-ticker,#sl-info-ticker,#sun-info-ticker,#sl-global-ticker,.sl-info-ticker,.sun-info-ticker,.sl-global-ticker');
 if(ticker&&getComputedStyle(ticker).position==='fixed')hero.style.setProperty('--cfa-ticker-height',Math.ceil(ticker.getBoundingClientRect().height)+'px');
 else hero.style.removeProperty('--cfa-ticker-height');
}
measure();
if(bar&&window.ResizeObserver)new ResizeObserver(measure).observe(bar);
window.addEventListener('resize',measure,{passive:true});
window.addEventListener('load',measure,{once:true});
const deck=document.createElement('div');deck.className='cfa-scene-deck';deck.setAttribute('aria-hidden','true');
const layers=[0,1].map(()=>{const img=document.createElement('img');img.alt='';img.decoding='async';img.draggable=false;deck.append(img);return img});
hero.prepend(deck);
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),
 portrait=matchMedia('(orientation: portrait)'),
 conn=navigator.connection;
const limited=()=>reduced.matches||conn?.saveData===true||/^(slow-2g|2g)$/.test(conn?.effectiveType||'');
let scenes=[],index=-1,front=0,paused=false,timer=0,busy=false,nextImg=null,currentURL='';
const PERIOD=28000,BASE=new URL('./',location.href);
const control=document.createElement('button');control.type='button';control.className='cfa-scene-control';control.hidden=true;hero.append(control);
const translated={
 en:['Pause backgrounds','Resume backgrounds','Image credits','Close'],uk:['Призупинити фони','Відновити фони','Джерела зображень','Закрити'],ru:['Приостановить фоны','Продолжить фоны','Источники изображений','Закрыть'],pl:['Wstrzymaj tła','Wznów tła','Źródła zdjęć','Zamknij'],ro:['Oprește fundalurile','Reia fundalurile','Sursele imaginilor','Închide'],de:['Hintergründe pausieren','Hintergründe fortsetzen','Bildnachweise','Schließen'],fr:['Mettre en pause','Reprendre les arrière-plans','Crédits des images','Fermer'],es:['Pausar fondos','Reanudar fondos','Créditos de imágenes','Cerrar'],it:['Sospendi sfondi','Riprendi sfondi','Crediti immagini','Chiudi'],pt:['Pausar fundos','Retomar fundos','Créditos das imagens','Fechar'],ja:['背景を一時停止','背景を再開','画像提供','閉じる'],zh:['暂停背景','继续背景','图片来源','关闭'],ko:['배경 일시 정지','배경 다시 시작','이미지 출처','닫기'],ar:['إيقاف الخلفيات مؤقتًا','استئناف الخلفيات','مصادر الصور','إغلاق'],hi:['पृष्ठभूमि रोकें','पृष्ठभूमि फिर शुरू करें','चित्र स्रोत','बंद करें'],tr:['Arka planları duraklat','Arka planları sürdür','Görsel kaynakları','Kapat'],nl:['Achtergronden pauzeren','Achtergronden hervatten','Afbeeldingsbronnen','Sluiten'],ka:['ფონის შეჩერება','ფონის გაგრძელება','სურათების წყაროები','დახურვა'],hy:['Դադարեցնել ֆոնը','Շարունակել ֆոնը','Պատկերների աղբյուրներ','Փակել'],el:["Παύση φόντων","Συνέχιση φόντων","Πηγές εικόνων","Κλείσιμο"],cs:["Pozastavit pozadí","Obnovit pozadí","Zdroje obrázků","Zavřít"],sk:["Pozastaviť pozadia","Obnoviť pozadia","Zdroje obrázkov","Zavrieť"],hu:["Hátterek szüneteltetése","Hátterek folytatása","Képforrások","Bezárás"],bg:["Пауза на фона","Възобновяване на фона","Източници на изображенията","Затвори"],sr:["Пауза позадине","Настави позадине","Извори слика","Затвори"],hr:["Pauziraj pozadine","Nastavi pozadine","Izvori slika","Zatvori"],sv:["Pausa bakgrunder","Återuppta bakgrunder","Bildkällor","Stäng"],no:["Sett bakgrunner på pause","Fortsett bakgrunner","Bildekilder","Lukk"],da:["Sæt baggrunde på pause","Genoptag baggrunde","Billedkilder","Luk"],fi:["Keskeytä taustat","Jatka taustoja","Kuvalähteet","Sulje"],lt:["Sustabdyti fonus","Tęsti fonus","Vaizdų šaltiniai","Uždaryti"],lv:["Apturēt fonus","Turpināt fonus","Attēlu avoti","Aizvērt"],et:["Peata taustad","Jätka taustu","Piltide allikad","Sulge"],bn:["পটভূমি থামান","পটভূমি আবার চালু করুন","ছবির উৎস","বন্ধ করুন"],ur:["پس منظر روکیں","پس منظر دوبارہ چلائیں","تصاویر کے ذرائع","بند کریں"],id:["Jeda latar belakang","Lanjutkan latar belakang","Sumber gambar","Tutup"],vi:["Tạm dừng hình nền","Tiếp tục hình nền","Nguồn ảnh","Đóng"],th:["หยุดภาพพื้นหลังชั่วคราว","เล่นภาพพื้นหลังต่อ","ที่มาของภาพ","ปิด"],tl:["I-pause ang mga background","Ipagpatuloy ang mga background","Mga pinagmulan ng larawan","Isara"],sw:["Sitisha mandharinyuma","Endelea na mandharinyuma","Vyanzo vya picha","Funga"]
};
const lang=()=>translated[(document.querySelector('#language')?.value||document.documentElement.lang||'en').slice(0,2)]||translated.en;
let creditsButton,creditsHeading,creditsClose;
function labels(){
 const t=lang();control.textContent=paused?'▶':'Ⅱ';
 control.setAttribute('aria-label',paused?t[1]:t[0]);control.title=paused?t[1]:t[0];control.setAttribute('aria-pressed',String(paused));
 if(creditsButton){creditsButton.textContent='ⓘ '+t[2];creditsHeading.textContent=t[2];creditsClose.textContent='✕';creditsClose.setAttribute('aria-label',t[3]);}
}
document.querySelector('#language')?.addEventListener('change',()=>setTimeout(labels,0));
new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
function safeURL(v){
 try{if(typeof v!=='string'||!v)return '';const u=new URL(v,BASE);return u.origin===location.origin&&u.pathname.startsWith(BASE.pathname)?u.href:''}catch{return ''}
}
function external(v){try{const u=new URL(v);return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}}
function asset(s){return (portrait.matches&&safeURL(s.mobile))||safeURL(s.desktop)}
function place(s){const p=portrait.matches?s.mobilePosition||s.position:s.position;return typeof p==='string'&&CSS.supports('object-position',p)?p:'50% 50%'}
function prepare(s){
 const url=asset(s);if(!url)return Promise.resolve(null);
 return new Promise(resolve=>{const img=new Image();img.decoding='async';let finished=false;const done=ok=>{if(finished)return;finished=true;clearTimeout(timeout);img.onload=img.onerror=null;resolve(ok?{url,s}:null)};const timeout=setTimeout(()=>done(false),12000);img.onload=()=>done(true);img.onerror=()=>done(false);img.src=url;if(img.complete)done(img.naturalWidth>0)});
}
function stopTimer(){clearTimeout(timer);timer=0}
function schedule(){stopTimer();if(!paused&&!limited()&&!document.hidden&&!busy&&scenes.length>1)timer=setTimeout(advance,PERIOD)}
function setPref(){
 const still=limited();hero.classList.toggle('cfa-static-scene',still);hero.classList.toggle('cfa-paused-scene',paused||document.hidden);
 control.hidden=still||scenes.length<2;labels();
 if(still){stopTimer();nextImg=null}else{prefetch();schedule()}
}
function prefetch(){
 if(limited()||paused||document.hidden||index<0||scenes.length<2||nextImg)return;
 const i=(index+1)%scenes.length;nextImg={i,promise:prepare(scenes[i])};
}
function reveal(candidate,i){
 const back=index<0?front:1-front;const img=layers[back];img.src=candidate.url;img.style.objectPosition=place(candidate.s);
 img.classList.add('is-visible');if(index>=0)layers[front].classList.remove('is-visible');
 front=back;index=i;currentURL=candidate.url;hero.classList.add('cfa-scene-ready');
 hero.dataset.cfaScene=candidate.s.id;try{localStorage.setItem('cfa-last-wildlife-scene',candidate.s.id)}catch{}
}
async function advance(){
 if(busy||paused||limited()||document.hidden)return;
 busy=true;stopTimer();let found=false;
 for(let n=1;n<scenes.length;n++){
   const i=(index+n)%scenes.length;
   const item=nextImg?.i===i?await nextImg.promise:await prepare(scenes[i]);nextImg=null;
   if(item&&asset(item.s)===item.url&&!paused&&!limited()&&!document.hidden){reveal(item,i);found=true;break}
   if(paused||limited()||document.hidden)break;
 }
 busy=false;if(!found&&scenes.length>1&&!paused)nextImg=null;prefetch();schedule();
}
control.addEventListener('click',()=>{paused=!paused;setPref()});
document.addEventListener('visibilitychange',setPref);
reduced.addEventListener?.('change',setPref);conn?.addEventListener?.('change',setPref);
portrait.addEventListener?.('change',async()=>{
 nextImg=null;if(index<0||busy)return;const i=index,s=scenes[i];if(asset(s)===currentURL){layers[front].style.objectPosition=place(s);return}
 busy=true;stopTimer();const p=await prepare(s);if(p&&index===i&&asset(s)===p.url)reveal(p,i);busy=false;prefetch();schedule();
});
function addCredits(){
 const footer=document.querySelector('footer');if(!footer||!scenes.length)return;
 creditsButton=document.createElement('button');creditsButton.className='cfa-scene-credits';creditsButton.type='button';footer.append(creditsButton);
 const dialog=document.createElement('dialog');dialog.className='cfa-scene-credits-dialog';dialog.setAttribute('aria-labelledby','cfa-wildlife-credits-title');
 const head=document.createElement('header');creditsHeading=document.createElement('h2');creditsHeading.id='cfa-wildlife-credits-title';
 creditsClose=document.createElement('button');creditsClose.type='button';head.append(creditsHeading,creditsClose);dialog.append(head);
 const list=document.createElement('ul');
 for(const s of scenes){
   const li=document.createElement('li'),title=document.createElement('strong');title.textContent=s.title||s.id;
   li.append(title);
   const info=document.createElement('small');info.textContent=[s.author,s.license,s.changes].filter(x=>typeof x==='string'&&x).join(' · ');if(info.textContent)li.append(info);
   for(const [raw,label] of [[s.source,'↗ Source'],[s.licenseUrl,'↗ License']]){
    const url=external(raw);if(!url)continue;const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';a.style.marginInlineEnd='12px';li.append(a);
   }
   list.append(li);
 }
 dialog.append(list);document.body.append(dialog);creditsButton.addEventListener('click',()=>dialog.showModal());creditsClose.addEventListener('click',()=>dialog.close());labels();
}
(async()=>{
 try{
   const response=await fetch(new URL('animal-scenes.json?v=20261228-wildlife2',BASE),{cache:'no-store'});if(!response.ok)return;
   const manifest=await response.json();
   const unique=new Set();
   scenes=(Array.isArray(manifest.scenes)?manifest.scenes:[]).filter(s=>s&&typeof s.id==='string'&&safeURL(s.desktop)&&!unique.has(s.id)&&unique.add(s.id));
   if(!scenes.length)return;
   let previous='';try{previous=localStorage.getItem('cfa-last-wildlife-scene')}catch{}
   const start=limited()?0:(()=>{const x=Math.floor(Math.random()*scenes.length);return scenes.length>1&&scenes[x].id===previous?(x+1)%scenes.length:x})();
   for(let n=0;n<scenes.length;n++){
     const i=(start+n)%scenes.length,p=await prepare(scenes[i]);if(p&&asset(p.s)===p.url){reveal(p,i);break}
   }
   if(index<0)return;addCredits();setPref();
 }catch(_){/* Preserve the original woodland hero on manifest/asset failure. */}
})();
})();
