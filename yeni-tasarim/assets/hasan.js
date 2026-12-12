(() => {
  'use strict';
  let active = null;
  window.YiyingariHasan = {open};
  function open() {
    if(active)return;
    const trigger=document.activeElement;
    const dlg=document.createElement('dialog');dlg.className='hasan-game';dlg.setAttribute('aria-label','Balıkçı Hasan tam ekran oyunu');
    dlg.innerHTML=`<img class="hasan-scene" src="./assets/hasan-scene.webp" alt="Hasan’ın teknesi ve Kuşadası açıklarındaki su altı manzarası"><canvas class="hasan-canvas" tabindex="0" role="button" aria-label="Oltayı bırakmak için dokun veya boşluk tuşuna bas"></canvas><div class="hasan-hud"><div class="hasan-score" aria-label="Puan">🐟 <span>0</span></div><div class="hasan-timer" aria-label="Kalan süre">00:45</div><div class="hasan-tools"><button type="button" data-pause aria-label="Oyunu duraklat">Ⅱ</button><button type="button" data-exit aria-label="Oyundan çık">×</button></div></div><p class="hasan-notice" role="status" aria-live="polite">Ekrana dokun, oltanı bırak!</p><div class="hasan-overlay"><div class="hasan-panel"></div></div>`;
    document.body.append(dlg);dlg.showModal();active=dlg;
    const canvas=dlg.querySelector('canvas'),ctx=canvas.getContext('2d'),scoreEl=dlg.querySelector('.hasan-score span'),timerEl=dlg.querySelector('.hasan-timer'),notice=dlg.querySelector('.hasan-notice'),overlay=dlg.querySelector('.hasan-overlay'),panel=dlg.querySelector('.hasan-panel');
    let width=0,height=0,frame=0,last=0,elapsed=0,score=0,state='ready',hook={phase:'idle',y:.4,fish:null},fish=[],particles=[],best=0;
    try{best=Number(localStorage.getItem('yiyingari.hasanBest'))||0;}catch{}
    const resize=()=>{width=dlg.clientWidth;height=dlg.clientHeight;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
    const observer=new ResizeObserver(resize);observer.observe(dlg);resize();
    function spawn(initial=false){const dir=Math.random()<.5?1:-1;return{x:initial?.05+Math.random()*.9:(dir===1?-.15:1.15),y:.49+Math.random()*.37,size:.095+Math.random()*.065,dir,speed:.045+Math.random()*.065,tone:Math.floor(Math.random()*3),phase:Math.random()*6};}
    function start(){elapsed=0;score=0;scoreEl.textContent='0';fish=Array.from({length:10},()=>spawn(true));particles=[];hook={phase:'idle',y:.4,fish:null};state='playing';overlay.hidden=true;notice.textContent='Ekrana dokun, oltanı bırak!';canvas.focus();}
    function showPanel(title,text,label,action){overlay.hidden=false;panel.replaceChildren();const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=text;const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=action;const exit=document.createElement('button');exit.type='button';exit.className='hasan-secondary';exit.textContent='Oyunlardan çık';exit.onclick=()=>dlg.close();panel.append(h,p,button,exit);button.focus();}
    function pause(){if(state!=='playing')return;state='paused';showPanel('Kısa bir mola',`Puanın: ${score}. Hazır olduğunda devam et.`,'Devam et',()=>{state='playing';overlay.hidden=true;canvas.focus();});}
    function finish(){state='ended';if(score>best){best=score;try{localStorage.setItem('yiyingari.hasanBest',String(best));}catch{}}showPanel('Rastgele, Hasan!',`${score} balık yakaladın! Rekorun: ${best}.`,'Tekrar oyna',start);}
    function drop(){if(state!=='playing'||hook.phase!=='idle')return;hook.phase='down';notice.textContent='Olta iniyor…';}
    canvas.addEventListener('pointerdown',e=>{e.preventDefault();drop();});
    canvas.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();drop();}});
    dlg.querySelector('[data-pause]').onclick=pause;dlg.querySelector('[data-exit]').onclick=()=>dlg.close();
    dlg.addEventListener('cancel',e=>{if(state==='playing'){e.preventDefault();pause();}});
    const visibility=()=>{if(document.hidden)pause();};document.addEventListener('visibilitychange',visibility);
    dlg.addEventListener('close',()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',visibility);dlg.remove();active=null;trigger?.focus();},{once:true});
    function drawFish(f,x=f.x*width,y=f.y*height,angle=0){
      const size=f.size*width;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(f.dir,1);
      const colors=[['#e5f5ed','#5596a5','#17435e'],['#ffd28c','#c97943','#783f28'],['#d6effa','#588aaf','#223e68']][f.tone];
      const body=ctx.createLinearGradient(0,-size*.25,0,size*.25);body.addColorStop(0,colors[2]);body.addColorStop(.42,colors[1]);body.addColorStop(.72,colors[0]);body.addColorStop(1,colors[1]);
      ctx.fillStyle=colors[1];ctx.beginPath();ctx.moveTo(-size*.38,0);ctx.lineTo(-size*.72,-size*.25);ctx.quadraticCurveTo(-size*.58,0,-size*.72,size*.25);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(-size*.15,-size*.18);ctx.lineTo(size*.05,-size*.38);ctx.lineTo(size*.24,-size*.14);ctx.fill();
      ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,0,size*.5,size*.22,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=colors[0]+'99';ctx.lineWidth=1;ctx.stroke();
      ctx.strokeStyle=colors[2]+'80';ctx.beginPath();ctx.ellipse(size*.19,0,size*.07,size*.18,0,-1.4,1.4);ctx.stroke();
      ctx.fillStyle='#eef9ee';ctx.beginPath();ctx.arc(size*.32,-size*.04,size*.065,0,Math.PI*2);ctx.fill();ctx.fillStyle='#0b2236';ctx.beginPath();ctx.arc(size*.34,-size*.04,size*.035,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=colors[2]+'45';for(let i=-3;i<2;i++){ctx.beginPath();ctx.moveTo(i*size*.09,-size*.12);ctx.lineTo(i*size*.09-size*.04,size*.12);ctx.stroke();}
      ctx.restore();
    }
    function tick(now){
      const dt=Math.min((now-(last||now))/1000,.04);last=now;
      if(state==='playing'){
        elapsed+=dt;if(elapsed>=45){elapsed=45;finish();}
        timerEl.textContent='00:'+String(Math.ceil(45-elapsed)).padStart(2,'0');
        fish.forEach((f,i)=>{f.x+=f.dir*f.speed*dt;f.phase+=dt*2;if(f.x>1.2||f.x<-.2)fish[i]=spawn();});
        if(hook.phase==='down'){
          const previous=hook.y;hook.y+=dt*.42;
          const hit=fish.filter(f=>Math.abs(f.x-.63)<f.size*.48+.012&&f.y>=previous-.02&&f.y<=hook.y+.02).sort((a,b)=>a.y-b.y)[0];
          if(hit){hook.fish=hit;fish.splice(fish.indexOf(hit),1);hook.phase='up';notice.textContent='Balık oltada!';}
          else if(hook.y>=.91)hook.phase='up';
        } else if(hook.phase==='up'){
          hook.y-=dt*.6;
          if(hook.y<=.4){hook.y=.4;hook.phase='idle';if(hook.fish){score++;scoreEl.textContent=score;notice.textContent='+1 puan! Yeniden dokun.';particles.push({x:.63,y:.4,life:1});fish.push(spawn());hook.fish=null;}else notice.textContent='Balık kaçtı. Yeniden dene!';}
        }
        particles.forEach(p=>{p.life-=dt;p.y-=dt*.08;});particles=particles.filter(p=>p.life>0);
      }
      ctx.clearRect(0,0,width,height);
      fish.forEach(f=>drawFish(f,f.x*width,(f.y+Math.sin(f.phase)*.005)*height));
      const x=.63*width,y=hook.y*height;
      ctx.strokeStyle='#f5fdffdd';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(.635*width,.143*height);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle='#fff7dc';ctx.beginPath();ctx.ellipse(x,.39*height,6,10,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e64d28';ctx.beginPath();ctx.ellipse(x,.387*height,6,6,0,Math.PI,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#e1eaf2';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x,y+4);ctx.bezierCurveTo(x,y+17,x-15,y+17,x-12,y+3);ctx.lineTo(x-9,y+6);ctx.stroke();
      if(hook.fish)drawFish(hook.fish,x,y+8,-Math.PI/2);
      particles.forEach(p=>{ctx.globalAlpha=p.life;ctx.fillStyle='#fff3a6';ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.fillText('+1',p.x*width,p.y*height);ctx.globalAlpha=1;});
      frame=requestAnimationFrame(tick);
    }
    fish=Array.from({length:10},()=>spawn(true));
    showPanel('Balıkçı Hasan','45 saniyede kaç balık yakalayabilirsin? Ekrana dokun, oltanı bırak. Her yakaladığın balık 1 puan.','Haydi başlayalım!',start);
    frame=requestAnimationFrame(tick);
  }
})();
