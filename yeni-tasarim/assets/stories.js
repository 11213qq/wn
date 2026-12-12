(() => {
  const strip = document.querySelector('#social-stories');
  if (!strip) return;
  const dialog = document.querySelector('#social-dialog');
  const content = dialog.querySelector('.social-content');
  let stream = null;
  const apiOrigin=(document.querySelector('meta[name="yiyingari-api-origin"]')?.content||'').replace(/\/$/,'');
  const API=(/^(localhost|127\.0\.0\.1)$/i.test(location.hostname)||location.hostname.endsWith('.onrender.com')||!apiOrigin)?'':apiOrigin;
  let selected = null;
  const menuToggle=document.querySelector('.home-menu-toggle');
  const popover=document.querySelector('#home-popover');
  menuToggle?.addEventListener('click',()=>{const expanded=menuToggle.getAttribute('aria-expanded')==='true';menuToggle.setAttribute('aria-expanded',String(!expanded));popover.hidden=expanded;});
  document.querySelector('[data-add-story]')?.addEventListener('click',()=>{popover.hidden=true;menuToggle.setAttribute('aria-expanded','false');upload();});
  popover?.addEventListener('click',e=>{if(e.target.closest('a,[data-yy]')){popover.hidden=true;menuToggle.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&popover&&!popover.hidden){popover.hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.focus();}});
  const samples = [
    {id:'sample-ece',name:'ece.denizde',avatar:'./assets/avatar-ece.jpg',image:'./assets/sahil.webp',caption:'Bugünün en güzel manzarası. Kuşadası!',sample:true},
    {id:'sample-mert',name:'mert.ege',avatar:'./assets/avatar-mert.jpg',image:'./assets/urun-2.webp',caption:'Sahilde balık ekmek molası.',sample:true},
    {id:'sample-selin',name:'selin.geziyor',avatar:'./assets/avatar-selin.jpg',image:'./assets/dukkanda-aksam.webp',caption:'Akşamın en lezzetli durağı.',sample:true},
    {id:'sample-can',name:'can.sahilde',avatar:'./assets/avatar-can.jpg',image:'./assets/urun-5.webp',caption:'Bol limon, bol keyif.',sample:true},
    {id:'sample-deniz',name:'deniz.rotasi',image:'./assets/hero-balik.jpg',caption:'Deniz kokusu ve sıcacık balık ekmek.',sample:true}
  ];
  let stories = samples;
  function stopCamera() { stream?.getTracks().forEach(t=>t.stop()); stream=null; }
  dialog.addEventListener('close',()=>{stopCamera();content.replaceChildren();});
  dialog.querySelector('.social-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  function open(title) {
    stopCamera(); content.replaceChildren();
    dialog.querySelector('h2').textContent=title;
    if(!dialog.open) dialog.showModal();
  }
  function render() {
    strip.replaceChildren();
    const add=document.createElement('button'); add.type='button';add.className='social-story social-add';
    add.setAttribute('aria-label','Hikâye Ekle');
    add.innerHTML='<span class="story-ring"><span class="story-add-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg></span><span class="story-plus" aria-hidden="true">+</span></span><span>Hikâye Ekle</span>';
    add.onclick=upload;strip.append(add);
    const seen=readSeen();
    stories.forEach((story,index)=>{
      const button=document.createElement('button');button.type='button';button.className='social-story'+(seen.includes(story.id)?' is-seen':'');
      button.setAttribute('aria-label',story.name+' hikâyesini aç');
      const ring=document.createElement('span');ring.className='story-ring';
      const img=document.createElement('img');img.src=story.avatar||story.image;img.alt='';ring.append(img);
      const name=document.createElement('span');name.textContent=story.name;
      button.append(ring,name);button.onclick=()=>view(index);strip.append(button);
    });
  }
  async function refresh() {
    try {
      const response=await fetch(API+'/api/stories',{cache:'no-store'});
      if(!response.ok)throw Error();
      const data=await response.json();
      stories=[...data.stories.map(s=>({...s,image:API+'/api/stories/'+encodeURIComponent(s.id)})),...samples];
    } catch { stories=samples; }
    render();
  }
  function readSeen(){try{return JSON.parse(localStorage.getItem('yiyingari.seenStories'))||[];}catch{return [];}}
  function markSeen(id){const seen=readSeen();if(seen.includes(id))return;seen.push(id);try{localStorage.setItem('yiyingari.seenStories',JSON.stringify(seen.slice(-50)));}catch{}strip.querySelectorAll('.social-story:not(.social-add)')[stories.findIndex(s=>s.id===id)]?.classList.add('is-seen');}
  function view(index) {
    const story=stories[index];open(story.name);markSeen(story.id);
    const meta=document.createElement('p');meta.className='story-meta';meta.textContent=story.sample?'Örnek hikâye · Tanıtım içeriği':'Yeni hikâye · 24 saat görünür';
    const img=document.createElement('img');img.className='story-full';img.src=story.image;img.alt=story.caption||story.name+' tarafından paylaşılan fotoğraf';
    const caption=document.createElement('p');caption.textContent=story.caption||'Kuşadası’ndan bir an.';
    const controls=document.createElement('div');controls.className='story-navigation';
    const prev=document.createElement('button');prev.type='button';prev.textContent='← Önceki';prev.disabled=index===0;prev.onclick=()=>view(index-1);
    const next=document.createElement('button');next.type='button';next.textContent='Sonraki →';next.disabled=index===stories.length-1;next.onclick=()=>view(index+1);
    controls.append(prev,next);content.append(meta,img,caption,controls);
  }
  function upload() {
    open('Hikâye Ekle');selected=null;
    content.innerHTML=`<p class="story-meta">Fotoğrafın ve kullanıcı adın bu sunucudaki ziyaretçilere 24 saat görünür. Örnek hikâyeler tanıtım amaçlıdır.</p>
    <form class="story-form">
      <label>Kullanıcı adın<input name="username" required maxlength="24" autocomplete="nickname" placeholder="Örn. ece.denizde"></label>
      <div class="photo-actions"><button type="button" data-camera>Kamerayı aç</button><label class="photo-picker">Fotoğraf yükle<input type="file" accept="image/jpeg,image/png,image/webp,image/heic" data-gallery></label></div>
      <input type="file" accept="image/*" capture="environment" data-capture hidden>
      <video autoplay playsinline muted hidden aria-label="Kamera görüntüsü"></video>
      <button type="button" data-snap hidden>Fotoğrafı çek</button>
      <img class="story-preview" alt="Yüklenecek fotoğrafın önizlemesi" hidden>
      <label class="story-consent"><input name="consent" type="checkbox" required> Fotoğrafımı ve kullanıcı adımı 24 saat paylaşmayı kabul ediyorum.</label>
      <button class="story-submit" type="submit" disabled>Hikâyeyi paylaş</button>
      <p class="story-feedback" role="status" aria-live="polite"></p>
    </form>`;
    const form=content.querySelector('form'),feedback=form.querySelector('[role=status]'),preview=form.querySelector('.story-preview'),submit=form.querySelector('[type=submit]'),video=form.querySelector('video'),snap=form.querySelector('[data-snap]');
    const setPhoto=data=>{selected=data;preview.src=data;preview.hidden=false;submit.disabled=false;feedback.textContent='Fotoğraf hazır. Kullanıcı adını yazıp paylaşabilirsin.';stopCamera();video.hidden=true;snap.hidden=true;};
    async function read(file) {
      if(!file)return;
      if(file.size>15000000){feedback.textContent='Lütfen 15 MB’dan küçük bir fotoğraf seç.';return;}
      try {
        const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');
        const ratio=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
        canvas.width=Math.round(bitmap.width*ratio);canvas.height=Math.round(bitmap.height*ratio);
        canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();setPhoto(canvas.toDataURL('image/jpeg',.85));
      } catch {feedback.textContent='Fotoğraf açılamadı. JPEG, PNG veya WebP seçmeyi deneyin.';}
    }
    form.querySelector('[data-gallery]').onchange=e=>read(e.target.files[0]);
    form.querySelector('[data-capture]').onchange=e=>read(e.target.files[0]);
    form.querySelector('[data-camera]').onclick=async()=>{
      if(/Android|iPhone|iPad/i.test(navigator.userAgent)){form.querySelector('[data-capture]').click();return;}
      try {
        stopCamera();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});
        if(!dialog.open){stopCamera();return;}
        video.srcObject=stream;video.hidden=false;snap.hidden=false;feedback.textContent='Hazır olduğunda fotoğrafı çek.';
      } catch {feedback.textContent='Kamera açılamadı. Kamera iznini kontrol et veya fotoğraf yükle.';}
    };
    snap.onclick=()=>{
      if(!video.videoWidth){feedback.textContent='Kamera hazırlanıyor, tekrar dene.';return;}
      const canvas=document.createElement('canvas');const ratio=Math.min(1,1200/Math.max(video.videoWidth,video.videoHeight));
      canvas.width=Math.round(video.videoWidth*ratio);canvas.height=Math.round(video.videoHeight*ratio);
      canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);setPhoto(canvas.toDataURL('image/jpeg',.85));
    };
    form.onsubmit=async e=>{
      e.preventDefault();if(!selected||!form.reportValidity())return;
      const name=form.elements.username.value.trim();if(!name){feedback.textContent='Kullanıcı adını yaz.';return;}
      submit.disabled=true;feedback.textContent='Hikâyen yükleniyor…';
      try {
        const response=await fetch(API+'/api/stories',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,image:selected,public:form.elements.consent.checked})});
        let data={};try{data=await response.json();}catch{throw Error('Sunucu şu an uyanıyor. Birkaç saniye sonra tekrar dene.');}if(!response.ok)throw Error(data.error||'Yükleme tamamlanamadı.');
        await refresh();dialog.close();document.querySelector('#yy-toast').textContent=data.pending?'Hikâyen alındı! Onaylanınca 24 saat yayında olacak.':'Hikâyen paylaşıldı!';
        const toast=document.querySelector('#yy-toast');toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3000);
      } catch(error){feedback.textContent=error instanceof TypeError?'Sunucuya bağlanılamadı. İnternet bağlantını kontrol edip tekrar dene.':error.message;submit.disabled=false;}
    };
  }
  refresh();
})();
