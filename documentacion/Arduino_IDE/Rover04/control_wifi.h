#include "credenciales.h"
#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);
struct Order { char key; uint32_t time; int power; };
QueueHandle_t orders;
String token;
uint32_t sequence = 0;

void haltMotors() {
  for (auto pin : pins) ledcWrite(pin, 0);
}

void motorLoop(void*) {
  Order o;
  char active = 'x';
  uint32_t last = 0, stopped = 0;
  Order desired{'x',0,0};
  for (;;) {
    if (xQueueReceive(orders, &o, pdMS_TO_TICKS(5))) desired=o;
    if (millis()-desired.time >= 350) desired.key='x';
    if (active!='x' && desired.key!=active) {
      haltMotors();
      active='x';
      stopped=millis();
    }
    if(desired.key=='x' || millis()-stopped<120 ||
       (active==desired.key && last==desired.time)) continue;
    active=desired.key;
    last=desired.time;
    for(int i=0;i<4;i++){
      bool left=i<2;
      if ((active=='q' && left) || (active=='e' && !left)) continue;
      int direction=(active=='s'||(active=='l'&&left)||(active=='r'&&!left))?-1:1;
      ledcWrite(pins[2*i+(direction*polarity[i]<0)],desired.power*255/100);
    }
  }
}

const char page[] PROGMEM = R"HTML(<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rover 04 · sin sensor</title>
<style>
body{margin:auto;max-width:420px;background:#091722;color:#f2f7fa;font:17px system-ui;text-align:center;padding:5vh 12px}
h1{letter-spacing:3px;margin:12px}small{color:#67e5c6;letter-spacing:3px}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:4vh 0}
button{background:#1a3649;color:white;border:1px solid #396278;border-radius:22px;height:clamp(80px,15vh,130px);font:bold 14px system-ui;touch-action:none;user-select:none;-webkit-user-select:none}
b{display:block;font-size:34px}button:first-child,button:last-child{grid-column:2}
button:nth-child(2){grid-column:1}#stop{background:#b82d43}button:active{background:#65ebca;color:#082027}
body{padding:3vh 14px;overscroll-behavior:none;user-select:none}
main{margin:18px 0 10px}button{height:clamp(68px,12vh,105px)}
aside{display:flex;gap:10px}aside button{flex:1;background:#382e55;color:#e1ceff;height:72px}
aside b{display:inline;font-size:24px}button.held{background:#65ebca;color:#082027}
label{display:flex;justify-content:space-between;margin-top:22px}input{width:100%;accent-color:#67e5c6;height:32px}
p{color:#b9cbd6;line-height:1.5}.warning{color:#ff947f}
</style>
<small>ESP32 · 4×4</small><h1>ROVER 04</h1>
<p class="warning">Sin sensor de proximidad: el carrito no detecta obstáculos.</p>
<output id="info" role="status">Mando listo</output>
<main>
<button data-k="w"><b>↑</b>Avanzar</button>
<button data-k="q"><b>↶</b>Izquierda</button>
<button id="stop" data-k="x"><b>■</b>PARAR</button>
<button data-k="e"><b>↷</b>Derecha</button>
<button data-k="s"><b>↓</b>Retroceder</button>
</main>
<aside><button data-k="l"><b>↺</b> Trompo izq.</button><button data-k="r"><b>↻</b> Trompo der.</button></aside>
<label for="power">Potencia <strong>60 %</strong></label>
<input id="power" type="range" min="40" max="100" step="5" value="60">
<p>Mantén pulsado para conducir.<br>Suelta para detener.</p>
<script>
let n=0, finger=null,timer,held;
const power=document.querySelector('input');
power.oninput=()=>document.querySelector('strong').textContent=power.value+' %';
const info=document.querySelector('output');
async function send(k){
 const id=++n;
 try{
  const r=await fetch('/orden',{method:'POST',headers:{'X-Rover':'@TOKEN@'},
    body:new URLSearchParams({k,n:id,p:power.value}),signal:AbortSignal.timeout(270)});
  if(!r.ok)throw Error();
  if(id!==n)return;
  if(k==='x')info.textContent='Parada enviada';
  else timer=setTimeout(()=>{if(id===n && finger!==null)send(k)},75);
 }catch{
   if(id!==n)return;
   if(k!=='x')stop();
   info.textContent='Sin confirmación. Revisa el Wi-Fi y recarga.';
 }
}
function stop(){clearTimeout(timer);finger=null;held?.classList.remove('held');send('x')}
for(const b of document.querySelectorAll('[data-k]')){
 b.oncontextmenu=e=>e.preventDefault();
 b.onpointerdown=e=>{
   e.preventDefault();
   if(b.dataset.k==='x'||finger!==null)return stop();
   finger=e.pointerId;b.setPointerCapture(finger);held=b;b.classList.add('held');
   info.textContent=b.textContent;send(b.dataset.k);
 };
 b.onpointermove=e=>{
   if(e.pointerId===finger && !b.contains(document.elementFromPoint(e.clientX,e.clientY)))stop();
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId===finger)stop()};
}
window.onblur=stop;window.onpagehide=stop;
document.onvisibilitychange=()=>{if(document.hidden)stop()};
</script></html>)HTML";

void setup() {
  for (auto pin:pins) pinMode(pin,OUTPUT);
  Serial.begin(115200);
  for(auto pin:pins) {
    if(!ledcAttach(pin,1500,8)) {
      Serial.println("Error PWM");
      while(true) delay(1000);
    }
    ledcWrite(pin,0);
  }
  orders=xQueueCreate(1,sizeof(Order));
  if (!orders || xTaskCreate(motorLoop,"motors",3072,nullptr,3,nullptr)!=pdPASS)
    while(true) delay(1000);
  WiFi.mode(WIFI_AP);
  if(!WiFi.softAP("Rover-04",ROVER_CLAVE,6,0,2))
    while(true) delay(1000);
  const char* headers[]={"X-Rover"};
  server.collectHeaders(headers,1);
  server.on("/distancia",HTTP_GET,[]{
    server.send(200,"text/plain","sensor no instalado");
  });
  server.on("/",HTTP_GET,[]{
    Order stop{'x',millis(),0};
    xQueueOverwrite(orders,&stop);
    token=String(esp_random(),HEX)+String(esp_random(),HEX);
    sequence=0;
    String html(page);
    html.replace("@TOKEN@",token);
    server.sendHeader("Cache-Control","no-store");
    server.send(200,"text/html; charset=utf-8",html);
  });
  server.on("/orden",HTTP_POST,[]{
    String key=server.arg("k");
    long id=server.arg("n").toInt();
    if(!token.length() || server.header("X-Rover")!=token || id<=0 ||
       (uint32_t)id<=sequence || key.length()!=1 || !strchr("wsqexlr",key[0])){
      server.send(403,"text/plain","Recarga el mando");
      return;
    }
    sequence=id;
    int power=server.arg("p").toInt();
    Order o{key[0],millis(),constrain(power,40,100)};
    xQueueOverwrite(orders,&o);
    server.send(200,"text/plain","OK");
  });
  server.begin();
  Serial.println(WiFi.softAPIP());
}

void loop(){server.handleClient();delay(1);}
