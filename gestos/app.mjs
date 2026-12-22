import {FilesetResolver,HandLandmarker} from './vision.mjs';
const $=s=>document.querySelector(s), video=$('canvas'),msg=$('output'),arm=$('#arm');
let model,active=false,epoch=0,last=0,prev='',since=0,next=0,busy=false,command='x',seq=0;
let waiting=false,deadline=0,candidate=null,lost=0,notice=0;
let likeStart=null,likeLast=0,likeHeld=false;
const names={x:'Detenido',w:'Avanzar',s:'Retroceder',q:'Izquierda',e:'Derecha'};
let mode='video',num=0,frames=0,fps=0,stamp=0;
async function check(){
 if(!active&&!busy){
  const ok=await fetch('/estado').then(r=>r.ok).catch(()=>false);
  $('#link').textContent=ok?'Enlace Wi-Fi disponible':'Sin enlace · conecta la PC a Rover-04';
 }
 setTimeout(check,3000);
}
check();
async function post(key){
 const r=await fetch('/'+key,{method:'POST',headers:{'X-Sequence':String(++seq),'X-End':active?'0':'1'},signal:AbortSignal.timeout(300)});
 if(!r.ok)throw Error();
}
function stop(message='Simulación · detenido'){
 if(likeStart!==null)likeHeld=true;
 likeStart=null;
 const was=active||busy;
 epoch++;active=busy=waiting=false;arm.disabled=!ip.disabled;prev='';command='x';
 candidate=null;lost=0;notice=performance.now()+1800;
 $('#move').textContent=names.x;msg.textContent=message;
 if(was)post('x').catch(()=>{});
}
async function activate(){
 if(active||waiting||busy||!ip.disabled)return;
 likeStart=null;
 $('#move').textContent=names.x;
 waiting=true;deadline=performance.now()+12000;candidate=null;
 msg.textContent='Conectando con Rover-04…';
 const id=++epoch;busy=true;arm.disabled=true;
 try{
   await post('arm');
   if(id!==epoch)return;
   busy=false;msg.textContent='Abre la palma donde te resulte cómodo';$('#link').textContent='Rover-04 conectado';
 }catch{if(id===epoch)stop('Comprueba la conexión a Rover-04')}
}
arm.onclick=activate;
function drive(k,t){
 $('#move').textContent=names[k];
 if(!active)return;
 if(k==='x'&&command!=='x'){busy=false;epoch++}
 else if(busy||t<next&&command===k)return;
 const id=epoch;command=k;next=t+85;busy=true;
 post(k).then(()=>{if(id===epoch){busy=false;msg.textContent='ACTIVO · '+names[k]+' · orden aceptada'}}).catch(()=>{if(id===epoch)stop('Enlace perdido · vuelve a activar')});
}
function skeleton(p){
 const ctx=video.getContext('2d'),w=video.width,h=video.height;
 ctx.lineWidth=3;ctx.strokeStyle='#52ffd0';
 for(const chain of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]){
   ctx.beginPath();
   for(const j of chain)ctx.lineTo(p[j].x*w,p[j].y*h);
   ctx.stroke();
 }
 p.forEach(({x,y},j)=>{
   ctx.fillStyle=j&&j%4===0?'#ffbd54':'#fff';
   ctx.beginPath();ctx.arc(x*w,y*h,4,0,7);ctx.fill();
 });
 const d=(a,b)=>Math.hypot((p[a].x-p[b].x)*w,(p[a].y-p[b].y)*h);
 const open=[8,12,16,20].filter(j=>d(j,0)>1.08*d(j-2,0)&&d(j,j-3)>.8*(d(j,j-1)+d(j-1,j-2)+d(j-2,j-3)));
 const scale=Math.max(d(0,9),d(5,17));
 const rise=(p[2].y-p[4].y)*h;
 const like=open.length===0 && scale>35 && rise>.45*scale &&
   rise>Math.abs(p[2].x-p[4].x)*w && p[4].y<p[3].y && p[3].y<p[2].y &&
   d(4,2)>.9*(d(4,3)+d(3,2)) &&
   [5,8,9,12,13,16,17,20].every(j=>(p[j].y-p[4].y)*h>.15*scale);
 const thumb=d(4,17)>1.12*d(5,17) && d(4,5)>.45*scale && d(4,2)>.88*(d(4,3)+d(3,2));
 const valid=scale>35 && p.every(j=>j.x>0&&j.x<1&&j.y>0&&j.y<1);
 return {count:valid?open.length+Number(thumb):-1,like:valid&&like};
}
function frame(t){
 if(document.hidden||!document.hasFocus())return stop();
 const begin=performance.now(),h=model.detectForVideo(video,begin).landmarks;
 const palms=h.map(skeleton);
 frames++;
 if(t-stamp>=1000){fps=Math.round(frames*1000/(t-stamp));frames=0;stamp=t}
 $('#stats').textContent=(mode==='video'?'Video':'Fotos')+' · '+fps+' FPS · '+Math.round(performance.now()-begin)+' ms de análisis · '+h.length*21+' puntos';
 last=t;
 arm.disabled=waiting||active||busy;
 if(performance.now()-t>230)return stop('Video lento · robot desactivado');
 const count=palms.length===1?palms[0].count:-1;
 const like=palms.length===1&&palms[0].like;
 $('#count').textContent=like?'👍 Activación':count<0?'Muestra una mano completa':count+' / 5 dedos';
 if(!like||t-likeLast>250)likeStart=null;
 if(!like&&palms.length===1&&t-likeLast>350)likeHeld=false;
 if(like){
   likeLast=t;
   if(active){likeHeld=true;return stop('Detenido · suelta el gesto')}
   if(!waiting){
     if(likeHeld)return;
     likeStart??=t;
     msg.textContent='👍 Activar · '+Math.min(100,Math.floor((t-likeStart)/8))+' %';
     if(t-likeStart>=800){likeHeld=true;activate()}
     return;
   }
 }
 if(waiting){
   if(busy)return;
   if(count!==5){
     candidate=null;msg.textContent='Abre los cinco dedos y separa el pulgar';return;
   }
   candidate??=t;
   if(t-candidate>=300){
     waiting=false;active=true;prev='';next=0;
     msg.textContent='ACTIVO · levanta de 1 a 4 dedos';
   }
   return;
 }
 if(count<0){
   prev='';
   if(active){
     if(!lost){lost=t;drive('x',t)}
     msg.textContent='En pausa · muestra cinco dedos';
   }else if(t>notice)msg.textContent='Simulación · haz 👍 para activar';
   return;
 }
 if(count===0)return stop('Puño · desactivado');
 if(lost && count!==5)return;
 lost=0;
 const k=['x','w','s','q','e','x'][count];
 if(prev!==k){prev=k;since=t}
 if(!active&&t>notice)msg.textContent='Simulación · haz 👍 para activar';
 drive(t-since>=300?k:'x',t);
}
const ip=$('#ip');
ip.value=localStorage.camera||'';
let run=0;
async function capture(id){
 if(id!==run)return;
 if(document.hidden)return setTimeout(()=>capture(id),200);
 const t=performance.now();
 try{
   const r=await fetch('/'+mode,{method:'POST',headers:{'X-Camera':ip.value.trim(),'X-Frame':String(num)},signal:AbortSignal.timeout(900)});
   if(!r.ok)throw Error();
   num=Number(r.headers.get('X-Frame'));
   const image=await createImageBitmap(await r.blob());
   if(id!==run){image.close();return}
   const height=Math.round(640*image.height/image.width);
   if(video.height!==height)video.height=height;
   video.getContext('2d').drawImage(image,0,0,640,video.height);
   image.close();
   if(performance.now()-t>230)stop('Imagen lenta · baja la resolución a 640 × 480');
   else frame(t);
   setTimeout(()=>capture(id),Math.max(0,40-(performance.now()-t)));
 }catch{
   if(id===run&&mode==='video'){stop('Video interrumpido · probando fotos');mode='foto';return capture(id)}
   if(id===run)disconnect('Sin imagen · comprueba la IP, la red y el servidor del Redmi');
 }
}
function disconnect(text){
 ++run;ip.disabled=false;stop(text);$('#cam').textContent='Conectar cámara';
}
$('#cam').onclick=async()=>{
 if(ip.disabled)return disconnect('Cámara desconectada');
 if(!ip.value.trim())return stop('Escribe la dirección HTTP de IP Webcam');
 $('#cam').disabled=true;
 msg.textContent='Preparando reconocimiento…';
 try{
   model??=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(location.origin),
    {baseOptions:{modelAssetPath:'/hand.task'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.7});
   localStorage.camera=ip.value;ip.disabled=true;$('#cam').textContent='Desconectar';
   mode='video';num=frames=fps=0;stamp=performance.now();capture(++run);
 }catch(e){disconnect('No se pudo iniciar · '+e.message)}
 finally{$('#cam').disabled=false}
};
setInterval(()=>{
 const now=performance.now();
 if(waiting&&now>deadline)stop('Tiempo agotado · pulsa Activar robot');
 if(lost&&now-lost>1200)stop('Mano perdida · desactivado');
 if((active||waiting)&&now-last>260)stop('Video interrumpido · desactivado');
},60);
$('#stop').onclick=()=>stop();
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();stop()}};
window.onblur=window.onpagehide=()=>stop();
document.onvisibilitychange=()=>{if(document.hidden)stop()};
