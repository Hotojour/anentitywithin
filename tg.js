const SERVER="https://anentitywithin.pages.dev",Eve={live:()=>null},roomEve=()=>[];
// ——— основа: элементы, память браузера, мелкие помощники ———
// релиз: всё, что браузер запомнил из пробных версий, стираем, и каждый начинает с начала
for(const k of ["localStorage","sessionStorage"])try{const s=window[k];Object.keys(s).filter(x=>x.startsWith("nq_")).forEach(x=>s.removeItem(x))}catch(e){}
const $=id=>document.getElementById(id),app=$("app"),root=document.documentElement;
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const k in props){if(/^(aria-|role$|data-)/.test(k))e.setAttribute(k,props[k]);else e[k]=props[k]}e.append(...kids.flat().filter(x=>x!=null&&x!==false));return e};
const btn=(cls,text,fn)=>el("button",{type:"button",className:cls,onclick:fn},text);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const code=n=>[...crypto.getRandomValues(new Uint32Array(n))].map(x=>"abcdefghijkmnpqrstuvwxyz23456789"[x%32]).join("");
const low=t=>t?t[0].toLowerCase()+t.slice(1):"";
const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const mem=(()=>{const m={};return{
  get(k,d){try{const v=localStorage.getItem("tg3_"+k);return v?JSON.parse(v):k in m?m[k]:d}catch(e){return k in m?m[k]:d}},
  set(k,v){m[k]=v;try{v===null?localStorage.removeItem("tg3_"+k):localStorage.setItem("tg3_"+k,JSON.stringify(v))}catch(e){}}}})();
const byId=id=>CHARS.find(c=>c.id===id);
const elOf=c=>ELS.find(e=>e[0]===c.el);
// новый экран в истории: кнопка «Назад» в телефоне возвращает на прошлый, а не закрывает бот
const nav=q=>{try{if(location.search===q)return setUrl(q);history.pushState(null,"",q)}catch(e){}};
const setUrl=q=>{try{history.replaceState(null,"",q||location.pathname)}catch(e){}};
const GLYPH={fire:"M12 2.500c.6 4.200 6 6.400 6 12a6 6 0 0 1-12 0c0-2.700 1.700-4.200 2.800-6.200 1 .8 1.600 1.800 1.800 3C12.600 8.600 12.500 5.500 12 2.500z",storm:"M13.500 2.500 5.500 13.500h5.500L9.500 21.500l9-12h-6z",light:"M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300 19 19M19 5l-1.700 1.700M6.700 17.300 5 19",water:"M12 2.500c3.600 5.400 6.200 8.400 6.200 12.300a6.200 6.200 0 0 1-12.400 0C5.800 10.900 8.400 7.900 12 2.500zM9 15a3 3 0 0 0 3 3",stone:"M2.500 19.500 9 6.500l4 7 2.800-4 5.700 10zM9 6.500l1.500 6",ice:"M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9.500 3.500 12 6l2.500-2.500M9.500 20.500 12 18l2.500 2.500",wind:"M2.500 9h11a3 3 0 1 0-3-3M2.500 13h16a3 3 0 1 1-3 3M2.500 17h7a2.300 2.300 0 1 1-2.300 2.300",void:"M12 6.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zM3.500 16.500c-3-2.600 2-8 8-10.500s11-1.500 9 2.500-12 10-17 8z",gravity:"M6 4v8a6 6 0 0 0 12 0V4M6 4h3.500v8a2.500 2.500 0 0 0 5 0V4H18M6 7.500h3.500M14.500 7.500H18"};
function tag(c){const e=elOf(c),w=el("span",{className:"tag",style:`--e:${e[2]}`});w.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPH[c.el]}"/></svg>`;w.append("Стихия: "+e[1]);return w}
const pic=c=>el("img",{className:"pic",src:`ents/thumb/${c.id}.jpg`,alt:"",loading:"lazy",decoding:"async",width:220,height:220});
const panel=(...k)=>el("section",{className:"panel in"},el("i",{className:"bar"}),...k);
let toastT=0;
function toast(t){let b=$("toast");if(!b){b=el("div",{id:"toast",role:"status"});document.body.append(b);void b.offsetWidth}b.textContent=t;b.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>b.classList.remove("on"),3600)}
async function share(o,done){
  if(navigator.share&&matchMedia("(pointer:coarse)").matches){try{await navigator.share(o);return}catch(e){if(e&&e.name==="AbortError")return}}
  copy(`${o.text}\n${o.url}`,done);
}
async function copy(text,done){
  try{await navigator.clipboard.writeText(text)}
  catch(e){const a=el("textarea",{value:text,style:"position:fixed;opacity:0"});document.body.append(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch(x){}a.remove();if(!ok){done.textContent=text;return}}
  done.textContent="Скопировано. Отправь в чат.";
}

// ——— высота экрана ———
// На телефоне адресная строка то есть, то нет, и высота окна скачет. Берём её один раз и меняем только при повороте или если окно выросло.
const TOUCH=matchMedia("(pointer:coarse)").matches;
const Fit=(()=>{
  const fs=[],m={l:0,s:0,w:0};
  const read=u=>{const p=el("i",{style:`position:fixed;top:0;width:0;visibility:hidden;height:100vh;height:100${u}`});document.body.append(p);const h=p.offsetHeight;p.remove();return h};
  function take(){m.w=innerWidth;m.l=Math.max(read("lvh"),innerHeight);m.s=read("svh");if(TOUCH){root.style.setProperty("--lvh",m.l+"px");root.style.setProperty("--svh",m.s+"px")}}
  const all=()=>{take();fs.forEach(f=>f())};
  // во время поворота браузер может назвать старую высоту: переспрашиваем, когда экран успокоился. Клавиатуру не считаем
  let t=0;const check=()=>{clearTimeout(t);t=setTimeout(()=>{if(/INPUT|TEXTAREA/.test(document.activeElement?.tagName||""))return;if(innerWidth!==m.w||Math.abs(read("svh")-m.s)>1)all()},350)};
  take();addEventListener("resize",()=>{if(TOUCH){check();if(innerWidth===m.w&&innerHeight<=m.l)return}all()});
  if(TOUCH){addEventListener("pageshow",check);addEventListener("orientationchange",check);setTimeout(check,900)}
  return{on:f=>fs.push(f),get h(){return TOUCH?m.l:innerHeight},get s(){return TOUCH?m.s:innerHeight}};
})();

// ——— картина на фоне: камера едет от улицы к космосу ———
const Scene=(()=>{
  const cam=$("cam"),bg=$("bg"),floor=$("floor"),tall=matchMedia("(max-aspect-ratio: 3/4)");
  let k=1,goal=1,run=0,last=0,imgs=null,turn=0,cur=null;
  // на телефоне улица стоит чуть выше, чтобы кнопки не закрывали того, кто в воротах. Под картиной продолжается мостовая
  let up=0;const way=()=>cam.offsetHeight-bg.offsetHeight+up;
  function lift(){
    const q=s=>document.querySelector(".hero "+s),n=q(".gname"),l=q(".lead"),g=$("gate");if(!n||!g)return;let u=0;
    document.querySelector(".hero").classList.toggle("lean",isOpen()&&tall.matches&&Fit.s<720);
    if(tall.matches&&n.offsetHeight){const y=e=>e.getBoundingClientRect(),W=cam.offsetHeight-bg.offsetHeight,low=g.offsetTop+g.offsetHeight*.37-W,room=cam.offsetHeight*.68-W-(l&&l.offsetHeight?y(l).bottom:y(q("h1")).bottom)-scrollY;u=Math.max(0,Math.min(low-y(n).top-scrollY-6,room+40))}
    if(Math.abs(u-up)<1)return;up=Math.round(u);root.style.setProperty("--lift",up+"px");cam.classList.add("now");put();
  }
  // телефон: где браузер умеет, камеру за пальцем ведёт сам движок (правило ride в стилях), без скрипта и запаздывания
  const native=!RM&&TOUCH&&!!window.CSS&&CSS.supports("animation-timeline","scroll()");if(native)root.classList.add("ride");
  let moved=-1e4;const calm=()=>performance.now()-moved>700;addEventListener("scroll",()=>{moved=performance.now()},{passive:true});
  const put=()=>{cam.style.transform=`translate3d(0,${(-way()*k).toFixed(2)}px,0)`};
  const stop=()=>{cancelAnimationFrame(run);run=0};
  const to=v=>{stop();k=goal=v;cam.classList.remove("now");put()}; // 0 космос, 1 улица
  // за прокруткой камера идёт плавно, с небольшим запаздыванием, и не прыгает на каждый щелчок колеса
  const step=t=>{const d=Math.min(50,t-last);last=t;k+=(goal-k)*(1-Math.exp(-d/150));if(Math.abs(goal-k)*way()<.15){k=goal;run=0}else run=requestAnimationFrame(step);put()};
  const follow=(v,dark)=>{if(native)return;goal=v;floor.style.opacity=dark;cam.classList.add("now");if(RM){k=v;put()}else if(!run){last=performance.now();run=requestAnimationFrame(step)}};
  Fit.on(()=>{cam.classList.add("now");put();lift()});
  // отдельные вспышки вместо постоянной анимации: между ними страница ничего не перерисовывает
  const at=(cls,x,y,k)=>{const n=el("i",{className:cls,style:`left:${x}%;top:${y}%;${k?`--k:${k}`:""}`});cam.append(n);return n};
  const signs=()=>tall.matches?[[16.9,69.4,"#56e4ff"],[84.1,73.3,"#d7ff3e"],[50,71.2,"#ffc46b"]]:[[21.9,61.3,"#56e4ff"],[11.7,50.6,"#ff4c9a"],[78.8,65.4,"#d7ff3e"],[89.2,58,"#56e4ff"],[50,65.7,"#ffc46b"]];
  async function flick(){
    if(!document.hidden&&calm()){const s=signs(),[x,y,c]=s[Math.random()*s.length|0],n=at("neon",x,y,c);for(const t of [60,90,40,160,50,240]){n.classList.toggle("on");await wait(t)}n.remove()}
    setTimeout(flick,2600+Math.random()*4200);
  }
  function drone(){
    if(!document.hidden&&calm()){const r=Math.random()<.5,n=at("drone fly",r?-2:102,42+Math.random()*16);n.style.setProperty("--dx",(r?1:-1)*104+"vw");n.style.setProperty("--dy",-40-Math.random()*90+"px");setTimeout(()=>n.remove(),9200)}
    setTimeout(drone,16e3+Math.random()*14e3);
  }
  if(!RM){setTimeout(flick,2500);setTimeout(drone,6000)}
  // сущность в воротах: снимки сменяют друг друга
  function gate(){
    if(!imgs){const g=el("div",{id:"gate",onclick:()=>isOpen()?cur&&open3D(cur,CHARS):knock()});imgs=[el("img",{alt:""}),el("img",{alt:""})];g.append(...imgs);cam.append(g)}
    clearInterval(turn);
    // до первого теста в воротах яйцо: кто внутри, пока секрет
    const g=imgs[0].parentNode;let egg=g.querySelector(".gegg");g.classList.toggle("shut",!isOpen());
    if(!isOpen()){
      cur=null;if(!egg){egg=el("div",{className:"gegg"},eggSvg());g.append(egg)}
      const n=document.querySelector(".gname");if(n)n.textContent="Внутри кто-то есть. Постучи";
      turn=setInterval(()=>{if(!document.hidden&&scrollY<innerHeight*.6&&calm())rock(.5)},4600);return;
    }
    if(egg)egg.remove();
    let i=Math.random()*CHARS.length|0;
    let busy=0;const next=async()=>{
      if(busy||document.hidden||scrollY>innerHeight*.6||!calm())return;
      i=(i+11)%CHARS.length;const c=CHARS[i],[a,b]=imgs;b.src=`ents/big/${c.id}.webp`;
      busy=1;try{await b.decode()}catch(e){return}finally{busy=0}
      a.classList.remove("on");b.classList.add("on");imgs.reverse();cur=c;const n=document.querySelector(".gname");if(n)n.textContent=`${c.n}, ${low(elOf(c)[1])}. Рассмотреть в 3D`;
    };
    next();let tries=0;const first=setInterval(()=>{if(cur||++tries>20)clearInterval(first);else next()},400);turn=setInterval(next,5200);
  }
  const rock=p=>{const e=document.querySelector(".gegg");if(!RM&&e&&e.animate)e.animate([{transform:"none"},{transform:`rotate(${-9*p}deg)`},{transform:`rotate(${8*p}deg)`},{transform:`rotate(${-4*p}deg)`},{transform:"none"}],{duration:620,easing:"ease-out"})};
  let taps=0;const knock=()=>{rock(1.4);Snd.knock();const T=["Тук-тук. Внутри притихли.","Оттуда постучали в ответ.","Кажется, там хихикают.","Оно ждёт твоих ответов, а не стука.","Скорлупа крепкая. Её открывает только тест."];toast(T[taps++%T.length])};
  // лёгкая глубина от мыши: считаем только пока курсор движется
  if(!RM&&matchMedia("(hover:hover)").matches){let x=0,g=0,r=0;const step=()=>{x+=(g-x)*.08;cam.style.setProperty("--sx",x.toFixed(2)+"px");r=Math.abs(g-x)>.1?requestAnimationFrame(step):0};
    addEventListener("pointermove",e=>{g=(.5-e.clientX/innerWidth)*14;if(!r)r=requestAnimationFrame(step)},{passive:true})}
  // дождь: награда за все тайники
  let rain=null;
  function setRain(on){
    if(rain){rain.remove();rain=null}
    if(!on)return;
    const c=el("canvas",{width:240,height:240}),x=c.getContext("2d");x.strokeStyle="#cfe6ff";
    for(let i=0;i<26;i++){const X=Math.random()*240,Y=Math.random()*240,l=14+Math.random()*22;x.globalAlpha=.2+Math.random()*.5;for(const [a,b] of [[0,0],[240,0],[0,-240],[-240,0]]){x.beginPath();x.moveTo(X+a,Y+b);x.lineTo(X+a-l*.1,Y+b+l);x.stroke()}}
    rain=el("div",{className:"rain",style:`background-image:url(${c.toDataURL()})`});$("bg").append(rain);
  }
  put();
  return{to,follow,gate,lift,knock,stopGate:()=>clearInterval(turn),shown:()=>cur,setRain,cam,tall};
})();
// путь камеры: первую треть экрана она стоит, потом плавно трогается, внизу страницы приходит в космос
const lift=(n,h)=>{const a=Fit.h*.3,s=Math.max(0,Math.min(1,(n-a)/Math.max(1,h-a)));return h>0?s*s*(1.6-.6*s):0};
const setTop=(()=>{let y=0;addEventListener("scroll",()=>{const end=root.scrollHeight-innerHeight,n=Math.max(0,Math.min(end,scrollY)),t=$("top");if(Math.abs(n-y)>(TOUCH?14:6)){t.classList.toggle("up",n>y&&n>Fit.h*.45);y=n} // отскок у краёв страницы не считается
  if(document.body.dataset.view==="home"){const h=root.scrollHeight-Fit.h;Scene.follow(1-lift(n,h),Math.max(0,1-n/(Fit.h*.8)).toFixed(3))}},{passive:true});
  return()=>{y=scrollY;$("top").classList.remove("up")}})();

// ——— тайники на картине ———
const Secrets=(()=>{
  const ALL={galaxy:"Галактика. Свет от неё шёл сюда дольше, чем существует этот город.",moon:"Луна. Говорят, там до сих пор ловит вайфай.",planet:"Планета с кольцами. С последнего этажа до неё рукой подать.",plate:"На табличке иероглиф «душа». Ворота пропускают всех.",tree:"Сакура цветёт круглый год: садовник перепрошил ей календарь.",lamp:"Каменный фонарь. Горит, пока хоть кто-то идёт домой."};
  // где что нарисовано: [слева, сверху, ширина в процентах картины]. Крупное лежит ниже мелкого
  const POS={wide:[["planet",49.8,37.1,31],["galaxy",20.3,14.9,15],["moon",81,17.7,8],["tree",69.6,69.5,9],["tree",30.4,69.5,9],["lamp",68.2,76.1,4],["lamp",31.8,76.1,4],["plate",50,65.7,3.4],["cat",59.4,60.7,3.6]],tall:[["planet",50.4,35.6,62],["galaxy",29.7,12,27],["moon",75.6,14.7,16],["tree",79,73.9,19],["tree",21,73.9,19],["lamp",77.4,79.7,11],["lamp",22.6,79.7,11],["plate",50,71.2,10],["cat",64.1,67.6,10]]};
  const got=new Set(mem.get("aew_sec",[]).filter(k=>ALL[k])),nodes=[];
  const paint=()=>document.querySelectorAll(".seccount").forEach(n=>n.textContent=`Тайники: ${got.size} из 6`);
  function hit(k,b,e){
    b.classList.remove("ping");void b.offsetWidth;b.classList.add("ping");
    if(k==="cat")return toast(mem.get("aew_bamba",0)?"Мяу. Тот, в синей шапке, мой брат. Бамбу не вернёт.":"Мяу. Кот не тайник, он сторожит ворота.");
    const first=!got.has(k);got.add(k);mem.set("aew_sec",[...got]);paint();
    if(k==="moon"&&Moon.tap(b,e)&&!first)return;
    toast(first&&got.size===6?"Все шесть тайников твои. Внизу главной теперь можно включить дождь.":ALL[k]);
  }
  function place(){nodes.splice(0).forEach(n=>n.remove());for(const [k,x,y,w] of POS[Scene.tall.matches?"tall":"wide"]){const b=el("button",{type:"button",className:"spot",tabIndex:-1,style:`left:${x}%;top:${y}%;width:${w}%`,onclick:e=>hit(k,b,e)});b.dataset.k=k;Scene.cam.append(b);nodes.push(b)}}
  place();Scene.tall.addEventListener("change",place);
  if(got.size===6&&mem.get("aew_rain",0))Scene.setRain(true);
  return{all:()=>got.size===6,paint};
})();

// ——— 3D: код моделей грузится только когда он понадобился ———
let e3=null,underStage=null;
const load3D=()=>e3||(e3=new Promise((ok,no)=>{const s=el("script",{src:"e3.js?v="+VER,onload:()=>{E3.tintAll(CHARS,ELS);ok(E3)},onerror:()=>{e3=null;no()}});document.head.append(s)}));
const beads=z=>z.map(v=>Math.round(Math.max(0,Math.min(5,2.5+v*.9))*10)/10); // черты человека в шкале 0–5
function stage(c,traits,delay=700){
  const s=el("div",{className:"stage",style:`--k:${c.col}`},el("img",{src:`ents/big/${c.id}.webp`,alt:`Сущность ${c.n}`}));
  const run=()=>load3D().then(E=>{if(s.isConnected&&!document.querySelector(".v3"))E.mount(s,{id:c.id,traits,label:`${c.n}: объёмная модель, её можно вращать`,ontap:e=>sparks(s,e)})}).catch(()=>{});
  underStage=()=>s.isConnected&&run();
  setTimeout(()=>s.isConnected&&run(),delay);
  return s;
}
const kin=c=>CHARS.filter(o=>o!==c).map(o=>[o.z.reduce((s,v,i)=>s+v*c.z[i],0)/Math.hypot(...o.z),o]).sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1]);
const beast=c=>el("details",{},el("summary",{},"Кто прячется в ауре?"),el("div",{},`Присмотрись к контуру: это ${c.b}.`));
function open3D(c,list){
  if(document.querySelector(".v3"))return;
  list=list&&list.length>1?list:[c];
  const prev=document.activeElement,locked=document.body.classList.contains("lock");
  const im=el("img",{alt:""}),st=el("div",{className:"stage"},im),info=el("div",{className:"info"}),num=el("span",{"aria-live":"polite"}),tip=el("p",{className:"tip"},"Крути, приближай и нажимай");
  const x=el("button",{type:"button",className:"x","aria-label":"Закрыть",onclick:()=>close()});
  const side=(l,d)=>el("button",{type:"button","aria-label":l,onclick:()=>step(d)});
  const w=el("div",{className:"v3",role:"dialog","aria-modal":"true","aria-label":"Сущность в 3D"},el("div",{style:"position:relative;min-height:0"},st,tip,list.length>1?el("div",{className:"nav"},side("Предыдущая",-1),num,side("Следующая",1)):null),info,x);
  let v=null,n=0;
  function build(){
    w.style.setProperty("--k",c.col);w.style.setProperty("--c",c.col);im.src=`ents/big/${c.id}.webp`;num.textContent=`${list.indexOf(c)+1} из ${list.length}`;
    const top=strong(c.s).slice(0,5),far=[...Array(N).keys()].map(i=>[Math.abs(c.s[i]-MEAN[i])/DEV[i],i]).sort((a,b)=>b[0]-a[0])[0][1],more=CHARS.filter(o=>c.s[far]>0?o.s[far]<c.s[far]:o.s[far]>c.s[far]).length;
    info.replaceChildren(el("h2",{},c.n),tag(c),el("p",{style:"font-size:18px"},c.d),el("p",{},el("b",{},"Слабое место. "),c.a),el("p",{},el("b",{},"Чем питается. "),c.h[0].toUpperCase()+c.h.slice(1)+"."),
      el("p",{},el("b",{},"Главное отличие. "),`${TRAITS[far][c.s[far]>0?2:1].replace(/^./,x=>x.toUpperCase())}. ${CHARS.length-1-more?`Так ещё только у ${CHARS.length-1-more} из ${CHARS.length-1}`:"Больше так ни у кого"}.`),
      el("div",{className:"traits"},top.map(i=>axis(i,c.s[i]))),
      el("p",{className:"note"},isOpen()?`Ближе всех по характеру: ${kin(c).map(o=>o.n).join(" и ")}.`:"Остальные сущности откроются после твоего теста."),beast(c));
    info.scrollTop=0;if(v)v.set(c.id,c.ring,c.n);
    if(list.length>1&&e3)e3.then(E=>{const i=list.indexOf(c),k=list.length;E.ready(c.id).then(()=>{E.ready(list[(i+1)%k].id);E.ready(list[(i-1+k)%k].id)})}).catch(()=>{});
  }
  function step(d){c=list[(list.indexOf(c)+d+list.length)%list.length];build()}
  function keys(e){
    if(e.key==="Tab"){const b=[...w.querySelectorAll("button,summary")],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus();return}
    e.stopImmediatePropagation();
    if(e.key==="Escape")close();else if(v&&e.key.startsWith("Arrow")){e.preventDefault();e.key==="ArrowLeft"?v.turn(-.35):e.key==="ArrowRight"?v.turn(.35):v.turn(0,e.key==="ArrowUp"?.2:-.2)}
  }
  function close(){if(v)v.stop();w.remove();removeEventListener("keydown",keys,true);if(!locked)document.body.classList.remove("lock");if(prev&&prev.focus)prev.focus({preventScroll:true});if(underStage)underStage()}
  addEventListener("keydown",keys,true);build();document.body.append(w);document.body.classList.add("lock");x.focus({preventScroll:true});
  load3D().then(E=>{if(w.isConnected)v=E.mount(st,{id:c.id,traits:c.ring,label:c.n,zoomable:true,ontap:e=>sparks(st,e),onmove:()=>{if(++n>12)tip.classList.add("off")}});if(!v)tip.remove()}).catch(()=>tip.remove());
}

// ——— окна ———
function sheet(title,...kids){
  if(document.querySelector(".modal"))return null;
  const prev=document.activeElement,body=el("div",{},...kids),x=el("button",{type:"button",className:"x","aria-label":"Закрыть",onclick:()=>close()});
  const m=el("div",{className:"modal",role:"dialog","aria-modal":"true","aria-label":title},panel(el("h2",{},title),body,x));
  const keys=e=>{if(document.querySelector(".v3"))return;if(e.key==="Escape")close();if(e.key==="Tab"){const b=[...m.querySelectorAll("button,summary,input")],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}};
  const close=()=>{m.remove();document.body.classList.remove("lock");document.removeEventListener("keydown",keys);if(prev&&prev.focus)prev.focus({preventScroll:true})};
  m.addEventListener("click",e=>{if(e.target===m)close()});document.addEventListener("keydown",keys);
  document.body.append(m);document.body.classList.add("lock");x.focus({preventScroll:true});
  return{m,body,close};
}
const cell=(c,sub,list)=>{const b=el("button",{type:"button",className:"cell",style:`--k:${c.col}`,onclick:()=>open3D(c,list)},pic(c),el("span",{},c.n,sub?el("small",{},sub):null));return b};
const collection=()=>{const m=new Map();for(const r of Stats.mine()){const c=byId(r.id);if(!c)continue;const o=m.get(c)||{n:0,p:0};o.n++;o.p=Math.max(o.p,r.p);m.set(c,o)}return m};
// кнопка вверху: до теста зовёт пройти его, после ведёт к своей сущности
// сущности открываются после первого теста: иначе можно выбрать понравившуюся и подогнать ответы
const isOpen=()=>!!myLast()||Stats.mine().length>0;
const HUSH=["Имя скажу после теста.","Этот пока прячется.","Может, это ты. Может, твой друг.","Подглядывать нечестно. Но приятно.","Он тоже хочет знать, кто ты."];
let hushed=0;
function wall(){
  return el("div",{className:"wall"},CHARS.map((_,i)=>el("button",{type:"button","aria-label":"Скрытая сущность",style:`background-position:${i%7/6*100}% ${(i/7|0)/5*100}%`,onclick:e=>{const b=e.currentTarget;if(!RM)b.animate([{transform:"none"},{transform:"translateY(-9px) scale(1.12,.96)"},{transform:"translateY(0) scale(.94,1.05)"},{transform:"none"}],{duration:380,easing:"ease-out"});toast(HUSH[hushed++%HUSH.length])}})));
}
const myLast=()=>Team.last();
function paintMe(){
  const b=$("meBtn"),l=myLast(),c=l&&byId(l.id);
  b.replaceChildren(...(c?[el("img",{alt:"",src:`ents/thumb/${c.id}.jpg`,width:28,height:28}),"Моя сущность"]:["Пройти тест"]));
  const L=Team.list(),C=Team.calls(),k=C.length+L.reduce((s,x)=>s+(Team.fresh(x)>0),0),t=$("teamsBtn");t.replaceChildren("Компании",...(k?[el("i",{},String(k))]:[]));
}
function openMe(){
  if(myLast()){Run.leave();return mineView()}
  // по приглашению друга тест начинается с приглашением, незаконченный тест продолжается
  const b=[...app.querySelectorAll(".btn.main")].find(x=>/^(Пройти|Продолжить) тест/.test(x.textContent));if(b&&document.body.dataset.view!=="home")return b.click();
  const r=Run.read();if(r&&!r.done&&r.got.length){Run.resume(r);return quiz()}
  startQuiz();
}
function openHow(){
  sheet("Как работает тест",el("div",{className:"how"},
    el("p",{},`У характера здесь ${N} осей: темп, настроение, нервы, лёгкость и другие. У каждой два полюса, и оба нормальные. Каждый ответ сдвигает тебя по двум-трём осям.`),
    el("p",{},"Тест учитывает и то, мимо чего ты проходишь. Следующий вопрос он выбирает по твоим ответам: тот, который больше всего прояснит. Поэтому у друзей вопросы будут другие. Ответ, который спорит со всеми остальными, весит меньше: промахнуться может каждый."),
    el("p",{},"В конце, если похожих сущностей несколько, тест показывает их следы без имён. Ты сам выбираешь тот, в котором узнаёшь себя, и это считается как ещё один ответ."),
    el("p",{},"Если вопрос не про тебя, нажми «Не про меня». Он ничего не изменит, а вместо него придёт другой."),
    el("h3",{},"Что значит процент"),
    el("p",{},`Проявляется та из ${CHARS.length} сущностей, с которой совпадение выше всего. За каждое расхождение проценты снимаются, и в результате видно, за какие. С обычной сущностью совпадение около 50%, а 90% и выше значит, что вы очень похожи. Настроение и нервы весят больше остальных осей.`),
    el("h3",{},"Откуда редкость"),
    el("p",{},"Тест берёт черты, которые в тебе заметнее всего, и считает, у скольких из шести тысяч придуманных людей они сложились так же. Некоторые черты часто ходят вместе, другие почти никогда. Чем больше в характере разного, тем он реже. Это расчёт, а не перепись, и редкий не значит лучший."),
    el("h3",{},"Как сравниваются люди"),
    el("p",{},"Процент пары значит, сколько случайных пар из ста подходят друг другу хуже вас. 50% это обычные люди, 90% редкость, 10% тоже редкость. В дружбе больше всего весит то, насколько вы похожи душевно, и закрываете ли слабые места друг друга. Для пары, соседей и работы важно другое, поэтому проценты там свои. Случайные пары взяты из расчёта, а не из опроса."),
    el("h3",{},"Насколько этому верить"),
    el("p",{},"Это игра про характер, а не диагноз. Сущности и вопросы придуманы для этой игры, психологи их не проверяли."),
    el("h3",{},"Что видят другие"),
    el("p",{},"Имя, сущность, черты, вопросы, истории и игры видят только люди из этой компании, а имена и сущности ещё и те, кого в неё зовут. Свою историю можно убрать в любой момент, а все данные стереть в настройках."),
    el("p",{},"Ответы в тесте никуда не отправляются. В игре «Насколько ты меня знаешь?» твои десять ответов хранятся вместе с именем, их увидят те, у кого есть ссылка на эти вопросы. Когда друг описывает тебя, сохраняются только черты, без имён."),
    el("p",{},"В общую статистику идут сущность, процент и счётчики: сколько собрали компаний, задали вопросов, сыграли игр. Без имён и текстов."),
    el("h3",{},"Как друзья меняют сущность"),
    el("p",{},"Результат теста не переписывается. Поверх него бот считает общие дела: ответы на вопросы, угадывания, истории и вечера. Чем их больше, тем сильнее две самые непохожие черты сдвигаются к другу, а третья иногда уходит в другую сторону. Больше чем наполовину друзья тебя не изменят.")));
}

// ——— главная ———
let view={};
function show(name,...kids){
  if(e3)e3.then(E=>E.stop()).catch(()=>{});
  underStage=null;clearTimeout(pollT);document.body.dataset.view=name;app.replaceChildren(...kids.flat().filter(Boolean));paintMe();scrollTo(0,0);setTop();
  if(name!=="home")Scene.stopGate();
}
function home(){
  view={};setUrl();root.style.setProperty("--c","#8a7aff");
  const saved=Run.read(),going=saved&&!saved.done&&saved.got.length,L=Team.list(),C=Team.calls();
  const banner=going?btn("bann",["Тест не закончен"],()=>{Run.resume(saved);quiz()}):null;if(banner)banner.append(el("span",{},`Продолжить с вопроса ${done(saved.got)+1}`));
  const one=L.length+C.length===1?L[0]||C[0]:null,news=L.reduce((s,x)=>s+Team.fresh(x),0);
  const mine=L.length+C.length?btn("bann",one?L.length?"Твоя компания":"Тебя зовут в компанию":L.length?`Твои компании: ${L.length}`:`Тебя зовут в компании: ${C.length}`,()=>one?openGroup(one):companies()):null;
  if(mine)mine.append(el("span",{},one?Team.label(one)+". Открыть":[news?`Новых людей: ${news}.`:"",L.length&&C.length?`Ещё зовут: ${C.length}.`:"","Открыть"].filter(Boolean).join(" ")));
  const name=el("button",{type:"button",className:"link gname",onclick:()=>{if(!isOpen())return Scene.knock();const c=Scene.shown();if(c)open3D(c,CHARS)}});
  const grid=el("div",{className:"grid"}),filters=el("div",{className:"filters"});
  const fill=e=>{const list=e?CHARS.filter(c=>c.el===e):CHARS;grid.replaceChildren(...list.map(c=>cell(c,"",list)));[...filters.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.e===(e||"")))};
  if(isOpen()){filters.append(...[["","Все","#d7ff3e"],...ELS].map(e=>el("button",{type:"button","data-e":e[0],style:`--e:${e[2]}`,onclick:()=>fill(e[0])},e[1])));fill("")}
  const rain=()=>Secrets.all()?btn("link",mem.get("aew_rain",0)?"Выключить дождь":"Включить дождь",e=>{const on=!mem.get("aew_rain",0);mem.set("aew_rain",on?1:0);Scene.setRain(on);e.target.textContent=on?"Выключить дождь":"Включить дождь"}):null;
  show("home",
    el("section",{className:"hero"},
      el("div",{},el("h1",{},"Какая сущность живёт в тебе"),el("p",{className:"lead"},"Двадцать ситуаций из обычной жизни. Ответь честно и сравни себя с друзьями.")),
      el("div",{className:"cta"},name,banner||mine,btn("btn main","Пройти тест",startQuiz),btn("btn sky","Позвать друзей",callFriends),btn("howto","Что тут вообще можно делать?",()=>openGuide(0)))),
    el("div",{className:"home"},
      panel(el("h2",{},"Самое интересное начинается вдвоём"),el("p",{},"У каждого своя сущность. Вместе они показывают, кто вы друг другу."),
        el("ol",{className:"steps"},
          el("li",{},el("h3",{},"Узнай свою"),el("p",{},`${LEN} вопросов, около четырёх минут. Если вопрос не про тебя, его можно заменить.`)),
          el("li",{},el("h3",{},"Кинь ссылку в чат"),el("p",{},"Одна ссылка на всех, до десяти человек. Каждый проходит тест сам.")),
          el("li",{},el("h3",{},"Смотрите, что будет"),el("p",{},"Кто проспит, кто всех разбудит, кто знает тебя лучше мамы и как вы меняете друг друга.")))),
      panel(el("h2",{},"Насколько тебя знают друзья?"),el("p",{},"Ответь на десять вопросов о себе и отправь друзьям. Они угадают без всякого теста, а ты увидишь, кто слушал."),el("div",{className:"row"},btn("btn sky",Know.own()?"Посмотреть, кто угадал":"Проверить друзей",()=>openKnow(null)))),
      isOpen()?el("div",{id:"all"},panel(el("h2",{},`${CHARS.length} сущности, 9 стихий`),el("p",{},"Нажми на любую, чтобы рассмотреть её в 3D."),filters,grid))
        :panel(el("h2",{},`${CHARS.length} сущности. Одна из них твоя`),el("p",{},"Имена, характеры и 3D откроются после теста. Так никто не подгонит ответы под того, кто понравился."),wall(),el("div",{className:"row"},btn("btn main","Узнать свою",openMe))),
      el("div",{className:"foot"},btn("link","Гайд",()=>openGuide(0)),btn("link","Как работает тест",openHow),btn("link","Статистика",openStats),el("span",{className:"seccount",title:"На картине спрятаны шесть вещей, на которые можно нажать"}),rain(),el("span",{className:"ver"},"Версия 3.0"))));
  Secrets.paint();Scene.to(1,true);Scene.gate();Scene.lift();setTimeout(()=>Moon.look(),600);
  if(L.length+C.length)sweep(()=>{if(document.body.dataset.view==="home"&&!document.querySelector(".v3,.modal")&&mine&&mine.isConnected&&!one){const n=Team.list().reduce((s,x)=>s+Team.fresh(x),0);if(n)mine.lastChild.textContent=`Новых людей: ${n}. Открыть`}});
}
function seeAll(){Run.clear();home();const p=$("all");if(p)p.scrollIntoView({block:"start"})}
function callFriends(){const l=Team.last();if(l)return form(null);session.want=true;toast("Сначала твоя сущность, потом ссылка для друзей.");startQuiz(true)}

// ——— прохождение: переживает обновление страницы ———
// got: [[номер вопроса, ответ]], ответ -1 значит «не про меня»; cur: вопрос, который сейчас на экране
let session={got:[]};
const qById=findQ,full=g=>g.map(([id,a])=>({q:qById(id),a})),done=g=>g.filter(x=>x[1]>=0).length;
const Run=(()=>{
  const K="aew_run",ver="39."+POOL.length;
  const ss=(v)=>{try{if(v===undefined)return sessionStorage.getItem(K);v===null?sessionStorage.removeItem(K):sessionStorage.setItem(K,v)}catch(e){return null}};
  // у каждой вкладки своя копия: два теста по двум приглашениям не перепутают ответы. Общая нужна, чтобы продолжить в новой вкладке
  const tab=v=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem(K+"_d")||"null");v===null?sessionStorage.removeItem(K+"_d"):sessionStorage.setItem(K+"_d",JSON.stringify(v))}catch(e){return null}};
  const fit=d=>d&&d.v===ver&&Array.isArray(d.got)&&Date.now()-d.ts<=3*864e5&&d.got.every(x=>{const q=qById(x[0]);return q&&(x[1]===-1||q.opts[x[1]])})?d:null;
  return{
    save(end){session.rid=session.rid||Math.random().toString(36).slice(2);const d={...session,v:ver,done:!!end,ts:Date.now()};mem.set(K,d);tab(d);ss(location.search||"-")},
    read(){return fit(tab())||fit(mem.get(K,null))},
    resume(d){session={got:d.got,rid:d.rid,cur:qById(d.cur)?d.cur:null,logged:!!d.logged,want:!!d.want,asNew:!!d.asNew,invite:Team.okId(d.invite)?d.invite:null,versus:d.versus&&byId(d.versus.id)&&Array.isArray(d.versus.z)?d.versus:null}},
    here:()=>ss()===(location.search||"-"),leave:()=>ss(null),clear(){const t=tab(),g=mem.get(K,null);if(!t||!g||g.rid===t.rid)mem.set(K,null);tab(null);ss(null)}};
})();
function startQuiz(keep){session={got:[],...(keep===true||keep&&keep.keep?{want:session.want,invite:session.invite,asNew:session.asNew,versus:session.versus}:{})};quiz()}
function nextQ(){
  if(session.cur)return qById(session.cur);
  const q=pickNext(full(session.got));session.cur=q?q.id:null;return q;
}
const LAYERS=["Улица","Крыша","Высота","Орбита","Тишина"],STEP=LEN/5;
let busy=false,was=null,echo="",askedAt=0;
function quiz(){
  const q=nextQ();if(!q){Run.save(true);return session.logged?result():hatch(result)}
  Run.save(false);busy=false;
  const n=done(session.got),extra=n>=LEN,lay=Math.min(4,Math.floor(n/STEP));
  let hud=document.querySelector(".hud"),box;
  if(document.body.dataset.view!=="quiz"||!hud){
    root.style.setProperty("--c","#d7ff3e");
    hud=el("div",{className:"hud"},el("div",{className:"names"},el("span"),el("span")),el("div",{className:"rise"},el("div",{className:"climb","aria-hidden":"true"},LAYERS.map(()=>el("i"))),el("div",{className:"who-is"})),el("p",{className:"echo","aria-live":"polite"}));
    box=el("div");show("quiz",el("div",{className:"page"},el("div",{},hud,box)));Egg.make(hud.querySelector(".who-is"));
  }else box=hud.nextSibling;
  const [a,b]=hud.querySelectorAll(".names>span");
  a.replaceChildren(el("b",{},q.kind==="trace"?"Последний шаг":extra?"Проверка":LAYERS[lay]),q.kind==="trace"?"":extra?`уточняющий вопрос ${n-LEN+1}`:`${n+1} из ${LEN}`);
  b.replaceChildren(sndBtn(),btn("link",session.got.length?"Назад":"Выйти",back),...(session.got.length?[el("button",{type:"button",className:"quit","aria-label":"Выйти, ответы сохранятся",onclick:()=>{Run.leave();home()}})]:[]));
  requestAnimationFrame(()=>hud.querySelectorAll(".climb i").forEach((s,i)=>s.style.setProperty("--p",Math.max(0,Math.min(1,(n-i*STEP)/STEP)))));
  Egg.set(n,n?score(full(session.got)).ranked[0].c:null);
  const say=hud.querySelector(".echo");say.replaceChildren(...(echo?[el("span",{},echo)]:[]));echo="";
  Scene.to(1-Math.min(1,n/LEN)*.94);
  const left=POOL.length-session.got.length,body=q.kind==="slide"||q.kind==="pair"?signal(q):q.kind==="duel"?duelist(q):q.kind==="pic"?pictures(q):q.kind==="trace"?traces(q):options(q);
  const p=panel(el("h2",{tabIndex:-1},q.text),q.sub?el("p",{className:"sub"},q.sub):null,q.kind==="fast"?clock():null,body,q.kind==="trace"?el("div",{className:"skip"},btn("link","Никто из них не я",skip)):!extra&&left>LEN-n+1?el("div",{className:"skip"},btn("link","Не про меня, дай другой",skip)):null);p.classList.add("q","k-"+q.kind);
  box.replaceChildren(p);if(scrollY>10)scrollTo(0,0);setTop();
  if(n&&!matchMedia("(pointer:coarse)").matches)p.querySelector("h2").focus({preventScroll:true});
  was=null;if(!session.cats)session.cats=[4+Math.floor(Math.random()*4),12+Math.floor(Math.random()*4)];
  if(session.cats.includes(n)&&!extra&&!RM)(session.cats[0]===n?cat:crane)(p);
  askedAt=performance.now();
  // 3D готовим заранее, пока человек читает последние вопросы: иначе телефон замирает, когда сущность появляется
  if(!RM&&n>=LEN-5)load3D().catch(()=>{});
  if(!RM&&n>=LEN-2)setTimeout(()=>{if(!busy&&document.body.dataset.view==="quiz")load3D().then(async E=>{if(!await E.warm())return;const L=score(full(session.got)).ranked;for(const r of L.slice(0,q.kind==="trace"?3:2))E.ready(r.c.id)}).catch(()=>{})},900);
}
const optBtn=(cls,i,...kids)=>el("button",{type:"button",className:cls+(was===i?" was":""),onclick:e=>answer(i,e.currentTarget,e)},...kids);
const options=q=>el("div",{className:q.kind==="fast"?"opts tiles4":"opts"},q.opts.map((o,i)=>optBtn("opt",i,o.t)));
// следы: лапа, описание и слабая сторона, но без имени
const PAW='<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="27" rx="9.500" ry="7.500"/><ellipse cx="7.500" cy="18" rx="3.600" ry="4.800"/><ellipse cx="15" cy="10.500" rx="3.800" ry="5"/><ellipse cx="25" cy="10.500" rx="3.800" ry="5"/><ellipse cx="32.500" cy="18" rx="3.600" ry="4.800"/></svg>';
const traces=q=>el("div",{className:"trail"},q.opts.map((o,i)=>{const b=optBtn("opt track",i);b.innerHTML=PAW;b.append(el("span",{},el("b",{},o.t),el("small",{},"Обратная сторона: "+low(o.low))));return b}));
const duelist=q=>el("div",{className:"duel"},optBtn("opt",0,q.opts[0].t),el("i",{"aria-hidden":"true"},"или"),optBtn("opt",1,q.opts[1].t));
const pictures=q=>el("div",{className:"pics"},q.opts.map((o,i)=>{const b=optBtn("opt pict",i);b.innerHTML=`<svg viewBox="0 0 120 76" aria-hidden="true">${ART[q.id][i]}</svg>`;b.append(el("span",{},o.t));return b}));
// вопрос на время: полоса тает, но опоздать нельзя
function clock(){const t=el("p",{className:"clock"},el("span",{},"Не думай, первое, что в голову"),el("i"));t.lastChild.addEventListener("animationend",()=>{t.firstChild.textContent="Время вышло. Ничего страшного, отвечай спокойно"});return t}
// кот проходит по верхнему краю карточки
function cat(p){
  const b=el("button",{type:"button",className:"cat",tabIndex:-1,"aria-hidden":"true",onclick:()=>{b.classList.add("sit");echoNow(["Мур. Тест можно не прерывать.","Кот одобряет твои ответы. Все.","Мяу. Он просто мимо шёл."][Math.random()*3|0])}});
  b.innerHTML='<svg viewBox="0 0 64 40"><path d="M6 14c-5-2-5-9 0-12 1 4-1 7 4 10 6-3 18-3 26-1l3-8 5 4h5l5-4 2 11c0 5-4 8-9 8l-1 14h-4l-1-10H20l-2 10h-4l-1-12c-3-2-5-5-7-10z"/><g class="e"><circle cx="45" cy="13" r="1.500"/><circle cx="51" cy="13" r="1.500"/></g></svg>';
  p.append(b);b.addEventListener("animationend",e=>{if(e.target===b)b.remove()});
}
const echoNow=t=>{const e=document.querySelector(".echo");if(e)e.replaceChildren(el("span",{},t))};
// шкала: ползунок едет за пальцем, а сигнал за ним растёт. Отпустишь — встанет на ближайший из пяти ответов
function signal(q){
  const HUE=["#7d8cff","#5fb8ff","#c9c2ea","#ff9ac4","#d7ff3e"],NS="http://www.w3.org/2000/svg",sv=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
  const E=q.ends,NAME=E?q.opts.map(o=>o.t):LAB;
  const out=el("output",{},E?"Что ты чувствуешь? Двигай":"Насколько это про тебя?"),line=sv("path",{class:"live"}),rest=sv("path",{class:"rest"}),svg=sv("svg",{viewBox:"0 0 300 100",preserveAspectRatio:"none","aria-hidden":"true"});svg.append(rest,line);
  const knob=el("span",{className:"knob","aria-hidden":"true"}),inp=el("input",{type:"range",min:0,max:4,step:1,value:was==null?2:was,"aria-label":E?`${E[0]} или ${E[1]}`:q.text});
  const go=btn("btn main","Дальше",()=>set?answer(+inp.value,go):pick(+inp.value));let set=false;go.setAttribute("aria-disabled","true"); // нажали, не двигая: сначала показываем, что значит середина
  const wave=el("div",{className:"wave"},svg,[0,1,2,3,4].map(i=>el("s",{style:`left:${10+i*20}%`,"aria-hidden":"true"})),knob,inp);
  const jump=i=>()=>{pick(i);to(i);inp.focus({preventScroll:true})},stops=E?el("div",{className:"ends","aria-hidden":"true"},E.map((t,i)=>el("button",{type:"button",className:"end",tabIndex:-1,onclick:jump(i*4)},t)))
    :el("div",{className:"stops","aria-hidden":"true"},LAB.map((t,i)=>el("button",{type:"button",className:"stop",tabIndex:-1,onclick:jump(i)},t)));
  let x=+inp.value,aim=x,ph=0,raf=0,last=0,drag=null; // x и aim: место ползунка от 0 до 4
  const paint=()=>{
    const X=30+x*60,A=!set?7:4+x*10,n=90;let d="";
    for(let i=0;i<=n;i++){const u=i/n,px=u*X;d+=(i?"L":"M")+px.toFixed(1)+" "+(50+A*Math.pow(Math.sin(u*Math.PI),.7)*Math.sin(px*.21+ph)*(.72+.28*Math.sin(px*.067-ph*.6))).toFixed(1)}
    line.setAttribute("d",d);rest.setAttribute("d",`M${X.toFixed(1)} 50L300 50`);knob.style.left=X/3+"%";
  };
  const tick=t=>{
    const dt=Math.min(40,t-(last||t-16));last=t;const k=1-Math.exp(-dt/(drag?28:75));x+=(aim-x)*k;ph-=dt*.006;
    if(!drag&&Math.abs(aim-x)<.004){x=aim;raf=0;last=0;return paint()}
    paint();raf=wave.isConnected?requestAnimationFrame(tick):0;
  };
  const to=v=>{aim=v;if(RM){x=v;return paint()}if(!raf)raf=requestAnimationFrame(tick)};
  const pick=v=>{
    if(!set||v!==+inp.value){if(drag&&drag.touch&&navigator.vibrate)try{navigator.vibrate(6)}catch(e){}}
    inp.value=v;set=true;go.removeAttribute("aria-disabled");out.textContent=NAME[v];inp.setAttribute("aria-valuetext",NAME[v]);
    sig.style.setProperty("--h",HUE[v]);sig.classList.add("set");[...stops.children].forEach((b,i)=>b.classList.toggle("on",E?(i?v>2:v<2):i===v));
  };
  const at=e=>{const r=wave.getBoundingClientRect();return Math.max(0,Math.min(4,((e.clientX-r.left)/r.width*100-10)/20))};
  const move=e=>{const v=Math.max(0,Math.min(4,at(e)-drag.off));pick(Math.round(v));to(v)};
  wave.addEventListener("pointerdown",e=>{
    if(e.button||drag)return;const on=e.target===knob,touch=e.pointerType==="touch";
    drag={id:e.pointerId,off:on?at(e)-x:0,touch,moved:false};try{wave.setPointerCapture(e.pointerId)}catch(_){}
    wave.classList.add("drag");if(on||!touch)move(e); // касание мимо ползунка может быть прокруткой: ждём, чем оно станет
  });
  wave.addEventListener("pointermove",e=>{if(drag&&e.pointerId===drag.id)move(e)});
  const end=e=>{if(!drag||e.pointerId!==drag.id)return;if(e.type==="pointerup")move(e);drag=null;wave.classList.remove("drag");if(set)to(+inp.value);if(e.type==="pointerup")inp.focus({preventScroll:true})};
  wave.addEventListener("pointerup",end);wave.addEventListener("pointercancel",end);
  inp.addEventListener("input",()=>{pick(+inp.value);to(+inp.value)});
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();if(!set)pick(+inp.value);else go.click()}});
  const sig=el("div",{className:"sig"},...(E?[stops,wave,out]:[out,wave,stops]),el("div",{className:"row"},go));
  if(was!=null)pick(was);paint();return sig;
}
// искры из-под пальца
function sparks(node,e){
  if(RM)return;const r=node.getBoundingClientRect(),x=e&&e.clientX?e.clientX:r.left+r.width/2,y=e&&e.clientY?e.clientY:r.top+r.height/2,box=el("div",{className:"sparks",style:`left:${x}px;top:${y}px`}),C=["#d7ff3e","#ff4c9a","#56e4ff","#fff"];
  for(let i=0;i<12;i++){const s=el("i",{style:`background:${C[i%4]}`}),a=i/12*6.283+Math.random()*.5,d=34+Math.random()*58;box.append(s);s.animate([{transform:"translate(0,0) rotate(0) scale(1)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+14}px) rotate(${200*Math.random()}deg) scale(.2)`,opacity:0}],{duration:420+Math.random()*180,easing:"cubic-bezier(.1,.8,.3,1)",fill:"forwards"})}
  document.body.append(box);setTimeout(()=>box.remove(),700);
}
async function leave(at,ms){
  await wait(RM?60:ms);const p=document.querySelector(".q");if(p){p.classList.remove("in");p.classList.add("out")}
  await wait(RM?0:150);return session===at&&document.body.dataset.view==="quiz";
}
async function answer(i,node,e){
  if(busy)return;busy=true;const at=session,q=qById(session.cur);node.classList.add("picked");try{sparks(node,e);feed(node,e,q.opts[i].w);Snd.pluck(done(session.got)%5+Math.floor(done(session.got)/4))}catch(_){} // украшения не должны останавливать тест
  if(e&&e.isTrusted&&navigator.vibrate)try{navigator.vibrate(8)}catch(_){}
  const quick=q.kind==="fast"&&performance.now()-askedAt<2600;if(!await leave(at,430))return;
  session.got.push([q.id,i]);session.cur=null;echo=q.opts[i].say;
  const n=done(session.got);
  if(quick)echo="Быстрее мысли. Засчитано.";
  if(n<LEN&&n%STEP===0)try{const c=score(full(session.got)).ranked[0].c;slam(LAYERS[n/STEP]);Snd.level(n/STEP);setTimeout(()=>Egg.shake(1.6),500);
    echo=["По скорлупе побежала первая трещина.",FEEL[c.el],"Внутри кто-то есть. Видишь силуэт?","Оно уже скребётся. Осталось четыре вопроса."][n/STEP-1]}catch(_){}
  quiz();
}
async function skip(){
  if(busy)return;busy=true;const at=session;if(!await leave(at,0))return;
  const tr=session.cur[0]==="=";session.got.push([session.cur,-1]);session.cur=null;echo=tr?"Понял, ищем дальше.":"Хорошо, вот другой.";quiz();
}
function back(){if(busy)return;if(!session.got.length){Run.clear();return home()}const x=session.got.pop();session.cur=x[0];was=x[1]>=0?x[1]:null;echo="";quiz()}
addEventListener("keydown",e=>{
  if(document.body.dataset.view!=="quiz"||document.querySelector(".modal,.v3")||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==="Backspace"){e.preventDefault();return back()}
  const o=document.querySelectorAll(".opt,.stop")[e.key-1];if(o){e.preventDefault();o.click()}
});

// ——— откуда берётся процент ———
// Процент = 100 минус потери. Потери делятся по 12 чертам в той доле, в какой черта разводит два профиля.
function splitLoss(z,c,p){
  const u=unit(z),d=u.map((x,i)=>(x-c.z[i])**2),sum=d.reduce((a,b)=>a+b,0)||1,loss=100-p,ex=d.map(x=>x/sum*loss),out=ex.map(Math.floor);
  const left=loss-out.reduce((a,b)=>a+b,0);ex.map((x,i)=>[x-out[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,left).forEach(x=>out[x[1]]++);
  return{u,loss:out};
}
const pos=v=>Math.max(3,Math.min(97,50+v));
const strong=z=>[...Array(N).keys()].sort((a,b)=>Math.abs(z[b])-Math.abs(z[a]));
const MEAN=[...Array(N).keys()].map(i=>CHARS.reduce((s,c)=>s+c.s[i],0)/CHARS.length),DEV=MEAN.map((m,i)=>Math.sqrt(CHARS.reduce((s,c)=>s+(c.s[i]-m)**2,0)/CHARS.length));
// ось с двумя полюсами: одна отметка (от середины) или две (человек и тот, с кем сравнивают)
const poles=(i,v,end)=>el("div",{className:"poles"},el("span",{className:v<-.25?"on":""},TRAITS[i][1]),el("b",{},TRAITS[i][0],end?el("small",{},end):null),el("span",{className:v>.25?"on":""},TRAITS[i][2]));
const axis=(i,v)=>{const p=pos(v*15.5);return el("div",{className:"trait"},poles(i,v),el("div",{className:"t","aria-hidden":"true"},el("u",{style:`left:${Math.min(50,p)}%;width:${Math.abs(p-50)}%`}),el("i",{style:`left:${p}%`})))};
const traitRow=(i,a,b,end)=>el("div",{className:"trait two"},poles(i,0,end),el("div",{className:"t","aria-hidden":"true"},el("u",{style:`left:${Math.min(a,b)}%;width:${Math.abs(a-b)}%`}),el("i",{className:"th",style:`left:${b}%`}),el("i",{style:`left:${a}%`})));
const legend=(a,b)=>el("div",{className:"key"},el("span",{},el("i"),a),el("span",{},el("i",{className:"th"}),b));
function explain(z,c,p,ranked){
  const {u,loss}=splitLoss(z,c,p),ord=[...Array(N).keys()].sort((a,b)=>loss[b]-loss[a]),top=ord.filter(i=>loss[i]>0).slice(0,3),rest=100-p-top.reduce((s,i)=>s+loss[i],0);
  const avg=Math.round(ranked.reduce((s,r)=>s+r.p,0)/ranked.length);
  return el("details",{},el("summary",{},`Откуда взялись ${p}%`),el("div",{},
    el("p",{},`100 ${top.map(i=>`− ${loss[i]} (${low(TRAITS[i][0])})`).join(" ")}${rest?` − ${rest} (остальное)`:""} = ${p}%`),
    el("p",{className:"note",style:"margin:8px 0 14px"},`Проценты снимаются там, где вы с сущностью расходитесь. Со всеми ${CHARS.length} сущностями ты совпадаешь в среднем на ${avg}%.`),
    legend("ты",c.n),el("div",{className:"traits"},ord.map(i=>traitRow(i,pos(u[i]*78),pos(c.z[i]*78),loss[i]?`−${loss[i]}`:"совпало")))));
}
// общее русло: стихия говорит о тоне характера
const RIVER={fire:"Русло огня: сильные чувства и движение вперёд.",storm:"Русло грозы: нервная энергия, быстрые мысли, всё немного на грани.",light:"Русло света: ты чаще видишь хорошее и делишься им.",water:"Русло воды: чувства у тебя глубже, чем видно со стороны.",stone:"Русло камня: устойчивость, терпение, на тебя можно опереться.",ice:"Русло льда: ясная голова, контроль и дистанция.",wind:"Русло ветра: лёгкость, свобода и никакой спешки.",void:"Русло бездны: много внутреннего, ночного, о чём вслух говорят редко.",gravity:"Русло гравитации: у тебя своё поле. К одним всё притягивается само, другие держат орбиту подальше ото всех."};

// ——— результат ———
const about=c=>[el("p",{className:"big mid"},c.d),el("div",{className:"facts"},el("p",{},el("b",{},"Слабое место"),c.a),el("p",{},el("b",{},"Чем питается"),c.h[0].toUpperCase()+c.h.slice(1)+"."))];
const hexZ=z=>z.map(x=>Math.max(0,Math.min(15,Math.round((x+3)/.4))).toString(16)).join("");
const unhexZ=s=>/^[0-9a-f]{12}$/.test(s||"")?[...s].map(h=>parseInt(h,16)*.4-3):null;
// имя для друга живёт после решётки: такая часть адреса не уходит на сервер
const nameOk=(s,n=14)=>String(s||"").replace(/[^\p{L}\p{N} ._-]/gu,"").replace(/\s+/g," ").trim().slice(0,n);
function askNick(say,then){
  const had=mem.get("aew_nick",null);if(had!==null)return then(nameOk(had));
  const inp=el("input",{type:"text",maxLength:14,placeholder:"Имя или ник",autocomplete:"off",id:"nick2",enterKeyHint:"done"}),fin=n=>{mem.set("aew_nick",n);s.close();const k=document.getElementById("nick");if(k&&!k.value)k.value=n;then(n)};
  const go=btn("btn main","Поделиться",()=>fin(nameOk(inp.value)));inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter")go.click()});
  const s=sheet("Как тебя подписать?",el("div",{className:"join"},el("p",{},say),el("label",{htmlFor:"nick2"},"Имя или ник"),inp,el("div",{className:"row"},go,btn("btn","Без имени",()=>fin("")))));
  if(s)setTimeout(()=>inp.focus(),60);
}
const shareMe=(c,p,z,out)=>askNick(`Друг откроет ссылку и увидит: «Имя: ${c.n}. А кто ты?»`,n=>share({title:"Моя сущность: "+c.n,text:`${n?n+". ":""}Моя сущность: ${c.n}, совпадение ${p}%. Пройди тест, и бот покажет, как мы сочетаемся.`,url:`${BASE}r/${c.id}.html?p=${p}&k=${hexZ(z)}${n?"#n="+encodeURIComponent(n):""}`},out));
// почему эта сущность, а не ближайшая соседка: одна черта, которая решила
function why(z,c,ranked){
  const r=ranked.find(x=>x.c!==c),y=r.c,u=unit(z),i=[...Array(N).keys()].sort((a,b)=>(c.z[b]-y.z[b])*u[b]-(c.z[a]-y.z[a])*u[a])[0],up=u[i]>0,k=y.s[i]*(up?1:-1);
  return el("div",{className:"sec why"},el("h3",{},`Почему ${c.n}, а не ${y.n}`),el("p",{},`Эти двое ближе всех к тебе. Разницу сделала одна черта: ${low(TRAITS[i][0])}. ${TRAITS[i][up?3:5]} `,
    k<0?`У сущности «${y.n}» всё наоборот: ${TRAITS[i][up?1:2]}.`:k<1?`У сущности «${y.n}» эта черта почти не видна.`:`У сущности «${y.n}» это видно меньше.`));
}
function character(z,c,p,ranked){
  const o=strong(z),side=i=>z[i]>0?[TRAITS[i][2],TRAITS[i][3],TRAITS[i][4]]:[TRAITS[i][1],TRAITS[i][5],TRAITS[i][6]];
  return el("div",{className:"sec"},el("h3",{},"Твой характер"),
      o.slice(0,2).map(i=>el("p",{style:"margin-top:8px"},el("b",{},`${TRAITS[i][0]}: ${side(i)[0]}. `),side(i)[1])),el("p",{style:"margin-top:8px"},el("b",{},"Обратная сторона. "),side(o[0])[2]),
      z[8]<-1.5?el("p",{className:"care"},"Если сумерки тянутся уже давно, расскажи об этом кому-то близкому или специалисту. Это нормально, и от этого правда бывает легче."):null,
      el("div",{className:"traits"},o.slice(0,6).map(i=>axis(i,z[i]))),explain(z,c,p,ranked));
}
function result(){
  const {ranked,z}=score(full(session.got)),{c,p}=ranked[0],res={id:c.id,p,z},s=session,out=el("p",{className:"ok mid","aria-live":"polite"});
  const first=!isOpen();if(!s.asNew)Team.setLast(res);
  if(!s.logged){s.logged=true;Stats.record(c,p);Run.save(true)}
  root.style.setProperty("--c",c.col);
  const st=stage(c,beads(z),900);st.classList.add("born");
  const join=joinBox(res,s.invite);
  const pg=el("div",{className:"page"},panel(
    s.asNew?null:storyBtn(c,p,z),st,el("h1",{className:"name"},c.n),el("p",{className:"mid"},tag(c)),el("p",{className:"pct"},el("b",{},p+"%"),"совпадение"),rareBox(c,z),
    s.versus||s.asNew?null:s.invite?el("div",{className:"row"},btn("btn main","Вернуться к друзьям",()=>{const g=s.invite;Run.clear();session={got:[]};openGroup(g)})):nextBox(c,p,z,out),
    el("p",{className:"mid river"},RIVER[c.el]),...about(c),beast(c),
    s.versus?el("div",{className:"sec"},el("h2",{className:"mid"},"Ты и "+(s.versus.name||"друг")),pairView({z,h:CHARS.indexOf(c),name:"Ты"},{z:s.versus.z,h:CHARS.indexOf(byId(s.versus.id)),name:s.versus.name||"Друг"})):null,
    el("div",{className:"sec",id:"joinsec"},join),s.asNew?null:callsBox(s.invite),
    s.asNew?null:el("div",{className:"row"},btn("btn",s.versus?"Отправить другу мою сущность":"Поделиться результатом",()=>shareMe(c,p,z,out)),out),
    s.asNew?null:mirrorBox(),why(z,c,ranked),character(z,c,p,ranked),
    el("div",{className:"sec"},el("h3",{},"Кто ещё на тебя похож"),el("div",{className:"kin"},ranked.slice(1,3).map(r=>el("button",{type:"button",className:"who",onclick:()=>open3D(r.c,[r.c,...ranked.slice(1,3).map(x=>x.c).filter(x=>x!==r.c)])},pic(r.c),el("span",{},r.c.n,el("small",{},r.p+"%"))))),s.asNew?null:el("p",{className:"mid",style:"margin-top:14px"},first?"Теперь тебе открыты остальные. ":"",btn("link",`Все ${CHARS.length} сущности`,seeAll))),
    el("div",{className:"foot",style:"margin-top:26px"},btn("link","Пройти ещё раз",()=>startQuiz()),btn("link","Как работает тест",openHow),btn("link","На главную",()=>{Run.clear();home()}))));
  show("page",pg);Scene.to(.04);
}
// своя страница: последний результат, сравнение с другом, компания и кто проявлялся раньше
const rankOf=z=>{const u=unit(z);return CHARS.map(c=>{const sim=dot(c.z,u);return{c,sim,p:pctOf(sim)}}).sort((a,b)=>b.sim-a.sim)};
function mineView(){
  const l=myLast();if(!l)return home();
  const c=byId(l.id),out=el("p",{className:"ok mid","aria-live":"polite"}),old=collection();old.delete(c);const list=[...old.keys()];
  view={};nav("?me=1");root.style.setProperty("--c",c.col);const D=Drift.mine(),kn=Know.own(),kq=kn&&Know.cached(kn.id),kf=Know.fresh();Know.sweep(()=>{});
  show("page",el("div",{className:"page"},panel(storyBtn(c,l.p,l.z),el("p",{className:"mid note"},"Моя сущность"),orbit(stage(c,beads(l.z)),D),el("h1",{className:"name"},c.n),el("p",{className:"mid"},tag(c)),el("p",{className:"pct"},el("b",{},l.p+"%"),"совпадение"),rareBox(c,l.z),
    el("div",{className:"row mine"},btn("btn main","Сравнить с другом",()=>shareMe(c,l.p,l.z,out)),mirrorBtn()),
    el("p",{className:"mid note",style:"margin-top:12px"},"Друг пройдёт тест, и вы увидите себя рядом."),out,
    el("button",{type:"button",className:"door wide cyan kdoor",onclick:()=>openKnow(null)},ico("know"),el("span",{},el("b",{},"Насколько тебя знают друзья?"),el("small",{},kq&&kq.G.length?`Лучше всех: ${kq.G[0].n}, ${kq.G[0].p}%`:kn?"Пока никто не пробовал. Отправь друзьям":"Десять вопросов о себе, а они угадывают")),kf?el("em",{},`+${kf}`):null),
    driftBox(D),
    el("p",{className:"mid river"},RIVER[c.el]),...about(c),beast(c),el("details",{className:"deep"},el("summary",{},"Твой характер подробно"),el("div",{},why(l.z,c,rankOf(l.z)),character(l.z,c,l.p,rankOf(l.z)))),
    list.length?el("div",{className:"sec"},el("h3",{},"Кто проявлялся раньше"),el("div",{className:"grid"},list.map(x=>cell(x,old.get(x).p+"%",list)))):null,
    el("div",{className:"foot",style:"margin-top:26px"},btn("link",`Все ${CHARS.length} сущности`,seeAll),btn("link","Пройти ещё раз",()=>{setUrl();startQuiz()}),btn("link","На главную",home)))));
  Scene.to(.12);
}
// страница по ссылке друга: слева его сущность, справа твоё яйцо. Кнопка всегда на первом экране
function friendView(c,p,z,name){
  root.style.setProperty("--c",c.col);const my=Team.last(),mc=z&&my&&byId(my.id),vs=z?{id:c.id,p:p||50,z,name}:null;
  const go=()=>{setUrl();session={got:[],versus:vs};startQuiz(true)},cmp=()=>duel(my,vs);
  const him=el("button",{type:"button",className:"side",onclick:()=>open3D(c)},el("img",{src:`ents/big/${c.id}.webp`,alt:"",width:720,height:720}),el("b",{},c.n),el("small",{},name||"Твой друг"));
  const you=el("button",{type:"button",className:"side you",onclick:mc?cmp:go,"aria-label":mc?mc.n:"Узнать свою сущность"},mc?el("img",{src:`ents/big/${mc.id}.webp`,alt:"",width:720,height:720}):el("span",{className:"egg-in"},eggSvg()),el("b",{},mc?mc.n:"?"),el("small",{},"Ты"));
  show("page",el("div",{className:"page"},panel(el("h1",{className:"mid ask"},name?`${name}: ${c.n}. А кто ты?`:`Твой друг: ${c.n}. А кто ты?`),
    el("div",{className:"versus",style:`--k:${c.col}`},him,el("i",{"aria-hidden":"true"},"??%"),you),
    el("p",{className:"mid"},z?mc?"Насколько вы подходите друг другу и где может искрить? Нажми, и увидишь.":"Насколько вы подходите друг другу и где может искрить? Узнаете после теста.":"Ответь на вопросы, и твоя сущность проявится."),
    el("div",{className:"row"},mc?btn("btn main","Сравнить с моей: "+mc.n,cmp):null,btn(mc?"btn":"btn main",mc?"Пройти тест заново":"Узнать свою сущность",go)),
    mc?null:el("p",{className:"mid note",style:"margin-top:10px"},`${LEN} вопросов, около четырёх минут`),
    el("div",{className:"sec"},el("h3",{},name?`Что за сущность у друга`:"Что это за сущность"),el("p",{className:"mid",style:"margin-top:10px"},tag(c)),...about(c)))));
  Scene.to(.12,true);
}
function duel(my,vs){
  const c=byId(my.id),out=el("p",{className:"ok mid","aria-live":"polite"});setUrl();root.style.setProperty("--c",c.col);
  show("page",el("div",{className:"page"},panel(el("h2",{className:"mid"},vs.name?"Ты и "+vs.name:"Ты и друг"),pairView({z:my.z,h:CHARS.indexOf(c),name:"Ты"},{z:vs.z,h:CHARS.indexOf(byId(vs.id)),name:vs.name||"Друг"}),
    el("div",{className:"row pair2 stack"},btn("btn main","Показать другу",()=>shareMe(c,my.p,my.z,out)),btn("btn","Собрать компанию",()=>form(null))),out,el("p",{className:"mid note",style:"margin-top:10px"},"По твоей ссылке друг увидит такое же сравнение."),el("div",{className:"mid"},btn("link","На главную",home)))));Scene.to(.2);
}
// ——— яйцо: реагирует на каждый ответ, трескается по дороге и вылупляется в конце ———
const SHELL="M50 6C73 6 88 42 88 66c0 24-17 38-38 38S12 90 12 66C12 42 27 6 50 6z";
const CRACKS=["M50 6l-5 13 8 7-5 11","M88 58l-13 3-5-8-11 5","M14 58l12 5 4-8 10 7-3 9","M48 37l9 8-7 9 10 8-5 10","M40 104l4-13-8-6 8-9M70 97l-6-10 7-7"];
// у каждого яйца свой номер контура: иначе Chrome прячет одно вместе с другим
let eggN=0;
function eggSvg(){
  const id="eggc"+ ++eggN;
  const d=document.createElement("div");d.className="egg";
  d.innerHTML=`<svg viewBox="0 0 100 110" aria-hidden="true"><defs><clipPath id="${id}"><path d="${SHELL}"/></clipPath></defs><path class="aura" d="${SHELL}"/><g clip-path="url(#${id})"><path class="b" d="${SHELL}"/><path class="s" d="M8 72q11-9 21 0t21 0 21 0 21 0v40H8z"/><circle class="d" cx="32" cy="50" r="7"/><circle class="d" cx="68" cy="36" r="5"/><circle class="d" cx="60" cy="60" r="9"/><path class="sh" d="M88 40c4 40-14 58-52 62 40 12 66-6 60-50z"/></g><path class="hl" d="M31 33c3-8 7-13 12-16"/>${CRACKS.map(c=>`<path class="k" d="${c}"/>`).join("")}<path class="o" d="${SHELL}"/></svg>`;
  return d;
}
const KNOCK=["Тук-тук. Внутри притихли.","Оттуда постучали в ответ.","Оно перевернулось на другой бок.","Кажется, там хихикают.","Оно тёплое. Не урони.","Там кто-то зевнул.","Ещё рано. Но ему приятно."];
const FEEL={fire:"Оно горячее, как чашка чая.",storm:"Оно искрит. Волосы встают дыбом.",light:"Оно светится, если накрыть ладонями.",water:"Внутри шумит прибой.",stone:"Оно тяжёлое, как валун.",ice:"На скорлупе проступил иней.",wind:"Оно почти ничего не весит.",void:"В скорлупе отражаются звёзды, которых здесь нет.",gravity:"К нему притягиваются скрепки и чужие взгляды."};
// что ответ добавил характеру: коротко и без оценки
const ADD={T:["без спешки","скорость"],W:["колючки","тепло"],B:["свобода","свои люди"],A:["дзен","высота"],R:["чутьё","холодный ум"],S:["толпа","тишина"],O:["хаос","порядок"],H:["всерьёз","шутка"],M:["сумерки","свет"],C:["мурашки","спокойствие"],I:["земля","фантазия"],F:["броня","чуткость"]};
const added=w=>{let b=0;w.forEach((v,i)=>{if(Math.abs(v)>Math.abs(w[b]))b=i});return w[b]?ADD[LET[b]][w[b]>0?1:0]:""};
const Egg=(()=>{
  let box=null,egg=null;
  const play=(n,k,o)=>{if(!RM&&n&&n.animate)n.animate(k,o)};
  const shake=(p=1)=>play(egg,[{transform:"none"},{transform:`rotate(${-9*p}deg) translateY(-2px)`},{transform:`rotate(${8*p}deg)`},{transform:`rotate(${-5*p}deg) translateY(-1px)`},{transform:"none"}],{duration:460,easing:"ease-out"});
  const gulp=()=>play(egg,[{transform:"none"},{transform:"scale(1.2,.84)"},{transform:"scale(.9,1.14) translateY(-4px)"},{transform:"none"}],{duration:420,easing:"ease-out"});
  return{
    make(host){box=host;egg=eggSvg();egg.append(el("div",{className:"in-egg"}));const b=el("button",{type:"button",className:"eggbtn",tabIndex:-1,"aria-hidden":"true",onclick:()=>{shake(1.3);Snd.knock();echoNow(KNOCK[Math.random()*KNOCK.length|0])}},egg);host.append(b)},
    // n — ответов дано; leader — кто сейчас впереди
    set(n,leader){
      if(!egg||!egg.isConnected)return;const lay=Math.min(5,Math.floor(n/STEP));egg.dataset.l=lay;
      egg.querySelectorAll(".k").forEach((p,i)=>p.classList.toggle("on",i<lay));
      if(leader&&n>=STEP*2){const e=elOf(leader);egg.style.setProperty("--g",e[2])}else egg.style.removeProperty("--g");
      const s=egg.querySelector(".in-egg");if(lay<3)return s.replaceChildren();
      if(s.dataset.id!==leader.id||!s.firstChild){s.dataset.id=leader.id;s.replaceChildren(el("img",{alt:"",src:`ents/big/${leader.id}.webp`}))}
    },
    shake,gulp,at(){const r=egg&&egg.isConnected&&egg.getBoundingClientRect();return r&&r.width&&r.bottom>0?[r.left+r.width/2,r.top+r.height/2]:null}
  };
})();
// ответ летит в яйцо
function feed(node,e,w){
  const to=Egg.at(),r=node.getBoundingClientRect(),x=e&&e.clientX?e.clientX:r.left+r.width/2,y=e&&e.clientY?e.clientY:r.top+r.height/2,t=added(w);
  if(RM||!to)return;
  const go=(n,d,dl,arc)=>{n.style.left=x+"px";n.style.top=y+"px";document.body.append(n);const dx=to[0]-x,dy=to[1]-y;
    n.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:`translate(calc(-50% + ${dx*.12+arc}px),calc(-50% + ${dy*.12-26}px)) scale(1.1)`,opacity:1,offset:.28},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.25)`,opacity:.9}],{duration:d,delay:dl,easing:"cubic-bezier(.5,.05,.6,1)",fill:"both"}).onfinish=()=>n.remove()};
  if(t)go(el("span",{className:"chip","aria-hidden":"true"},"+ "+t),620,0,0);
  for(let i=0;i<3;i++)go(el("i",{className:"orb",style:`background:${["#d7ff3e","#ff4c9a","#56e4ff"][i]}`}),500+i*70,40*i,(i-1)*46);
  setTimeout(Egg.gulp,560);
}
// новый уровень: слово пролетает поперёк экрана
function slam(word){
  if(RM)return;const s=el("div",{className:"slam","aria-hidden":"true"},el("b",{},word));document.body.append(s);setTimeout(()=>s.remove(),1150);
}
// конфетти цвета сущности
function confetti(cols,n=70){
  if(RM)return;const b=el("div",{className:"conf","aria-hidden":"true"}),W=innerWidth,H=innerHeight;
  for(let i=0;i<n;i++){const s=el("i",{style:`background:${cols[i%cols.length]};left:${W/2}px;top:${H*.36}px;width:${5+Math.random()*7}px;height:${8+Math.random()*9}px`}),a=Math.random()*6.283,d=(.25+Math.random()*.75)*Math.min(W,760)*.6,x=Math.cos(a)*d,y=Math.sin(a)*d*.7-H*.12;b.append(s);
    s.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${x}px,${y}px) rotate(${300*Math.random()}deg)`,opacity:1,offset:.35,easing:"cubic-bezier(.3,0,.8,.6)"},{transform:`translate(${x*1.15}px,${y+H*.75}px) rotate(${900*Math.random()}deg)`,opacity:.2}],{duration:1500+Math.random()*1000,easing:"cubic-bezier(.05,.8,.3,1)",fill:"forwards"})}
  document.body.append(b);setTimeout(()=>b.remove(),2700);
}
// ——— финал: яйцо надо раскрыть самому, три удара ———
function hatch(done){
  const R=score(full(session.got)),c=R.ranked[0].c;let n=0,over=false,t=0;
  if(RM)return done();
  root.style.setProperty("--c",c.col);
  const egg=eggSvg(),say=el("p",{className:"hsay","aria-live":"polite"},"Оно готово. Постучи"),b=el("button",{type:"button",className:"hegg","aria-label":"Постучать по яйцу"},egg),dots=el("div",{className:"hdots","aria-hidden":"true"},el("i"),el("i"),el("i"));
  egg.style.setProperty("--g",elOf(c)[2]);egg.dataset.l=5;egg.querySelectorAll(".k").forEach((p,i)=>p.classList.toggle("on",i<2));
  show("hatch",el("div",{className:"hatch"},say,b,dots));Scene.to(.05);b.focus({preventScroll:true});new Image().src=`ents/big/${c.id}.webp`;
  setTimeout(()=>load3D().then(async E=>{if(await E.warm())return E.ready(c.id).then(()=>{if(mine()&&!over)E.draw(c.id,beads(R.z),96,96,0,-.5,0,1)})}).catch(()=>{}),350); // собираем модель, пока яйцо дышит
  const at=session,mine=()=>session===at&&document.body.dataset.view==="hatch";
  const hit=()=>{
    if(over||!mine())return;n++;clearTimeout(t);dots.children[n-1].className="on";sparks(b,null);Snd.crack(n);if(navigator.vibrate)try{navigator.vibrate(12*n)}catch(e){}
    egg.querySelectorAll(".k").forEach((p,i)=>p.classList.toggle("on",i<2+n));egg.style.setProperty("--heat",n/3);
    egg.animate([{transform:"none"},{transform:`rotate(${-7*n}deg) scale(1.05)`},{transform:`rotate(${7*n}deg)`},{transform:`rotate(${-4*n}deg)`},{transform:"none"}],{duration:420});
    if(n<3){say.textContent=n===1?"Ещё!":"И ещё разок";t=setTimeout(hit,4500);return}
    over=true;say.textContent="";b.classList.add("burst");Snd.fanfare();
    setTimeout(()=>{if(!mine())return;const f=el("div",{className:"flash"});document.body.append(f);setTimeout(()=>f.remove(),800);done();confetti([c.col,elOf(c)[2],"#ffffff","#d7ff3e"])},430);
  };
  b.onclick=hit;t=setTimeout(hit,7000); // не постучали — раскроется само
}
// ——— гость: бумажный журавлик с предсказанием ———
const LUCK=["Сегодня тебе простят одну глупость. Выбери хорошую.","Кто-то прямо сейчас пересказывает твою шутку.","Носок найдётся. Не тот, но найдётся.","Ответ, который ты ищешь, уже в черновиках.","Скоро тебя похвалят, и ты не будешь знать, куда деть руки.","Звёзды советуют выпить воды.","Впереди день, когда всё получится с первого раза. Почти всё.","Тебя вспоминают чаще, чем ты думаешь.","Сегодня можно не быть полезным.","Кот из соседнего дома на твоей стороне."];
function crane(p){
  const b=el("button",{type:"button",className:"crane",tabIndex:-1,"aria-hidden":"true",onclick:e=>{sparks(b,e);Snd.pluck(9);echoNow("Предсказание: "+low(LUCK[Math.random()*LUCK.length|0]));b.remove()}});
  b.innerHTML='<svg viewBox="0 0 70 50"><path d="M4 20l22 6 10-24 6 24 24-10-18 18-10 12-10-8z"/><path class="f" d="M26 26l16 0-4 20M36 2l-10 24 12 8M42 26l6 8"/></svg>';
  p.append(b);b.addEventListener("animationend",e=>{if(e.target===b)b.remove()});
}
// ——— звук: по умолчанию выключен. Каждый ответ берёт следующую ноту ———
const Snd=(()=>{
  let ax=null,on=!!mem.get("aew_snd",0);const N5=[0,3,5,7,10];
  const hz=i=>220*Math.pow(2,(N5[i%5]+12*Math.floor(i/5))/12);
  const ctx=()=>{if(!on)return null;try{ax=ax||new (window.AudioContext||window.webkitAudioContext)();if(ax.state==="suspended")ax.resume();return ax}catch(e){return null}};
  const tone=(f,at=0,len=.5,v=.12,type="triangle")=>{const c=ctx();if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(c.destination);o.start(t);o.stop(t+len+.02)};
  return{on:()=>on,toggle(){on=!on;mem.set("aew_snd",on?1:0);if(on){tone(hz(5));tone(hz(8),.09)}return on},
    pluck:i=>{tone(hz(i));tone(hz(i)*2,.02,.3,.04,"sine")},level:i=>[0,2,4,5].forEach((k,j)=>tone(hz(i+k),j*.07,.6)),
    knock:()=>{tone(150,0,.09,.2,"sine");tone(130,.11,.09,.16,"sine")},crack:n=>{tone(90+n*30,0,.12,.25,"square");tone(hz(4+n*2),.04,.5)},fanfare:()=>[0,2,3,5,7,10].forEach((k,j)=>tone(hz(5+k),j*.075,.9,.11))};
})();
const sndBtn=()=>{
  const b=el("button",{type:"button",className:"snd",onclick:()=>{Snd.toggle();paint()}}),paint=()=>{const on=Snd.on();b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",on?"Выключить звук":"Включить звук");b.title=on?"Выключить звук":"Включить звук";
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/><path d="${on?"M15 9a4.500 4.500 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11":"M15.500 9.500l5 5M20.500 9.500l-5 5"}"/></svg>`};
  paint();return b;
};
// ——— картинки, которыми хочется поделиться: рисуются прямо в браузере ———
const SITEURL="@anentitywithin_bot";
async function canvasOf(W,H,shade,pics,spot){
  const k=document.createElement("canvas");k.width=W;k.height=H;const x=k.getContext("2d"),im=s=>{const i=new Image();i.src=s;return i.decode().then(()=>i)};
  const [sky,city,...P]=await Promise.all([im("bg/sky-m.webp"),im("bg/city-m.webp"),...pics.map(c=>im(`ents/big/${c.id}.webp`)),...["800 90px Tektur","600 40px Tektur","400 38px Onest","600 38px Onest"].map(f=>document.fonts.load(f,"Сущность"))]);
  x.fillStyle="#070512";x.fillRect(0,0,W,H);
  for(const i of [sky,city]){const s=Math.max(W/i.width,H/i.height),w=i.width*s,h=i.height*s;x.drawImage(i,(W-w)/2,H-h,w,h)}
  const g=x.createLinearGradient(0,0,0,H);shade.forEach(([a,b])=>g.addColorStop(a,`rgba(7,5,18,${b})`));x.fillStyle=g;x.fillRect(0,0,W,H);if(spot)spot(x);x.textAlign="center";
  return{x,P:P.slice(0,pics.length),
    // строка, которая сама уменьшается, если не помещается
    fit(t,y,font,px,w,col,X=W/2){do{x.font=font.replace("$",px);px-=3}while(x.measureText(t).width>w);x.fillStyle=col;x.fillText(t,X,y)},
    call(t,y){const b=760;x.beginPath();x.moveTo(W/2-b/2,y);x.lineTo(W/2+b/2-26,y);x.lineTo(W/2+b/2,y+26);x.lineTo(W/2+b/2,y+104);x.lineTo(W/2-b/2+26,y+104);x.lineTo(W/2-b/2,y+78);x.closePath();x.fillStyle="#d7ff3e";x.fill();x.fillStyle="#0c0922";x.font="800 44px Tektur";x.fillText(t,W/2,y+68);x.fillStyle="#d9d3f3";x.font="600 32px Onest";x.fillText(SITEURL,W/2,y+156)},
    blob:()=>new Promise((ok,no)=>k.toBlob(b=>b?ok(b):no(new Error("blob")),"image/jpeg",.92))};
}
async function storyBlob(c,p,z){
  const W=1080,K=await canvasOf(W,1920,[[0,.55],[.16,.35],[.42,.1],[.58,.72],[1,.94]],[c],x=>{const g=x.createRadialGradient(W/2,720,60,W/2,720,520);g.addColorStop(0,"rgba(7,5,22,.9)");g.addColorStop(.55,c.col+"40");g.addColorStop(1,c.col+"00");x.fillStyle=g;x.fillRect(0,180,W,1080)}),{x,fit}=K,r=Rare.of(z);
  fit("Во мне живёт",250,"600 $px Tektur",46,940,"#d9d3f3");x.drawImage(K.P[0],W/2-450,280,900,900);
  x.shadowColor="#070512";x.shadowBlur=30;fit(c.n,1262,"800 $px Tektur",136,940,"#fff");x.shadowBlur=0;
  fit(r.lvl?`Совпадение ${p}%. Таких характеров 1 из ${r.n}`:`Стихия: ${elOf(c)[1]}. Совпадение ${p}%`,1334,"600 $px Tektur",40,940,elOf(c)[2]);
  const lines=[];x.font="400 40px Onest";let l="";for(const w of c.d.split(" ")){if(l&&x.measureText(l+w).width>860){lines.push(l.trim());l=""}l+=w+" "}lines.push(l.trim());
  x.fillStyle="#f4f1ff";lines.slice(0,3).forEach((t,i)=>x.fillText(t,W/2,1404+i*52));
  // две самые яркие черты
  let y=1404+Math.min(3,lines.length)*52+24;
  for(const i of strong(z).slice(0,2)){const v=pos(z[i]*15.5)/100,X=130,L=W-260;x.font="600 32px Onest";x.textAlign="left";x.fillStyle=v<.5?"#fff":"#9d93c4";x.fillText(TRAITS[i][1],X,y);x.textAlign="right";x.fillStyle=v>.5?"#fff":"#9d93c4";x.fillText(TRAITS[i][2],X+L,y);
    x.fillStyle="#2b2156";x.fillRect(X,y+18,L,9);x.fillStyle=c.col;x.fillRect(X+L*Math.min(.5,v),y+18,L*Math.abs(v-.5),9);x.fillRect(X+L*v-11,y+9,22,27);y+=78}
  x.textAlign="center";K.call("А кто живёт в тебе?",1690);return K.blob();
}
// афиша: вся компания на одной картинке
async function posterBlob(id,ms,fit){
  const W=1080,H=1500,n=ms.length,rows=n<4?[n]:n<7?[Math.ceil(n/2),n>>1]:n<10?[Math.ceil(n/3),Math.ceil((n-Math.ceil(n/3))/2),n-Math.ceil(n/3)-Math.ceil((n-Math.ceil(n/3))/2)]:[3,4,3],K=await canvasOf(W,H,[[0,.8],[.2,.4],[.6,.45],[1,.95]],ms.map(ent)),{x}=K;
  K.fit(Team.name(id)||"Наша компания",110,"600 $px Tektur",44,940,"#d9d3f3");x.shadowColor="#070512";x.shadowBlur=26;K.fit(fit.top[0],206,"800 $px Tektur",92,980,"#d7ff3e");x.shadowBlur=0;
  const h=940/rows.length,s=Math.min(h-78,W/Math.max(...rows)*1.02,430);let i=0;
  rows.forEach((k,r)=>{for(let q=0;q<k;q++,i++){const X=W*(q+.5)/k*(k<3?.72:.94)+W*(k<3?.14:.03),Y=256+r*h+(h-s-70)/2;x.drawImage(K.P[i],X-s/2,Y,s,s);x.shadowColor="#070512";x.shadowBlur=14;K.fit(who(ms[i]),Y+s+30,"700 $px Onest",36,W/k-24,"#fff",X);K.fit(ent(ms[i]).n,Y+s+66,"400 $px Onest",28,W/k-24,ent(ms[i]).col,X);x.shadowBlur=0}});
  K.fit(`Связь ${fit.total}%. А кто живёт в тебе?`,1248,"600 $px Tektur",40,940,"#fff");K.call("Пройди тест",1300);return K.blob();
}
// показать картинку, скачать её или сразу отправить
function picSheet(title,job,name,alt){
  const say=el("p",{className:"ok mid","aria-live":"polite"},"Рисую…"),box=el("div",{className:"story"}),s=sheet(title,box,say);if(!s)return;
  job().then(b=>{
    if(!s.m.isConnected)return;const url=URL.createObjectURL(b),file=new File([b],name,{type:"image/jpeg"}),can=TOUCH&&navigator.canShare&&navigator.canShare({files:[file]});
    const save=()=>{const a=el("a",{href:url,download:name});document.body.append(a);a.click();a.remove();say.textContent="Картинка сохранена. Добавь к ней ссылку на бот."};
    const i=el("img",{src:url,alt});box.replaceChildren(i);say.textContent=TOUCH?"Картинку можно и просто зажать пальцем, чтобы сохранить.":"";
    s.body.append(el("div",{className:"row"},can?btn("btn main","Отправить",()=>navigator.share({files:[file]}).catch(e=>{if(e&&e.name!=="AbortError")save()})):null,btn(can?"btn":"btn main","Скачать картинку",save)));
  }).catch(()=>{say.textContent="Не получилось нарисовать. Проверь интернет и попробуй ещё раз."});
}
const openStory=(c,p,z)=>picSheet("Картинка для сторис",()=>storyBlob(c,p,z),"moya-sushchnost.jpg",`Моя сущность: ${c.n}, совпадение ${p}%`);
// значок в углу: сделать картинку для сторис
function storyBtn(c,p,z){
  const b=btn("storyb","",()=>openStory(c,p,z));b.setAttribute("aria-label","Картинка для сторис");
  b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" stroke-dasharray="11.500 4.800"/><path d="M16 10v12M10 16h12"/></svg><span>Сторис</span>';return b;
}
// ——— рисунки для вопросов с картинками ———
const ART={
 weather:[
  '<circle cx="60" cy="38" r="15" fill="#ffd45e"/><path d="M60 8v9M60 59v9M30 38h9M81 38h9M39 17l6 6M75 53l6 6M81 17l-6 6M45 53l-6 6" stroke="#ffd45e" stroke-width="4"/>',
  '<path d="M30 52a13 13 0 0 1 2-26 20 20 0 0 1 38-3 15 15 0 0 1 18 29z" fill="#8f97b8"/><path d="M50 62a9 9 0 0 1 1-18 14 14 0 0 1 26-2 10 10 0 0 1 12 20z" fill="#b9c0dc"/>',
  '<path d="M34 40a12 12 0 0 1 2-24 19 19 0 0 1 36-3 14 14 0 0 1 16 27z" fill="#6f9fe8"/><path d="M42 49l-4 11M57 49l-6 17M72 49l-4 11M85 47l-4 11" stroke="#56e4ff" stroke-width="4"/>',
  '<path d="M34 38a12 12 0 0 1 2-24 19 19 0 0 1 36-3 14 14 0 0 1 16 27z" fill="#6a58b8"/><path d="M62 32L48 54h11l-5 18 20-25H62l7-15z" fill="#d7ff3e"/>',
  '<path d="M22 20h50M84 20h14M16 34h22M50 34h52M26 48h58M96 48h8M18 62h30M60 62h36" stroke="#a9a2cf" stroke-width="5"/>',
  '<path d="M16 28h52a10 10 0 1 0-10-10M16 42h78a10 10 0 1 1-10 10M16 56h40a8 8 0 1 1-8 8" fill="none" stroke="#7fdcae" stroke-width="5"/>'],
 place:[
  '<path d="M60 14c3 14 17 18 17 34a17 17 0 0 1-34 0c0-8 5-12 8-18 3 3 4 5 5 8 5-7 5-15 4-24z" fill="#ff8a3c"/><path d="M60 40c2 7 8 9 8 16a8 8 0 0 1-16 0c0-6 6-9 8-16z" fill="#ffd45e"/><path d="M38 70l44-8M38 62l44 8" stroke="#a5673c" stroke-width="5"/><circle cx="20" cy="50" r="6" fill="#ff4c9a"/><path d="M11 72c0-18 18-18 18 0z" fill="#ff4c9a"/><circle cx="100" cy="50" r="6" fill="#56e4ff"/><path d="M91 72c0-18 18-18 18 0z" fill="#56e4ff"/>',
  '<circle cx="84" cy="24" r="11" fill="#ffd9a0"/><path d="M8 44h104" stroke="#56e4ff" stroke-width="4"/><path d="M20 53h30M62 53h38" stroke="#2b6fd6" stroke-width="4"/><path d="M0 76c30-18 80-18 120 0z" fill="#d9b98a"/>',
  '<path d="M60 4L28 70h64z" fill="#ff4c9a" opacity=".35"/><path d="M14 70h92" stroke="#ff4c9a" stroke-width="6"/><circle cx="60" cy="34" r="7" fill="#fff"/><path d="M49 67c0-30 22-30 22 0z" fill="#fff"/><path d="M8 4c8 20 4 44 0 66M112 4c-8 20-4 44 0 66" stroke="#8a5bff" stroke-width="7" fill="none"/>',
  '<path d="M60 0v14M46 26a14 12 0 0 1 28 0z" stroke="#ffd45e" stroke-width="3" fill="#ffd45e"/><path d="M44 28L24 60h72L76 28z" fill="#ffd45e" opacity=".2"/><path d="M20 62h80" stroke="#c79a63" stroke-width="6"/><path d="M38 46h14v13H38zM68 46h14v13H68z" fill="#d7ff3e"/><path d="M52 50h5v5h-5M68 50h-5v5h5" stroke="#d7ff3e" stroke-width="2.500" fill="none"/>',
  '<path d="M18 14h10v48H18z" fill="#ff4c9a"/><path d="M31 22h12v40H31z" fill="#56e4ff"/><path d="M46 10h9v52h-9z" fill="#d7ff3e"/><path d="M58 26h13v36H58z" fill="#8a5bff"/><path d="M76 20l9-3 13 43-9 3z" fill="#ff9f2e"/><path d="M10 65h100" stroke="#c79a63" stroke-width="6"/>',
  '<circle cx="62" cy="36" r="20" fill="#8a5bff"/><path d="M45 27c12 4 24 4 35 0M43 40c14 4 26 4 38 0" stroke="#c063ff" stroke-width="4" fill="none"/><path d="M34 50c-18 10-22 6-14-2 14-13 50-30 76-34 16-2 14 4-6 18" stroke="#ffd45e" stroke-width="4" fill="none"/><circle cx="22" cy="16" r="2.500" fill="#fff"/><circle cx="100" cy="58" r="3" fill="#fff"/><circle cx="38" cy="8" r="2" fill="#fff"/>'],
 line:[
  '<path d="M12 38h96" stroke="#d7ff3e" stroke-width="5"/>',
  '<path d="M10 44c20-2 24-28 48-28s34 40 8 42-34-36-8-38 44 26 16 38-46-14-30-32 44 0 38 18 10 6 28-2" fill="none" stroke="#ff4c9a" stroke-width="4"/>',
  '<path d="M10 38c12-24 24-24 34 0s22 24 33 0 22-24 33 0" fill="none" stroke="#56e4ff" stroke-width="5"/>',
  '<path d="M10 58l18-40 14 34 18-42 14 46 16-36 18 32" fill="none" stroke="#ff9f2e" stroke-width="5"/>',
  '<path d="M61 40c-3-5 5-9 10-4s2 16-8 17-20-10-16-21 20-17 32-8 14 28 4 37-26 11-38 5-20-18-34-14" fill="none" stroke="#c39bff" stroke-width="4.500"/>',
  '<path d="M10 26h16M36 44h10M54 20l12 8M78 52h22M92 22h10M22 58l12-6M62 60h6M70 38l8-4" stroke="#a9a2cf" stroke-width="5"/>']
};
// ——— своя база: Firebase Realtime Database, обычными запросами без чужих библиотек ———
// Компанию читает тот, кто знает её номер. Менять запись может только тот, кто её создал: это проверяют правила базы (rules.json).
// Статистика и ответы друзей входа не требуют: счётчик можно только увеличить на единицу, а занятое место переписать нельзя.
const Cloud=(()=>{
  const K="aew_id",go=async(u,o={})=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{return await fetch(u,{...o,cache:"no-store",signal:c.signal})}finally{clearTimeout(t)}};
  const url=(...p)=>`${FB.url}/${p.join("/")}.json`;
  async function ask(u,o){const r=await go(u,o);if(!r.ok)throw Object.assign(new Error("cloud "+r.status),{no:r.status===401||r.status===403});return r.status===204?null:r.json()}
  const keep=(t,u,r,s)=>{const d={t,u,r,e:Date.now()+(+s-120)*1e3};mem.set(K,d);return d};
  // незаметный вход: у каждого браузера свой номер, имени и почты в нём нет
  async function sign(){
    const d=mem.get(K,null);if(d&&d.t&&d.e>Date.now())return d;
    if(d&&d.r){const r=await go(FB.again,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:"grant_type=refresh_token&refresh_token="+encodeURIComponent(d.r)});if(r.ok){const j=await r.json();return keep(j.id_token,j.user_id,j.refresh_token,j.expires_in)}if(r.status!==400&&r.status!==403)throw new Error("auth "+r.status)}
    const r=await go(FB.sign,{method:"POST",headers:{"content-type":"application/json"},body:'{"returnSecureToken":true}'});
    if(!r.ok)throw Object.assign(new Error("auth "+r.status),{crowd:r.status===429||/TOO_MANY|QUOTA/.test(await r.text().catch(()=>""))}); // из одной сети за час входит не больше ста новых браузеров
    const j=await r.json();return keep(j.idToken,j.localId,j.refreshToken,j.expiresIn);
  }
  const auth=()=>navigator.locks?navigator.locks.request(K,sign):sign();
  const team=async id=>await ask(url(FB.teams,id))||{};
  // true: записано, false: место занято другим
  async function put(id,s,v){
    for(let a=0;a<2;a++){
      const k=await auth();
      try{await ask(url(FB.teams,id,"s"+s)+"?print=silent&auth="+k.t,{method:v?"PUT":"DELETE",body:v?JSON.stringify({...v,o:k.u}):undefined});return true}catch(e){if(!e.no)throw e}
      const x=(await team(id))["s"+s];if(x&&x.o!==k.u)return false;mem.set(K,{...k,e:0}); // ключ мог устареть: берём новый
    }
    throw new Error("cloud auth");
  }
  // счётчики: всё, что нужно прибавить, уходит одним запросом
  const add=(keys,log)=>ask(url(FB.stats)+"?print=silent",{method:"PATCH",body:JSON.stringify({...Object.fromEntries(keys.map(k=>["n/"+k,{".sv":{increment:1}}])),...(log?{["log/"+code(12)]:{...log,t:{".sv":"timestamp"}}}:{})})});
  const sums=()=>ask(url(FB.stats,"n")),last=n=>ask(url(FB.stats,"log")+`?orderBy="t"&limitToLast=${n}`);
  // ответы друзей: место занимают один раз
  const looks=async id=>await ask(url(FB.looks,id))||{};
  const look=async(id,s,v)=>{try{await ask(url(FB.looks,id,"s"+s)+"?print=silent",{method:"PUT",body:JSON.stringify(v)});return true}catch(e){if(e.no)return false;throw e}};
  // запись от своего номера: путь может его содержать
  const mine=async(path,v,once)=>{for(let a=once?1:0;;a++){const k=await auth(),p=typeof path==="function"?path(k.u):path,b=typeof v==="function"?v(k.u):v;try{return await ask(url(...p)+"?print=silent&auth="+k.t,{method:b===null?"DELETE":"PUT",body:b===null?undefined:JSON.stringify(b)})}catch(e){if(!e.no||a)throw e;mem.set(K,{...k,e:0})}}};
  const now={".sv":"timestamp"},key=()=>Date.now().toString(36).padStart(8,"0").slice(-8)+code(4); // начинается со времени, поэтому свежее всегда в конце
  // жизнь компании: l вопросы, a ответы, m истории, h «помню», k наборы «насколько ты меня знаешь», v итоги вечеров, e вечер, который идёт. Писать может только тот, у кого здесь есть место
  const part=async(id,p,n)=>await ask(url(FB.play,id,p)+`?orderBy="$key"&limitToLast=${n}`)||{},act=(id,path,v,once)=>mine([FB.play,id,...path],v,once);
  const answer=(id,k,slot,v)=>act(id,["a",k,"s"+slot],v),note=async(id,v,old)=>{const k=old||key();await act(id,["l",k],{...v,t:now});return k};
  // наборы вопросов о себе: q сам набор, g ответы друзей, у каждого браузера одна попытка
  const quiz=id=>ask(url(FB.quiz,id)),putQuiz=(id,v)=>mine([FB.quiz,id,"q"],u=>({...v,o:u,t:now})),guess=(id,v)=>mine(u=>[FB.quiz,id,"g",u],{...v,t:now});
  // живая связь: база сама присылает изменения. Если не вышло, спрашиваем её раз в полторы секунды
  function watch(path,on){
    let T=null,es=null,dead=false,t=0;const u=url(...path);
    const set=(p,d)=>{const K=p.split("/").filter(Boolean);if(!K.length){T=d;return}if(!T||typeof T!=="object")T={};let o=T;K.slice(0,-1).forEach(k=>o=o[k]&&typeof o[k]==="object"?o[k]:o[k]={});if(d===null)delete o[K[K.length-1]];else o[K[K.length-1]]=d};
    const poll=async()=>{if(dead)return;try{const d=await ask(u);if(dead)return;T=d;on(T,true)}catch(e){on(T,false)}t=setTimeout(poll,1500)};
    const slow=()=>{if(es){es.close();es=null}if(!dead&&!t)poll()};
    try{es=new EventSource(u);const f=many=>e=>{if(dead)return;const m=JSON.parse(e.data);if(!m)return;many?Object.entries(m.data).forEach(([k,d])=>set(m.path+"/"+k,d)):set(m.path,m.data);on(T,true)};es.addEventListener("put",f(false));es.addEventListener("patch",f(true));es.addEventListener("cancel",slow);let n=0;es.onopen=()=>n=0;es.onerror=()=>{on(T,false);if(++n>2||es&&es.readyState===2)slow()}}catch(e){slow()}
    return()=>{dead=true;clearTimeout(t);if(es)es.close()};
  }
  // связь бывает неровной: одна тихая повторная попытка
  const safe=async f=>{try{return await f()}catch(e){if(e.crowd)throw e;await wait(700+Math.random()*600);return f()}};
  const trouble=e=>e&&e.crowd?"Слишком много новых людей из одной сети сразу. Подожди пару минут или включи мобильный интернет.":"Нет связи с базой. Нажми ещё раз через несколько секунд.";
  return{part,act,now,key,quiz,putQuiz,guess,watch,answer,note,team,put,add,sums,last,looks,look,safe,trouble,uid:()=>(mem.get(K,null)||{}).u||null};
})();
// ——— статистика: только числа, без имён ———
const Stats=(()=>{
  const sum=o=>Object.values(o).reduce((a,b)=>a+b,0),mine=()=>mem.get("aew_mine",[]),none=()=>{const o={};for(const k in WAS)o[k]=typeof WAS[k]==="object"?{...WAS[k]}:WAS[k];return{...o,log:[]}};
  const cached=()=>mem.get("aew_stats",null)||none();
  const send=(id,p)=>Cloud.safe(()=>Cloud.add(["done","e/"+id,"p/p"+p],{c:id,p}));
  function visit(){
    // результат, который не ушёл из-за связи, отправляем при следующем входе
    const due=mem.get("aew_due",null);if(due){mem.set("aew_due",null);send(...due).catch(()=>mem.set("aew_due",due))}
    try{if(sessionStorage.getItem("aew_v"))return;sessionStorage.setItem("aew_v","1")}catch(e){return}
    Cloud.add(["visits"]).catch(()=>{});
  }
  async function record(c,p){mem.set("aew_mine",[{id:c.id,p,ts:Date.now()},...mine()].slice(0,300));try{await send(c.id,p)}catch(e){mem.set("aew_due",[c.id,p])}}
  // к тому, что накопилось до релиза, прибавляем счётчики базы
  async function load(){
    const [n,l]=await Promise.all([Cloud.safe(Cloud.sums),Cloud.last(8).catch(()=>null)]),d=none();
    for(const k in n||{})if(typeof n[k]==="object")for(const q in n[k])d[k][q]=(d[k][q]||0)+n[k][q];else d[k]=(d[k]||0)+n[k];
    d.log=Object.values(l||{}).filter(x=>CHARS.some(c=>c.id===x.c)).sort((a,b)=>b.t-a.t);
    mem.set("aew_stats",d);return d;
  }
  // сколько раз сущность уже проявлялась. Свои прохождения не считаем: интересно, кто ещё такой
  function here(c,d){
    const all=sum(d.e),me=mine().filter(r=>r.id===c.id).length,k=(d.e[c.id]||0)-me;
    return all<30?"":k<1?`Кроме тебя, «${c.n}» здесь пока никому не выпадала.`:`«${c.n}» здесь выпала ещё ${k} ${plural(k,"раз","раза","раз")} из ${all}.`;
  }
  return{visit,record,load,cached,here,mine};
})();
const nf=n=>Number(n||0).toLocaleString("ru-RU");
const ago=ts=>{const s=Math.max(0,(Date.now()-ts)/1000);return s<90?"только что":s<3600?Math.round(s/60)+" мин назад":s<86400?Math.round(s/3600)+" ч назад":Math.round(s/86400)+" дн назад"};
// чем люди отличаются друг от друга: номер оси, левая сторона, правая сторона
const CROWD=[[5,"Общительные","Тихие"],[8,"Сумеречные","Светлые"],[9,"Тревожные","Спокойные"],[6,"Хаос","Порядок"],[1,"Колючие","Тёплые"],[4,"Чутьё","Расчёт"]];
function openStats(){
  const w=sheet("Кто сюда приходит");if(!w)return;
  let all=false;const l=myLast(),me=l&&byId(l.id);
  const h=(t,s)=>el("h3",{className:"doorh"},t,s?el("small",{},s):null),tile=(v,t)=>el("div",{},el("b",{},nf(v)),t);
  const row=(c,n,max,end,log)=>el("div",{className:log?"srow log":"srow",style:`--k:${c.col}`},pic(c),el("span",{},c.n),el("i",{style:`--v:${max?Math.max(2,n/max*100):0}%`}),el("span",{},end));
  const draw=d=>{
    const s=CHARS.map(c=>[c,d.e[c.id]||0]).sort((a,b)=>b[1]-a[1]),sum=s.reduce((a,x)=>a+x[1],0),been=s.filter(x=>x[1]),none=s.filter(x=>!x[1]).map(x=>x[0]),part=n=>sum?Math.round(n/sum*100):0,times=n=>`${n} ${plural(n,"раз","раза","раз")}`,open=isOpen();
    const sides=CROWD.map(([i,a,b])=>{const v=part(been.reduce((q,[c,n])=>q+n*(c.s[i]<0?1:c.s[i]>0?0:.5),0)),my=l?l.z[i]<0?0:1:-1,side=(k,t,p)=>el("span",{className:my===k?"my":""},el("b",{},p+"%"),my===k?t+", и ты":t);return el("div",{className:"vs2"},side(0,a,v),side(1,b,100-v),el("i",{style:`--v:${v}%`}))});
    const E=ELS.map(e=>[e,been.reduce((q,[c,n])=>q+(c.el===e[0]?n:0),0)]).sort((a,b)=>b[1]-a[1]),els=E.map(([e,n])=>{const g=el("div",{className:"srow el"+(me&&me.el===e[0]?" my":""),style:`--k:${e[2]}`});g.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPH[e[0]]}"/></svg>`;g.append(el("span",{},e[1]),el("i",{style:`--v:${Math.max(2,n/E[0][1]*100)}%`}),el("span",{},part(n)+"%"));return g});
    // с кем из тех, кто здесь был, легко, а с кем трудно
    // у каждой сущности берём восемь разных людей: характеры внутри одной сущности тоже отличаются
    const mate=(c,i)=>{const h=CHARS.indexOf(c),z=c.s.map((x,k)=>{const q=mixOf(`${c.id}${i}.${k}`)%1000/1000+mixOf(`${i}${c.id}-${k}`)%1000/1000+mixOf(`${k}~${c.id}${i}`)%1000/1000-1.5;return lim((x*.85+q*.9)*.59,-3,3)});return pairFit({uid:1,h:CHARS.indexOf(me),z:l.z},{uid:2,h,z}).total};
    const F=me?been.map(([c,n])=>{const V=[...Array(8)].map((_,i)=>mate(c,i));return{c,n,V,v:Math.round(V.reduce((a,b)=>a+b,0)/8)}}).sort((a,b)=>b.v-a.v):[],share=f=>part(F.reduce((q,x)=>q+x.n*x.V.filter(f).length/8,0));
    const r=me&&Rare.of(l.z);
    const tiles=el("div",{className:"tiles"},tile(d.done,plural(d.done,"человек прошёл тест","человека прошли тест","человек прошли тест")),tile(been.length,`из ${CHARS.length} сущностей уже проявились`),d.c.crews?tile(d.c.crews,plural(d.c.crews,"компания собралась","компании собрались","компаний собралось")):null,d.c.asks?tile(d.c.asks,plural(d.c.asks,"вопрос задали друг о друге","вопроса задали друг о друге","вопросов задали друг о друге")):null,d.c.guess?tile(d.c.guess,plural(d.c.guess,"раз друзья угадывали друг друга","раза друзья угадывали друг друга","раз друзья угадывали друг друга")):null,d.c.eve?tile(d.c.eve,plural(d.c.eve,"вечер сыграли вместе","вечера сыграли вместе","вечеров сыграли вместе")):null);
    w.body.replaceChildren(...[el("p",{},open?"Какие люди проходят этот тест и где среди них ты.":"Какие люди проходят этот тест. Пройди его, и увидишь, где среди них ты."),tiles,
      ...(F.length?[h("Ты среди них"),el("div",{className:"facts"},
        el("div",{style:`--k:${me.col}`},el("b",{},r.lvl?`${r.head}: 1 из ${r.n}`:r.head),el("p",{},`${r.say} ${Stats.here(me,d)}`)),
        el("div",{style:"--k:var(--acid)"},el("b",{},`Легко поладить: ${share(v=>v>=65)} из 100`),el("p",{},`Ближе всего тебе «${F[0].c.n}»: обычно около ${F[0].v}%. Здесь такая сущность выпадала ${times(F[0].n)}.`)),
        el("div",{style:"--k:var(--pink)"},el("b",{},share(v=>v<25)?`Придётся притираться: ${share(v=>v<25)} из 100`:"Почти со всеми просто"),el("p",{},`Труднее всего с сущностью «${F[F.length-1].c.n}»: обычно около ${F[F.length-1].v}%.`)))]:[]),
      ...(sum?[h("Кого здесь больше"),...sides,h("Какая стихия впереди"),...els]:[]),
      ...(open?[been.length?h("Проявляются чаще всего"):null,...been.slice(0,5).map(([c,n])=>row(c,n,s[0][1],times(n))),
        none.length?h(`Ещё ни разу не проявились: ${none.length}`,"Может, кто-то из них живёт в твоём друге."):null,none.length?el("div",{className:"nobody"},none.map(c=>{const b=btn("","",()=>open3D(c,none));b.setAttribute("aria-label",c.n);b.append(pic(c));return b})):null,
        none.length?el("div",{className:"row"},btn("btn sky","Позвать друзей",()=>{w.close();Run.leave();callFriends()})):null,
        el("details",{open:all,ontoggle:e=>{all=e.target.open}},el("summary",{},"Все, кто проявлялся"),el("div",{},been.map(([c,n])=>row(c,n,s[0][1],times(n))))),
        ...(d.log.length?[h("Недавно"),...d.log.map(r=>row(byId(r.c),0,1,ago(r.t),true))]:[]),
        ...(Stats.mine().length>1?[h("Твои прохождения"),...Stats.mine().slice(0,5).map(r=>{const c=byId(r.id);return c&&row(c,0,1,`${r.p}%, ${ago(r.ts)}`,true)})]:[])]
      :[el("p",{style:"margin-top:20px"},"Имена сущностей открою после теста, чтобы было честно."),el("div",{className:"row"},btn("btn main","Пройти тест",()=>{w.close();openMe()}))]),
      el("p",{className:"note",style:"margin-top:20px"},`Посчитано по ${sum} ${plural(sum,"результату","результатам","результатам")}, без имён. Редкость взята из расчёта, а не из опроса.`)].filter(Boolean));
  };
  draw(Stats.cached());
  Stats.load().then(d=>w.m.isConnected&&draw(d)).catch(()=>{if(w.m.isConnected)w.body.append(el("p",{className:"note"},"Свежие цифры сейчас не загрузились. На тест это не влияет."))});
}
const PCTQ={"friend":[48.371,61.873,64.269,65.91,67.255,68.411,69.475,70.414,71.329,72.184,73.011,73.868,74.707,75.571,76.469,77.446,78.569,79.819,81.395,83.575,96.236],"love":[4.369,6.807,7.223,7.511,7.726,7.906,8.063,8.211,8.347,8.479,8.608,8.736,8.859,8.993,9.128,9.271,9.421,9.599,9.822,10.151,11.891],"flat":[2.48,4.254,4.65,4.921,5.14,5.332,5.504,5.66,5.812,5.954,6.088,6.224,6.356,6.49,6.627,6.772,6.925,7.095,7.308,7.615,8.969],"work":[3.099,5.116,5.459,5.68,5.858,6.019,6.168,6.308,6.44,6.578,6.715,6.848,6.976,7.104,7.23,7.367,7.511,7.673,7.87,8.15,9.598]};
const SCENEK={"walk":[[0.613,0.096],[0.621,0.085],[0.639,0.076],[0.645,0.069],[0.656,0.066],[0.665,0.06],[0.666,0.058],[0.673,0.053],[0.678,0.052]],"trip":[[0.577,0.098],[0.609,0.087],[0.627,0.079],[0.645,0.073],[0.657,0.065],[0.665,0.061],[0.678,0.058],[0.684,0.055],[0.69,0.051]],"party":[[0.531,0.128],[0.566,0.119],[0.598,0.106],[0.622,0.096],[0.637,0.091],[0.652,0.084],[0.669,0.076],[0.675,0.075],[0.684,0.069]],"flat":[[0.685,0.09],[0.657,0.083],[0.636,0.076],[0.626,0.075],[0.614,0.07],[0.606,0.066],[0.597,0.067],[0.591,0.063],[0.588,0.061]],"zombie":[[0.508,0.102],[0.55,0.091],[0.576,0.084],[0.592,0.076],[0.597,0.069],[0.602,0.067],[0.605,0.063],[0.609,0.061],[0.61,0.058]],"biz":[[0.522,0.121],[0.558,0.106],[0.585,0.09],[0.598,0.08],[0.604,0.075],[0.606,0.068],[0.606,0.066],[0.606,0.064],[0.602,0.061]],"lift":[[0.515,0.13],[0.538,0.117],[0.556,0.107],[0.567,0.102],[0.584,0.092],[0.59,0.089],[0.597,0.084],[0.608,0.08],[0.613,0.075]],"camp":[[0.562,0.087],[0.59,0.077],[0.605,0.068],[0.622,0.062],[0.632,0.058],[0.64,0.052],[0.65,0.049],[0.655,0.047],[0.66,0.043]],"quest":[[0.551,0.102],[0.598,0.093],[0.626,0.088],[0.644,0.084],[0.654,0.077],[0.655,0.075],[0.658,0.076],[0.66,0.072],[0.658,0.074]],"cook":[[0.6,0.081],[0.625,0.084],[0.638,0.086],[0.647,0.088],[0.651,0.09],[0.648,0.092],[0.645,0.092],[0.646,0.093],[0.639,0.093]],"ikea":[[0.628,0.094],[0.635,0.088],[0.642,0.083],[0.64,0.081],[0.637,0.08],[0.631,0.079],[0.628,0.078],[0.62,0.077],[0.613,0.077]],"heist":[[0.521,0.112],[0.562,0.103],[0.592,0.09],[0.602,0.084],[0.611,0.081],[0.616,0.077],[0.614,0.077],[0.614,0.075],[0.612,0.074]],"island":[[0.519,0.08],[0.554,0.069],[0.579,0.062],[0.592,0.058],[0.61,0.052],[0.62,0.05],[0.628,0.046],[0.632,0.043],[0.64,0.042]],"wedding":[[0.553,0.114],[0.578,0.098],[0.595,0.088],[0.612,0.083],[0.624,0.075],[0.632,0.071],[0.645,0.066],[0.646,0.061],[0.654,0.06]],"band":[[0.593,0.116],[0.614,0.103],[0.636,0.096],[0.644,0.091],[0.646,0.091],[0.647,0.088],[0.646,0.089],[0.642,0.087],[0.635,0.083]],"mystery":[[0.464,0.097],[0.545,0.091],[0.59,0.083],[0.624,0.077],[0.655,0.074],[0.675,0.067],[0.692,0.067],[0.709,0.063],[0.721,0.057]],"cat":[[0.599,0.14],[0.612,0.126],[0.623,0.115],[0.627,0.109],[0.632,0.107],[0.637,0.1],[0.638,0.096],[0.634,0.092],[0.636,0.086]],"reality":[[0.522,0.099],[0.542,0.088],[0.555,0.077],[0.563,0.069],[0.566,0.061],[0.565,0.057],[0.566,0.053],[0.562,0.051],[0.562,0.05]],"space":[[0.547,0.111],[0.567,0.097],[0.586,0.084],[0.596,0.078],[0.608,0.069],[0.614,0.063],[0.62,0.059],[0.626,0.055],[0.629,0.053]],"marathon":[[0.61,0.095],[0.617,0.083],[0.619,0.076],[0.625,0.07],[0.625,0.062],[0.629,0.058],[0.63,0.052],[0.634,0.05],[0.635,0.046]],"tv":[[0.503,0.11],[0.568,0.104],[0.609,0.103],[0.632,0.102],[0.646,0.099],[0.658,0.097],[0.664,0.094],[0.668,0.096],[0.668,0.092]],"museum":[[0.536,0.107],[0.578,0.097],[0.604,0.088],[0.626,0.085],[0.643,0.08],[0.656,0.073],[0.668,0.07],[0.68,0.066],[0.684,0.063]],"repair":[[0.602,0.095],[0.602,0.083],[0.6,0.071],[0.605,0.064],[0.607,0.058],[0.609,0.055],[0.61,0.051],[0.612,0.047],[0.612,0.046]],"auction":[[0.492,0.114],[0.554,0.108],[0.595,0.098],[0.619,0.091],[0.637,0.089],[0.649,0.087],[0.668,0.082],[0.673,0.08],[0.676,0.075]],"snow":[[0.492,0.121],[0.534,0.108],[0.563,0.097],[0.582,0.093],[0.601,0.085],[0.612,0.079],[0.624,0.075],[0.635,0.069],[0.641,0.067]],"exam":[[0.548,0.118],[0.573,0.1],[0.591,0.088],[0.603,0.077],[0.613,0.074],[0.621,0.065],[0.629,0.061],[0.635,0.057],[0.642,0.056]]};
const PARTM={"friend":{"m":[-2.462,-2.144,-2.833,-2.283,-2.079,-2.288,4.233,4.235,3.949,4.235,4.256,4.327],"w":[2.787,2.565,3.2,2.823,2.549,2.739,1.853,1.885,1.787,1.993,1.645,1.757],"k":4.293},"love":{"m":[2.155,1.068,0.78,1.34,1.069,0.765,0.723,0.682],"w":[0.633,0.286,0.209,0.487,0.335,0.219,0.209,0.234],"k":27.349},"flat":{"m":[1.968,1.34,0.765,0.801,0.684,0.501],"w":[0.75,0.487,0.219,0.214,0.234,0.161],"k":27.48},"work":{"m":[1.017,0.941,0.779,0.767,1.027,0.765,1.381],"w":[0.508,0.456,0.344,0.222,0.351,0.219,0.308],"k":29.811}};
// ——— редкость характера: как часто сильные черты человека уживаются вместе ———
// Берём шесть тысяч придуманных людей, у которых черты связаны так, как обычно бывает в жизни: тревога чаще ходит
// с тонкой кожей, чем со спокойствием. Потом смотрим, у скольких сильны все те же черты, что у тебя. Чем больше черт выделяется, тем реже сочетание.
const Rare=(()=>{
  const LINK=[[0,5,-.35],[0,9,-.15],[0,7,.2],[1,2,.35],[1,8,.25],[1,11,.25],[2,11,.3],[2,5,-.2],[3,0,.3],[3,6,.3],[3,4,.2],[4,6,.4],[4,10,-.2],[4,11,-.2],[5,7,-.35],[5,8,-.3],[6,7,-.25],[6,9,.1],[7,8,.35],[7,11,-.15],[8,9,.45],[9,11,-.5],[10,11,.3],[10,6,-.25],[0,6,-.1],[1,5,-.15],[8,11,-.2]];
  const NAME=[["неторопливость","скорость"],["колючесть","тепло"],["свобода","привязанность"],["нелюбовь к гонке","амбиции"],["чутьё","расчёт"],["общительность","любовь к тишине"],["хаос","порядок"],["серьёзность","лёгкость"],["сумеречный настрой","светлый настрой"],["тревога","спокойствие"],["здравый смысл","фантазия"],["толстая кожа","тонкая кожа"]];
  const HEAD=["Знакомый характер","Нечастый характер","Редкий характер","Очень редкий характер"];
  let people=null;
  const crowd=()=>{
    if(people)return people;
    const M=[...Array(N)].map((_,i)=>[...Array(N)].map((_,j)=>+(i===j))),L=M.map(r=>r.map(()=>0));LINK.forEach(([a,b,v])=>M[a][b]=M[b][a]=v);
    for(let i=0;i<N;i++)for(let j=0;j<=i;j++){let s=M[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];L[i][j]=i===j?Math.sqrt(s):s/L[j][j]}
    let seed=7;const rnd=()=>(seed=seed*48271%2147483647)/2147483647,bell=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(2*Math.PI*rnd());
    return people=[...Array(6000)].map(()=>{const e=L.map(bell);return L.map(r=>r.reduce((s,x,k)=>s+x*e[k],0))});
  };
  // n: один из скольких, lvl: насколько это редко, say: одна фраза почему
  function of(z){
    const q=Math.hypot(...z)/Math.sqrt(N)||1,v=z.map(x=>x/q),o=strong(v).filter((i,k)=>k<2||k<5&&Math.abs(v[i])>1.05),P=crowd(),
      n=P.length/Math.max(12,P.filter(p=>o.every(i=>p[i]*Math.sign(v[i])>=.05+.3*Math.min(2.4,Math.abs(v[i])))).length),
      lvl=n>=250?3:n>=100?2:n>=45?1:0,t=o.slice(0,3).map(i=>NAME[i][v[i]>0?1:0]),list=t.length>2?`${t[0]}, ${t[1]} и ${t[2]}`:t.join(" и "),big=list[0].toUpperCase()+list.slice(1);
    return{n:n>=500?500:Math.round(n/(n<50?5:n<200?10:50))*(n<50?5:n<200?10:50),lvl,head:HEAD[lvl],say:lvl>1?`${big} редко уживаются в одном человеке.`:lvl?`${big} вместе встречаются нечасто.`:"Похожих людей вокруг много, и своих найти легко."};
  }
  return{of};
})();
// под процентом: редкость и сколько таких уже было на боте
function rareBox(c,z){
  const r=Rare.of(z),here=el("span",{},Stats.here(c,Stats.cached()));
  Stats.load().then(d=>{if(here.isConnected)here.textContent=Stats.here(c,d)}).catch(()=>{});
  return el("div",{className:"rare l"+r.lvl},el("p",{},r.lvl?[el("b",{},`1 из ${r.n}`),el("span",{},r.head)]:el("span",{},r.head)),el("p",{className:"note"},r.say," ",here),btn("link","Кто ещё сюда приходит",openStats));
}
// ——— одна пара, четыре жизни: друзья, пара, соседи, работа ———
// Процент везде значит одно и то же: на сколько случайных пар из ста эти двое подходят друг другу лучше.
const nearZ=(a,b,i)=>1-Math.min(1,Math.abs(a.z[i]-b.z[i])/3),bothZ=(a,b,i)=>lim(((a.z[i]+b.z[i])/2+2)/4,0,1),topZ=(a,b,i)=>lim((Math.max(a.z[i],b.z[i])+1)/3,0,1);
const bossy=(a,b)=>1-lim(Math.min(sc(a,"A+W-"),sc(b,"A+W-"))/1.2,0,1),KIND={near:[nearZ,.75],both:[bothZ,.5],top:[topZ,.5],boss:[bossy,.9]};
// [вид, черта, вес, если это держит, если это ломает, что с этим делать]
const MODES={
 friend:{n:"Друзья"},
 love:{n:"Пара",c:"#ff4c9a",ask:"Если бы вы были парой",bond:["Зовите фотографа","Искрит как надо","Может выйти, если говорить","Красиво, но громко","Лучше останьтесь друзьями"],
  p:[["near",2,3,"Близости вам нужно поровну. Никто не догоняет и никто не убегает.","Одному нужно «напиши, как доедешь», другому нужен воздух. Из-за этого и будут главные ссоры.","Договоритесь, сколько часов тишины ещё не считается концом света."],
   ["both",1,2,"Вы оба умеете быть нежными и не стесняетесь этого.","Нежности мало у обоих. Любовь есть, но узнать о ней можно только из протокола.","Одно приятное слово в день вслух. Да, вслух."],
   ["both",11,1.5,"Вы замечаете, что с другим не так, раньше, чем он это скажет.","Намёки тут не работают. «Всё нормально» оба поймут буквально.","Говорите прямо, чего хотите. Угадывать никто не будет."],
   ["near",5,2,"Дома или в гости, вы хотите одного и того же.","Пятница: один уже в куртке, другой уже в пижаме.","Одна пятница в людях, следующая под пледом. Без торга."],
   ["near",7,1.5,"Шутите на одном языке. Это держит дольше, чем красота.","Один шутит в момент, когда другой говорит серьёзно. Потом тишина на два дня.","Кодовая фраза «сейчас без шуток». И она правда работает."],
   ["both",9,1.5,"Ссоры у вас короткие: никто не раздувает из них пожар.","Волнуетесь оба, поэтому любая мелочь за вечер вырастает до драмы.","После одиннадцати вечера ничего не выяснять. Утром половина исчезнет."],
   ["near",8,1,"Настроение у вас ходит парой.","Один радуется, другой видит, где это кончится. Оба немного раздражают друг друга.","Не чините настроение другого. Просто посидите рядом."],
   ["near",3,1,"Вы хотите от жизни примерно одного.","Один строит карьеру, другой гамак. Рано или поздно придётся выбирать адрес.","Раз в год садитесь и честно сверяйте планы."]],
  duel:[["B+F+","Кто первый скажет «люблю»"],["B+C-","Кто больше ревнует"],["W+R-","Кто первый помирится"],["O+","Кто помнит дату знакомства"],["H-F+","Кто обидится на шутку"]]},
 flat:{n:"Соседи",c:"#ffc46b",ask:"Если бы вы жили вместе",bond:["Продлевайте договор","Жить можно, и даже хорошо","Выживете по графику уборки","У каждого своя полка и своя правда","Через стену. Через толстую стену"],
  p:[["near",6,3,"На порядок смотрите одинаково. Это спасает больше дружб, чем кажется.","Один моет сразу, другой «замачивает». Сковородка станет третьим жильцом.","Поделите дела письменно, пока вы ещё дружите."],
   ["near",5,2,"Тишина и гости нужны вам в одних дозах.","Один зовёт гостей, другой прячется от них в ванной.","Гости только после сообщения «можно?». И можно ответить «нет»."],
   ["both",9,1.5,"Сломался кран? Переживёте. Сосед сверлит? Тоже.","Любая поломка у вас превращается в чрезвычайное положение.","Повесьте на холодильник номер мастера. Большими цифрами."],
   ["both",1,1.5,"Чай сделают на двоих, даже если не просили.","Записки на холодильнике будут без «пожалуйста».","Сначала «привет», потом «кто съел мой сыр»."],
   ["near",0,1,"Утром не мешаете друг другу: скорость одна.","Один с утра поёт, другой с утра не человек.","До первого кофе разговоры запрещены законом."],
   ["both",6,1,"Мусор выносится сам. То есть вами, но без напоминаний.","Кто вынесет мусор, вы будете выяснять до следующего мусора.","Заведите дежурство. Или бросайте жребий прямо здесь."]],
  duel:[["O-","Кто оставит посуду «до завтра»"],["S-","Кто приведёт гостей без спроса"],["T+","Кто займёт ванную первым"],["W-","Кто напишет злую записку"],["O-H+","Кто съест чужое и пошутит об этом"]]},
 work:{n:"Работа",c:"#56e4ff",ask:"Если бы вы делали общее дело",bond:["Регистрируйте фирму","Сработаетесь","Нужен третий, кто будет решать","Дедлайн вас рассудит","Не давайте им общий бюджет"],
  p:[["top",6,2,"Есть кому довести дело до конца.","Начнёте оба, закончить некому.","Каждому делу дату и одного ответственного. Одного!"],
   ["top",4,2,"Кто-то из вас думает на три хода вперёд.","План вы напишете потом. Когда уже всё сломается.","Перед стартом десять минут на вопрос «что пойдёт не так»."],
   ["top",10,1.5,"Идеи не кончатся.","Делаете хорошо, но как все. Придумать новое некому.","Раз в неделю приносите по одной глупой идее. Одна из них сработает."],
   ["both",3,1.5,"Вам обоим это правда надо.","Гореть делом не хочет никто. К пятнице дело тоже остынет.","Поставьте цель на неделю. Маленькую, но с призом."],
   ["near",0,1.5,"Скорость одна, поэтому никто никого не ждёт.","Один уже всё отправил, другой ещё открывает файл.","Быстрый начинает, медленный проверяет. Так вы нужны друг другу."],
   ["both",9,1.5,"В аврале вы не кричите. Это редкость.","За день до сдачи паникуют оба. Работать в это время некому.","Срок ставьте на два дня раньше настоящего."],
   ["boss",3,1.5,"Командиров не двое, и это счастье.","Два командира, ноль солдат. Каждый прав.","Поделите, кто за что отвечает, и не лезьте на чужую половину."]],
  duel:[["A+W-","Кто станет начальником"],["O-","Кто сорвёт срок"],["R+O+","Кто сделает всё в последнюю ночь и спасёт"],["S-W+","Кто пойдёт говорить с клиентом"],["I+T+","Кто предложит всё переделать"]]}
};
const partV=(p,a,b)=>KIND[p[0]][0](a,b,p[1]);
const rawOf=(k,a,b)=>{
  if(k!=="friend")return MODES[k].p.reduce((s,p)=>s+p[2]*partV(p,a,b),0);
  const d=Math.sqrt(HEART.reduce((s,i)=>s+(a.z[i]-b.z[i])**2,0)/HEART.length);
  return lim(103-22*d,0,99)*.6+WORK.reduce((s,i)=>s+lim((Math.max(a.z[i],b.z[i])+1)/2.3,0,1),0)/WORK.length*99*.4;
};
const pctRaw=(k,v)=>{const Q=PCTQ[k];let i=0;while(i<19&&v>Q[i+1])i++;return Math.round(lim((i+lim((v-Q[i])/(Q[i+1]-Q[i]||1),0,1))*5,2,98))};
const modePct=(k,a,b)=>pctRaw(k,rawOf(k,a,b));
const step5=v=>v>=80?0:v>=60?1:v>=40?2:v>=20?3:4;
// что держит и что ломает именно этот вариант жизни
function modeFacts(k,a,b){
  const L=MODES[k].p.map(p=>[(partV(p,a,b)-KIND[p[0]][1])*Math.sqrt(p[2]),p]).sort((x,y)=>y[0]-x[0]),up=L[0][1],dn=L[L.length-1][1];
  return{hold:up[3],crack:dn[4],rule:dn[5]};
}
const tug=(key,a,b)=>Math.round(lim(50+(sc(a,key)-sc(b,key))*20,6,94));
// ——— компания друзей ———
// Записи лежат в своей базе (cloud.js), у компании десять мест: s1…s10. Человека отличает его собственный номер, а не ссылка.
const Team=(()=>{
  const {safe}=Cloud,size=()=>10,newId=()=>code(12),okId=s=>/^[a-z0-9]{12}$/.test(s||""),cached=id=>mem.get("aew_team_"+id,[]);
  // черты: два знака на каждую
  const hexT=z=>z.map(x=>Math.round((lim(x,-3,3)+3)/6*255).toString(16).padStart(2,"0")).join(""),unT=s=>[...Array(N)].map((_,i)=>parseInt(s.slice(i*2,i*2+2),16)/255*6-3);
  async function read(id){
    if(!okId(id))return[]; // номер из пробной версии или обрезанная ссылка
    const t=await safe(()=>Cloud.team(id)),L=Object.keys(t).map(k=>[+k.slice(1),t[k]]).filter(([s,v])=>s>0&&v&&CHARS[v.h]&&/^[0-9a-f]{24}$/.test(v.z)).sort((x,y)=>x[0]-y[0]).map(([slot,v])=>({slot,o:v.o,uid:v.i,h:v.h,p:v.p,z:unT(v.z),name:nameOk(v.n)}));
    mem.set("aew_team_"+id,L);return L;
  }
  const own=m=>!!(m&&m.o===Cloud.uid()),pack=(r,i,n)=>({i,h:CHARS.indexOf(byId(r.id)),p:r.p,z:hexT(r.z),n});
  // новый результат в компании, где уже есть место, и выход из неё
  async function renew(id,r){const m=cached(id).find(x=>x.uid===me(id));if(!own(m)||!await safe(()=>Cloud.put(id,m.slot,pack(r,m.uid,m.name))))throw new Error("not mine");return read(id)}
  async function leave(id){const m=cached(id).find(x=>x.uid===me(id));if(!own(m)||!await safe(()=>Cloud.put(id,m.slot,null)))throw new Error("not mine");const a={...all()};delete a[id];mem.set("aew_teams",a);await read(id).catch(()=>{})}
  const all=()=>mem.get("aew_teams",{}),me=id=>{const t=all()[id];return t?t.cur:null};
  const put=(id,x)=>mem.set("aew_teams",{...all(),[id]:{...all()[id],...x}});
  const setMe=(id,uid)=>{put(id,{cur:uid,ts:Date.now(),hide:0});drop(id)};
  // свои компании: сверху та, куда заходили последней. n: сколько людей человек там уже видел
  const list=()=>Object.entries(all()).filter(([id,t])=>okId(id)&&t.cur&&!t.hide).sort((x,y)=>y[1].ts-x[1].ts).map(x=>x[0]);
  const seen=(id,n)=>{if(all()[id])put(id,{ts:Date.now(),n,hide:0})},hide=id=>put(id,{hide:1});
  const fresh=id=>{const t=all()[id];return t&&t.n?Math.max(0,cached(id).length-t.n):0};
  const latest=()=>list()[0]||null;
  // приглашения, которые человек открыл, но ещё не принял
  const inv=()=>mem.get("aew_inv",{}),ask=id=>mem.set("aew_inv",{...inv(),[id]:Date.now()});
  function drop(id){const o={...inv()};if(id in o){delete o[id];mem.set("aew_inv",o)}}
  const calls=()=>Object.entries(inv()).filter(([id,ts])=>okId(id)&&!(all()[id]||{}).cur&&Date.now()-ts<30*864e5&&cached(id).length&&cached(id).length<size()).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const name=id=>mem.get("aew_names",{})[id]||"",rename=(id,s)=>mem.set("aew_names",{...mem.get("aew_names",{}),[id]:s});
  // как назвать компанию: своё имя или люди в ней
  const label=id=>{if(name(id))return name(id);const L=cached(id).filter(m=>m.uid!==me(id)).map(who);return!cached(id).length?me(id)?"Компания":"Приглашение":!L.length?"Пока только ты":L.length<3?L.join(" и "):`${L[0]}, ${L[1]} и ещё ${L.length-2}`};
  // Занять место: его номер или 0, если свободных нет.
  async function join(id,r,name,asNew){
    const run=async()=>{
      let now=await read(id);const was=now.find(m=>m.uid===me(id));if(!asNew&&was)return was.slot;
      const uid=crypto.getRandomValues(new Uint32Array(1))[0]%1073741823+1,v=pack(r,uid,nameOk(name));
      // место могли занять, пока мы писали: смотрим заново и берём следующее свободное
      while(now.length<size()){
        const busy=new Set(now.map(m=>m.slot)),s=[...Array(size())].findIndex((_,i)=>!busy.has(i+1))+1;
        if(await safe(()=>Cloud.put(id,s,v))){if(!asNew||!me(id))setMe(id,uid);await read(id).catch(()=>{});return s}
        now=await read(id);
      }
      return 0;
    };
    return navigator.locks?navigator.locks.request("aew_"+id,run):run();
  }
  return{own,renew,leave,size,newId,okId,hexT,unT,read,cached,join,me,setMe,latest,list,seen,hide,fresh,ask,drop,calls,name,rename,label,
    last:()=>{const l=mem.get("aew_last",null);return l&&Array.isArray(l.z)&&byId(l.id)?l:null},setLast:v=>mem.set("aew_last",v),link:(id,go)=>BASE+"t.html?t="+id+(go?"&go="+go:"")+(name(id)?"#c="+encodeURIComponent(name(id)):"")};
})();

// ——— совместимость ———
const HEART=[1,2,5,7,8,11],WORK=[0,3,4,6,9,10],lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const PAIRS={"fire+fire": "Два огня. Жарко, ярко, и кто-то один должен следить, чтобы дом остался цел.", "fire+storm": "Искра и сухой лес. Вместе вы начинаете то, на что поодиночке не решились бы.", "fire+light": "Один греет, другой освещает. Рядом с вами людям хочется быть смелее.", "fire+water": "Пар. Вы гасите друг друга в ссоре и двигаете поезда, когда заодно.", "fire+stone": "Кузница. Жар одного и терпение другого превращают идею в вещь.", "fire+ice": "Оттепель. Один учится остывать, другой учится таять.", "fire+wind": "Ветер раздувает пламя. С вами весело, пока кто-то помнит, где огнетушитель.", "fire+void": "Звезда в темноте. Один горит, другой даёт этому огню глубину.", "storm+storm": "Две грозы. Тихо не будет никогда, скучно тоже.", "storm+light": "Вспышка и сияние. Один удивляет, другой помогает это запомнить.", "storm+water": "Проводник и ток. Любое чувство между вами проходит мгновенно и сильно.", "storm+stone": "Громоотвод. Один бьёт, другой заземляет, и оба целы.", "storm+ice": "Град. Вместе вы решительны до резкости, поэтому договоритесь о мягких словах.", "storm+wind": "Штормовой фронт. Вы меняете планы на ходу и почему-то всюду успеваете.", "storm+void": "Молния в космосе. Странный дуэт, который видит то, чего другие ещё не ждут.", "light+light": "Полдень. С вами тепло всем, только не забудьте о тени для отдыха.", "light+water": "Солнце на воде. Один радует, другой чувствует, и вместе получается покой.", "light+stone": "Нагретый камень. Доброта одного держится на надёжности другого.", "light+ice": "Свет сквозь грань. Холодная ясность одного раскладывает тепло другого на цвета.", "light+wind": "Летний день. Легко начать, легко продолжить, трудно разойтись по домам.", "light+void": "Созвездие. Свету нужна темнота, чтобы его увидели, а темноте нужен свет.", "water+water": "Две реки. Понимаете друг друга без слов и рискуете разлиться.", "water+stone": "Берег. Один течёт, другой держит форму.", "water+ice": "Одно вещество, два состояния. Вы ближе, чем кажетесь со стороны.", "water+wind": "Волна. Один даёт глубину, другой движение.", "water+void": "Отражение ночного неба. Разговоры у вас длинные и не для всех.", "stone+stone": "Фундамент. На вас можно строить, только иногда открывайте окна.", "stone+ice": "Высокогорье. Надёжно, строго, и кому-то пора принести чай.", "stone+wind": "Дюны. Один хранит, другой меняет, и вместе вы не застываете.", "stone+void": "Планета. Один даёт опору под ногами, другой напоминает о небе.", "ice+ice": "Полярная станция. Дело будет сделано, а тёплые слова придётся записать в график.", "ice+wind": "Свежий воздух. Ясная голова одного и свобода другого хорошо чистят лишнее.", "ice+void": "Абсолютный ноль. Огромные замыслы и мало сантиментов: берегите живых людей рядом.", "wind+wind": "Два ветра. Полная свобода, и встретиться вы сможете, только если назначите время.", "wind+void": "Звёздный ветер. Одному легко улетать, другому есть куда.", "void+void": "Двойная звезда. Вы кружитесь вокруг одной идеи, и остальные видят только сияние.", "fire+gravity": "Ракета. Один толкает вверх, другой не даёт улететь слишком далеко.", "storm+gravity": "Магнитная буря. Искрит, гудит, зато небо над вами самое красивое.", "light+gravity": "Свет огибает тяжёлое. Рядом с вами даже прямые дороги становятся интереснее.", "water+gravity": "Луна и приливы. Один тянет, другой откликается, и у вас появляется свой ритм.", "stone+gravity": "Ядро планеты. Вас трудно сдвинуть с места и невозможно растащить.", "ice+gravity": "Кольца Сатурна. Держите дистанцию, и именно она делает вас красивыми.", "wind+gravity": "Атмосфера. Один не даёт другому разлететься по космосу.", "void+gravity": "Две силы, которых не видно, но все их чувствуют. Говорите вслух: мысли читать никто не умеет.", "gravity+gravity": "Двойная планета. Каждый на своей орбите, но центр у вас общий."};
// общее у двоих: [правый полюс, левый полюс]
const COMMON=[
 ["Оба загораетесь с полуслова: скучно не будет, тормозить будет некому.","Никто никого не торопит. С вами можно полчаса молча пить чай."],
 ["Оба замечаете, когда другому плохо. Объяснять ничего не надо.","Оба говорите прямо и не обижаетесь на прямоту. Редкая удача."],
 ["Оба не бросаете своих. На этом держится всё остальное.","Можете пропасть на месяц и продолжить с того же слова."],
 ["Обоим нужно куда-то расти. Вы тянете друг друга вверх.","Вам не нужно ничего друг другу доказывать. Хорошо и так."],
 ["Оба сначала думаете. Глупостей сделаете мало.","Оба решаете чутьём. Приключений будет больше, чем планов."],
 ["Обоим нужно своё пространство, и никто на это не обижается.","Обоих тянет к людям. Ваш вечер редко бывает на двоих."],
 ["Оба доводите до конца. Договорились, значит будет.","Опоздаете оба и потому не поссоритесь."],
 ["Смеётесь над одним и тем же, даже когда всё плохо.","С вами можно говорить всерьёз и не ждать шутки в ответ."],
 ["Оба видите хорошее первым. Рядом с вами отпускает и остальных.","Оба знаете, что такое тёмный день. Притворяться друг перед другом не надо."],
 ["Паники не будет. Даже если горит.","Оба волнуетесь заранее. Зато понимаете это без слов."],
 ["Оба придумываете миры. Разговор уходит далеко от темы, и это лучшее в нём.","Оба стоите на земле. Обещанная полка будет прибита."],
 ["Чувствуете друг друга по одному «привет».","Вас трудно задеть, поэтому можно спорить в полный голос."]];
const DIFF=["Один уже бежит, другой ещё обувается. Договоритесь о темпе.","Один греет, другой колется. Чаще всего за колючками то же самое тепло.","Одному нужно быть рядом, другому нужен воздух. Договоритесь, сколько тишины это ещё не «пропал».","Одному нужна вершина, другому хватает хорошего вида. Не меряйте друг друга своей целью.","Один строит план, другой его не читает. Зато план есть.","Одному нужно побыть отдельно, другой принимает это на свой счёт. Не принимайте.","Один приходит вовремя, другой «почти выехал». Называйте второму время на полчаса раньше.","Один шутит там, где другому больно. Предупреждайте, когда вы серьёзно.","Одному светло, другому сейчас темнее. Не надо чинить, достаточно быть рядом.","Один уже десять раз всё представил, другой ещё не начал волноваться. Вместе выходит нормально.","Один улетает в идеи, другой спрашивает, сколько это стоит. Вам обоим повезло.","Одного легко задеть, другой этого не замечает. Говорите вслух, что задело."];
const SQUAD=[
 [["Спичка в сене","Сорваться в поездку, решив это за час до выезда."],["Клуб медленных","Провести выходные так, что в понедельник никто не устал."]],
 [["Тёплый плед","Вытащить друга из худшей недели, просто приехав."],["Ёжики в тумане","Сказать друг другу правду, которую больше никто не скажет."]],
 [["Спина к спине","Переезд. Вы те, кто правда придёт таскать коробки."],["Вольные орбиты","Встретиться раз в полгода так, будто расстались вчера."]],
 [["Выше крыши","Запустить общее дело и спорить не о том, стоит ли, а о том, когда."],["Нам и тут хорошо","Лучший вечер года на обычной кухне."]],
 [["Три хода вперёд","Квест-комната. Выйдете первыми и найдёте ошибку в сценарии."],["Куда вывезет","Поездка без маршрута, о которой потом рассказывают годами."]],
 [["Сами разберёмся","Поход, где каждый идёт своей тропой, а к костру приходят все."],["Полный дом","Праздник, на который позвали десять человек, а пришло тридцать."]],
 [["Ровно в девять","Ремонт в срок и в рамках бюджета. Да, так бывает."],["Почти выехали","Опоздать на всё и всё равно оказаться в нужном месте."]],
 [["Смех в лифте","Превратить застрявший лифт в лучшее событие недели."],["Без шуток","Разговор до утра о том, что действительно важно."]],
 [["Солнечная сторона","Заразить хорошим настроением целый вагон."],["Ночная смена","Быть рядом в три часа ночи, когда остальные спят."]],
 [["Тихая гавань","Спокойно довести до конца то, от чего другие паникуют."],["Дежурные по тревоге","Предусмотреть всё. Вообще всё. И один раз это спасёт."]],
 [["Другая планета","Придумать то, чего ещё нет, и дать этому смешное имя."],["Крепкая полка","Собрать шкаф без лишних деталей и криков."]],
 [["Без кожи","Услышать друг друга там, где другие слышат «всё нормально»."],["Бронепоезд","Пережить самый громкий спор и пойти есть."]]];
const HOLE={0:"Некому поджечь. Начинать будете долго: назначьте того, кто говорит «поехали».",3:"Никто не тянет вверх. Уютно, но цель лучше записать на бумаге.",4:"Плана нет ни у кого. Перед важным делом потратьте десять минут на «а что, если».",6:"С дедлайнами беда. Ставьте срок на день раньше настоящего.",9:"Волнуются все. Введите правило: спорим пять минут, потом бросаем монетку.",10:"Новое придумывать некому. Зовите в гости людей с безумными идеями."};
// роль: какие черты и в какую сторону
const ROLES=[["Искра",[[0,1],[5,-1]],"делает первый шаг, пока остальные думают"],["Навигатор",[[4,1],[6,1]],"держит план и видит, где он треснет"],["Сердце",[[1,1],[11,1]],"следит, чтобы всем внутри было нормально"],["Якорь",[[2,1],[9,1]],"держит всех вместе и не паникует"],["Настроение",[[7,1],[8,1]],"спасает вечер, когда всё пошло не так"],["Генератор",[[3,1],[10,1]],"приносит идеи, от которых не отвертеться"],["Свобода",[[2,-1],[6,-1]],"напоминает, что любой план можно отменить"],["Тихая гавань",[[5,1],[8,-1]],"слышит то, о чём остальные промолчали"],["Тормоза",[[0,-1],[9,-1]],"вовремя спрашивает, точно ли это хорошая идея"],["Честность",[[1,-1],[7,-1]],"говорит вслух то, что все подумали"]];
const ASK=[[0,1,"Кто первым скажет «поехали»"],[0,-1,"Кого придётся ждать у подъезда"],[1,1,"Кому писать, когда совсем плохо"],[1,-1,"Кто скажет правду про твою причёску"],[2,1,"Кто приедет в три часа ночи"],[2,-1,"Кто может пропасть на месяц и вернуться как ни в чём не бывало"],[3,1,"Чьё имя однажды узнают все"],[4,1,"У кого есть план Б, В и Г"],[4,-1,"Кто купит билеты, не посмотрев дату"],[5,1,"Кто уйдёт с вечеринки не прощаясь"],[5,-1,"Кто знает по имени всех в этом баре"],[6,1,"Кто придёт вовремя"],[6,-1,"Кто потеряет ключи, найдя их"],[7,1,"Кто рассмешит в самый неподходящий момент"],[8,1,"Кто скажет «всё получится», и ему поверят"],[8,-1,"С кем можно помолчать о грустном"],[9,1,"Кому доверить кнопку «запуск»"],[9,-1,"Кто трижды проверит, выключен ли утюг"],[10,1,"Чья идея окажется самой безумной"],[11,1,"Кто заметит, что ты не в порядке"]];
const who=m=>m.name||`Гость ${m.slot}`,ent=m=>CHARS[m.h];
// сходство шести душевных черт и то, как двое прикрывают друг друга в деле, сложены в один процент
function pairFit(a,b){
  const all=[...Array(N).keys()],d=Math.sqrt(HEART.reduce((s,i)=>s+(a.z[i]-b.z[i])**2,0)/HEART.length),friend=Math.round(lim(103-22*d,10,99));
  const work=Math.round(lim(WORK.reduce((s,i)=>s+lim((Math.max(a.z[i],b.z[i])+1)/2.3,0,1),0)/WORK.length*99,10,99));
  const K=pk({a,b}),com=near2(all.map(i=>[a.z[i]*b.z[i]>0?Math.min(Math.abs(a.z[i]),Math.abs(b.z[i])):0,i]),.3,K+"c"),df=near2(all.map(i=>[Math.abs(a.z[i]-b.z[i]),i]),1.1,K+"d");
  const lack=WORK.map(i=>[Math.max(a.z[i],b.z[i]),i]).sort((x,y)=>x[0]-y[0])[0];
  return{a,b,friend,work,total:modePct("friend",a,b),common:com[0]>.3?com[1]:null,diff:df[0]>1.1?df[1]:null,lack:lack[0]<-.4?lack[1]:null};
}
function groupFit(ms){
  const pairs=[];ms.forEach((a,i)=>ms.slice(i+1).forEach((b,j)=>pairs.push({...pairFit(a,b),i,j:i+1+j})));pairs.sort((x,y)=>y.total-x.total);
  const mean=[...Array(N).keys()].map(i=>[ms.reduce((s,m)=>s+m.z[i],0)/ms.length,i]).sort((x,y)=>Math.abs(y[0])-Math.abs(x[0]));
  // роли: перебираем расстановки и берём ту, где каждый ближе всего к своей
  let best=null;const fit=ms.map(m=>ROLES.map(r=>r[1].reduce((s,[i,k])=>s+m.z[i]*k,0)/2));
  let lay=new Map([[0,{s:0,o:[]}]]);
  ms.forEach((_,k)=>{const nx=new Map();lay.forEach((v,u)=>ROLES.forEach((_,r)=>{if(u>>r&1)return;const w=u|1<<r,s=v.s+fit[k][r],q=nx.get(w);if(!q||s>q.s)nx.set(w,{s,o:[...v.o,r]})}));lay=nx});lay.forEach(v=>{if(!best||v.s>best.s)best=v});
  const lack=WORK.map(i=>[Math.max(...ms.map(m=>m.z[i])),i]).sort((x,y)=>x[0]-y[0])[0];
  // «кто из вас»: сначала по одному пункту на каждого, потом самые явные
  const ask=ASK.map(([i,k,q])=>{const s=[...ms].sort((a,b)=>(b.z[i]-a.z[i])*k);return{q,m:s[0],gap:(s[0].z[i]-(s[1]?s[1].z[i]:0))*k}}).sort((a,b)=>b.gap-a.gap),pick=[];
  for(const m of ms){const a=ask.find(x=>x.m===m&&!pick.includes(x));if(a)pick.push(a)}
  for(const a of ask)if(pick.length<Math.max(4,Math.min(6,ms.length))&&!pick.includes(a))pick.push(a);
  return{pairs,total:pairs.length?Math.round(pairs.reduce((s,p)=>s+p.total,0)/pairs.length):0,top:vr(SQUAD[mean[0][1]][mean[0][0]>0?0:1],"top"),roles:best.o.map((r,k)=>[[ROLES[r][0],ROLES[r][1],vr(ROLES[r][2],"r"+r)],ms[k]]),lack:lack[0]<0?lack[1]:null,ask:pick};
}
const BOND=["Свои с первого слова","Вам хорошо вместе","Разные, но контакт есть","Общаться можно. Дозами","Кошка и пылесос"],bond=(v,k)=>(k&&MODES[k].bond||BOND)[step5(v)];
const rare=v=>v>=50?`Вы подходите друг другу лучше, чем ${v} из 100 случайных пар.`:`${100-v} из 100 случайных пар подходят друг другу лучше. Бывает.`;
const together=(f,K)=>{const v=f.total,w=modePct("work",f.a,f.b);return vr(toget[v<35&&w<50?0:v>=60&&w>=60?1:v>=w+10?2:w>=v+10?3:4],K+"t")};
function countUp(n,v){
  if(RM||!("IntersectionObserver" in window))return;n.textContent="0%";
  const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();const t0=performance.now(),f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/900));n.textContent=Math.round(v*(1-(1-k)**3))+"%";if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});io.observe(n);
}
function pairView(a,b,f=pairFit(a,b)){
  const A=ent(a),B=ent(b),ix=[A,B].map(c=>ELS.indexOf(elOf(c))).sort((x,y)=>x-y),[p,q]=ix.map(i=>ELS[i]),ord=[...Array(N).keys()].sort((x,y)=>Math.abs(b.z[y]-a.z[y])-Math.abs(b.z[x]-a.z[x]));
  const K=pk({a,b}),side=(m,c)=>el("button",{type:"button",className:"mid",style:`--k:${c.col}`,onclick:()=>open3D(c,A===B?[A]:[A,B])},el("img",{src:`ents/big/${c.id}.webp`,alt:"",loading:"lazy"}),el("b",{},who(m)),el("span",{className:"note"},c.n));
  const num=el("div",{className:"score",role:"img"}),card=(k,t,x)=>el("div",{style:`--k:${k}`},el("b",{},t),el("p",{},x)),body=el("div",{className:"pbody"});
  const bar=el("div",{className:"modes",role:"group","aria-label":"Кем вы могли бы быть"},Object.entries(MODES).map(([k,M])=>el("button",{type:"button","data-k":k,onclick:()=>draw(k)},el("b",{},modePct(k,a,b)+"%"),M.n)));
  function draw(k){
    const v=modePct(k,a,b);mem.set("aew_mode",k);[...bar.children].forEach(x=>x.setAttribute("aria-pressed",x.dataset.k===k));num.setAttribute("aria-label",`Совместимость ${v}%`);num.textContent=v+"%";num.classList.toggle("bad",v<40);countUp(num,v);
    const head=[el("p",{className:"bond"},vr(bond(v,k),K+k)),el("p",{className:"mid note"},rare(v)),whyBox(k,a,b)];
    if(k==="friend")return body.replaceChildren(...head,el("p",{className:"mid chem"},vr(PAIRS[p[0]+"+"+q[0]],K+"p")),el("div",{className:"facts"},
      f.common!=null?card("var(--acid)","Что вас сближает",vr(COMMON[f.common][a.z[f.common]>0?0:1],K+"c")):null,
      f.diff!=null?card("var(--pink)","Где искрит",vr(DIFF[f.diff],K+"d")):null,
      card("var(--cyan)","Что делать вместе",together(f,K)),
      f.lack!=null?card("#a58bff","Чего не хватает",vr(HOLE2[f.lack],K+"h")):null));
    const M=MODES[k],F=modeFacts(k,a,b);
    body.replaceChildren(...head,el("div",{className:"facts"},card("var(--acid)","На чём держится",vr(F.hold,K+k+1)),card("var(--pink)","Обо что сломается",vr(F.crack,K+k+2)),card("var(--cyan)","Правило для двоих",vr(F.rule,K+k+3))),
      el("h3",{className:"tugh"},"Кто из вас двоих"),el("div",{className:"tugs"},some(M.duel,5,K+k,x=>x[1]).map(([key,t])=>{const s=tug(key,a,b);return el("div",{className:"tug",style:`--a:${A.col};--b:${B.col};--s:${s}%`},el("p",{},t),el("div",{className:"tl2"},el("b",{className:s>=50?"on":""},`${who(a)} ${s}%`),el("b",{className:s<50?"on":""},`${100-s}% ${who(b)}`)),el("i",{}))})),...(k==="love"?[el("h3",{className:"tugh"},"Если вы правда пара"),coupleBox(a,b,{id:view.group})]:[]));
  }
  draw(MODES[mem.get("aew_mode","friend")]?mem.get("aew_mode","friend"):"friend");
  return el("div",{className:"pv"},el("div",{className:"vs duo",style:`--a:${A.col};--b:${B.col}`},side(a,A),num,side(b,B)),bar,body,
    el("details",{},el("summary",{},"Ваши 12 черт рядом"),el("div",{},legend(who(a),who(b)),el("div",{className:"traits"},ord.map(i=>traitRow(i,pos(a.z[i]*15.5),pos(b.z[i]*15.5),Math.abs(a.z[i]-b.z[i])<.6?"рядом":""))))));
}

// ——— карта связей ———
function netMap(ms,fit,o={}){
  const n=ms.length,free=n<o.size&&!o.closed?1:0,k=n+free,H=k<3?50:k<5?100:120,big=k>6,box=el("div",{className:"net"+(big?" big":n>2&&(innerWidth<375||innerWidth<430&&n<5&&(n>3||ms.some(m=>ent(m).n.length>7)))?" names":"")}),P=[...Array(k)].map((_,i)=>{const a=-Math.PI/2+(k===2?Math.PI/2:0)+i/k*2*Math.PI;return[50+Math.cos(a)*37,48+Math.sin(a)*(k===2?0:37)]});
  if(H!==100)box.style.aspectRatio=100+"/"+H;
  const f=v=>v.toFixed(2),X=i=>P[i][0],Y=i=>P[i][1]*H/100-(k<3?3:4),svg=el("div",{className:"wires"});box.append(svg);
  const hi=fit.pairs[0]?.total,lo=fit.pairs[fit.pairs.length-1]?.total,ties=[];
  if(n<=4)fit.pairs.forEach(p=>{const cross=n===4&&!free&&(p.j-p.i)===2,t=cross?(p.i?.34:.34):.5,b=btn("tie",p.total+"%",()=>o.pick(p));b.setAttribute("aria-label",`${who(p.a)} и ${who(p.b)}: ${p.total}%`);b.style.left=X(p.i)+(X(p.j)-X(p.i))*t+"%";b.style.top=(Y(p.i)+(Y(p.j)-Y(p.i))*t)*100/H+"%";box.append(b);ties.push(b)});
  // виды связей: без списка рисуем проценты, со списком стрелки
  box.wire=(L,list)=>{
    const c=L.c;let s=`<svg viewBox="0 0 100 ${H}" aria-hidden="true"><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0l10 5-10 5 2.5-5z" fill="${c}"/></marker></defs>`;
    if(free)ms.forEach((_,i)=>{s+=`<line x1="${f(X(i))}" y1="${f(Y(i))}" x2="${f(X(n))}" y2="${f(Y(n))}" stroke-dasharray="3 7" style="--l:#54459a;--w:1.5"/>`});
    const hit=(d,q)=>`<path class="hit" data-q="${q}" d="${d}"/>`;
    if(!list)fit.pairs.forEach((p,q)=>{const v=fit.pairs.length<3?.7:(p.total-lo)/(hi-lo||1),d=`M${f(X(p.i))} ${f(Y(p.i))}L${f(X(p.j))} ${f(Y(p.j))}`;s+=`<path class="draw" pathLength="1" d="${d}" style="--w:${f(big?.7+v*v*4:1.5+v*5)};--l:color-mix(in srgb,#ff4c9a ${Math.round(10+v*90)}%,#54459a);--d:${f(q*.05)}s"/>`+hit(d,q)});
    else list.forEach((r,q)=>{const i=ms.indexOf(r.a),j=ms.indexOf(r.b),dx=X(j)-X(i),dy=Y(j)-Y(i),D=Math.hypot(dx,dy)||1,ux=dx/D,uy=dy/D,R=k<3?12:k<5?14:big?9:13,w=L.both?0:Math.min(9,D*.14),mx=X(i)+dx/2-uy*w,my=Y(i)+dy/2+ux*w,d=`M${f(X(i)+ux*R-uy*w*.35)} ${f(Y(i)+uy*R+ux*w*.35)}Q${f(mx)} ${f(my)} ${f(X(j)-ux*(R+1)-uy*w*.35)} ${f(Y(j)-uy*(R+1)+ux*w*.35)}`;
      s+=`<path class="draw arr" pathLength="1" d="${d}" style="--w:3;--l:${c};--d:${f(q*.07)}s"${L.both?"":' marker-end="url(#ar)"'}/>${L.both?`<path d="M${f(mx-1)} ${f(my-5)}l4 0-2 4 3 0-6 7 1.5-5-3 0z" fill="#ffd23e" stroke="#0c0922" stroke-width=".7"/>`:RM?"":`<circle r="1.3" fill="#fff"><animateMotion dur="${f(2.2+q*.17)}s" repeatCount="indefinite" path="${d}"/></circle>`}`+hit(d,q)});
    svg.innerHTML=s+"</svg>";ties.forEach(t=>t.hidden=!!list);
    svg.querySelectorAll(".hit").forEach(h=>h.addEventListener("click",()=>{const x=(list||fit.pairs)[+h.dataset.q];o.pick(x.p||x)}));
  };
  box.wire({c:"#ff4c9a"});
  ms.forEach((m,i)=>{const c=ent(m),b=el("button",{type:"button",className:"node"+(m.uid===o.me?" me":"")+(m.slot===o.fresh?" new":""),style:`left:${P[i][0]}%;top:${P[i][1]}%;--k:${c.col}`,onclick:()=>o.person?o.person(m):open3D(c,ms.map(ent).filter((x,q,a)=>a.indexOf(x)===q))},el("span",{className:"ring"},pic(c)),el("b",{},who(m)),el("small",{},c.n));box.append(b)});
  if(free)box.append(el(o.call?"button":"div",{className:"node",type:"button",onclick:o.call,style:`left:${P[n][0]}%;top:${P[n][1]}%`},el("span",{className:"pic free"},"+"),el("b",{},o.call?"Позвать":"Твоё место")));
  return box;
}
let pollT=0;
// всё, что можно узнать о компании: карта с видами связей и вкладки
function inside({ms,fit,size,me,fresh,call}){
  const n=ms.length,rs=scenesOf().map(S=>scene(ms,S)).sort((a,b)=>b.p-a.p),best=rs[0],worst=rs[rs.length-1],W=whoCards(ms),D=duos(fit),L0=linesOf().map(L=>L.id==="spark"?{...L,both:1}:L),lines=L0.map(L=>L.id==="bond"?null:arrows(ms,fit,L));
  const two=(a,b)=>el("span",{className:"twop"},pic(ent(a)),pic(ent(b)));
  const pair=p=>{
    const rows=L0.flatMap((L,i)=>lines[i]?lines[i].filter(r=>r.p===p).map(r=>el("div",{style:`--k:${L.c}`},el("b",{},`${L.n}: ${who(r.a)} ${L.both?"и":"→"} ${who(r.b)}`),el("p",{},r.x))):[]),aw=D.filter(d=>d.p===p);
    sheet(`${who(p.a)} и ${who(p.b)}`,pairView(p.a,p.b,p),aw.length?el("div",{className:"sec"},el("h3",{},"Награды пары"),aw.map(d=>el("p",{},el("b",{},d.t+". "),d.x))):null,rows.length?el("div",{className:"sec"},el("h3",{},"Линии между вами"),el("div",{className:"facts"},rows)):null);
  };
  const person=m=>{
    const c=ent(m),i=near2(strong(m.z).slice(0,3).map(i=>[Math.abs(m.z[i]),i]),0,"s"+m.uid)?.[1]??strong(m.z)[0],up=m.z[i]>0,mine=fit.pairs.filter(p=>p.a===m||p.b===m),ot=p=>p.a===m?p.b:p.a,rest=ms.filter(x=>x!==m),wins=W.flat().filter(q=>q.m===m).sort((a,b)=>b.gap-a.gap).slice(0,4),role=fit.roles.find(r=>r[1]===m);
    const card=(k,t,x)=>el("div",{style:`--k:${k}`},el("b",{},t),el("p",{},x));let lose=null;
    if(rest.length>1){const d=rs.map(r=>[r.p-scene(rest,r.S).p,r]).sort((a,b)=>b[0]-a[0])[0];if(d[0]>3)lose=card("#ff8a3c","Без этого человека",`«${d[1].S.n}» упадёт с ${d[1].p} до ${d[1].p-d[0]}%.`)}
    const s=sheet(who(m),el("div",{className:"vs one"},el("img",{src:`ents/big/${c.id}.webp`,alt:""})),el("p",{className:"mid"},el("b",{},c.n),role?`. Роль: ${low(role[0][0])}, ${role[0][2]}`:""),
      el("div",{className:"facts"},card("var(--acid)","Суперсила",vr(ABOUT[i][up?1:0],m.uid+1)),card("var(--pink)","Обратная сторона",vr(ABOUT[i][up?3:2],m.uid+2)),mine[0]?card("var(--cyan)","Ближе всех",`${who(ot(mine[0]))}, ${mine[0].total}%. ${vr(bond(mine[0].total),pk(mine[0]))}.`):null,mine.length>1?card("#ff5a4a","Искрит чаще всего",`${who(ot(mine[mine.length-1]))}, ${mine[mine.length-1].total}%.`):null,lose),
      wins.length?el("div",{className:"sec"},el("h3",{},"В этой компании первое место за"),el("ul",{className:"wins"},wins.map(q=>el("li",{},q.q)))):null,
      el("div",{className:"row"},btn("btn","Рассмотреть в 3D",()=>open3D(c,ms.map(ent).filter((x,q,a)=>a.indexOf(x)===q)))));
  };
  const map=netMap(ms,fit,{size,me,fresh,pick:pair,person,call}),say=el("p",{className:"note mid"}),list=el("div",{className:"chips lines"});
  const bar=(items,on,cur)=>{const b=el("div",{className:"filters"},items.map(([t,e],i)=>el("button",{type:"button",style:e?`--e:${e}`:"","aria-pressed":i===cur,onclick:x=>{[...b.children].forEach((q,j)=>q.setAttribute("aria-pressed",j===i));const t=x.currentTarget;b.scrollTo({left:t.offsetLeft-b.offsetLeft-b.clientWidth/2+t.offsetWidth/2,behavior:RM?"auto":"smooth"});on(i)}},t)));on(cur);return b};
  const row=(p,t,s)=>el("button",{type:"button",className:"who",onclick:()=>pair(p)},two(p.a,p.b),el("span",{},t,el("small",{},s)));
  const kinds=bar(L0.map(L=>[L.n,L.c]),i=>{
    const L=L0[i],A=lines[i];map.wire(L,A);say.textContent=vr(L.t,"lt"+L.id);let head=null;
    if(!A){const P=fit.pairs,r=p=>row(p,`${who(p.a)} и ${who(p.b)}`,`${p.total}%. ${vr(bond(p.total),pk(p))}`);if(P.length<4)list.replaceChildren(...P.slice(1,-1).map(r));else list.replaceChildren(el("details",{},el("summary",{},`Все связи: ${P.length}`),el("div",{className:"chips"},P.map(r))));return}
    if(L.top&&n>2){const c=new Map();A.forEach(r=>{const h=L.from?r.a:r.b;c.set(h,(c.get(h)||0)+1)});const t=[...c].sort((a,b)=>b[1]-a[1])[0];if(t[1]>1&&t[1]*2>=n)head=el("p",{className:"lead2"},L.top+": ",el("b",{},who(t[0])))}
    list.replaceChildren(...[head,...A.map(r=>row(r.p,`${who(r.a)} ${L.both?"и":"→"} ${who(r.b)}`,r.x))].filter(Boolean));
  },0);
  // вкладки
  const hold=el("div",{className:"tab"});
  const scen=()=>{const card=el("div",{className:"scen"});
    const b=bar(rs.map(r=>[el("span",{},r.S.n," ",el("i",{},r.p+"%"))]),i=>{const r=rs[i],lines=story(ms,r),end=endOf(r,"e"+r.S.id);
      card.replaceChildren(...[el("div",{className:"shead"},el("b",{className:"num"},r.p+"%"),el("div",{},el("h3",{},vr(nice(r.p),"n"+r.S.id)),el("p",{className:"note"},r===best?"Лучшее, что вы можете сделать вместе":r===worst?"Вот этого лучше не делать":r.S.n))),
        el("ul",{className:"why"},r.good.slice(0,r.p>=38?3:1).map(g=>el("li",{className:"plus"},vr(NEED[g.k][1],r.S.id+g.k))),r.bad.slice(0,r.p>=65?1:3).map(g=>el("li",{className:"minus"},vr(NEED[g.k][2],r.S.id+g.k)))),
        el("ol",{className:"tl"},lines.map(l=>el("li",{},el("time",{},l.t),el("p",{},l.A?tell(l.x,l.A,l.B):l.x)))),el("p",{className:"fin"},end),
        r.bad.length?el("p",{className:"fix"},el("b",{},"Чтобы было круче. "),vr(NEED[r.bad[0].k][3],r.S.id)):null].filter(Boolean))},0);
    return[el("p",{className:"lead2"},"Лучше всего вам подойдёт: ",el("b",{},best.S.n),`, ${best.p}%. Рискованнее всего: `,el("b",{},worst.S.n),`, ${worst.p}%.`),b,card]};
  const whoTab=()=>{const g=el("div",{className:"qs"});let k=0;const more=btn("btn","Ещё вопросы",()=>add()),add=()=>{W.slice(k,k+5).forEach(c=>g.append(el("div",{className:"qpair"},c.map(q=>el("div",{},pic(ent(q.m)),el("p",{},q.q,el("b",{},who(q.m))))))));k+=5;more.hidden=k>=W.length};add();return[g,el("div",{className:"row"},more)]};
  const places=()=>{const PL=some(PLACES,8,"pl",x=>x[0]),g=el("div",{className:"rank"});return[bar(PL.map(p=>[p[0]]),i=>{const [t,k,a,b]=PL[i],Q=ladder(ms,k);g.replaceChildren(...Q.map((x,j)=>el("div",{style:`--k:${ent(x.m).col}`},el("i",{className:"pl"},j+1),pic(ent(x.m)),el("div",{},el("p",{},el("b",{},who(x.m)),el("span",{},placePct(x.v)+"%")),el("div",{className:"bar2"},el("i",{style:`width:${placePct(x.v)}%`})),j===0?el("small",{},x.v>0?a:"Первое место, но рекордов тут нет."):j===Q.length-1?el("small",{},x.v<0?b:"Последнее место, но и это много."):null))))},0),g]};
  const duoTab=()=>{const t=n>3?bestTrio(ms,fit):null;return[el("div",{className:"chips"},D.map(d=>el("button",{type:"button",className:"who duoc",onclick:()=>pair(d.p)},two(d.p.a,d.p.b),el("span",{},d.t,el("small",{},el("b",{},`${who(d.p.a)} и ${who(d.p.b)}. `),d.x))))),t?el("p",{className:"lead2"},"Самая крепкая тройка: ",el("b",{},t.t.map(who).join(", ")),`, ${t.v}%.`):null]};
  const roleTab=()=>{const G=glue(ms,fit),x=n<10&&isOpen()?missing(ms):null;return[el("div",{className:"asks"},fit.roles.map(([r,m])=>el("div",{},pic(ent(m)),el("span",{},el("b",{},`${who(m)}: ${low(r[0])}`),r[2])))),n>2?el("p",{className:"lead2"},"Всё держится на одном человеке: ",el("b",{},who(G[0].m)),". Связи отсюда самые крепкие."):null,el("p",{className:"lead2"},fit.top[1]),fit.lack!=null?el("p",{className:"lead2"},el("b",{},"Чего не хватает. "),vr(HOLE[fit.lack],"hole")):null,
      x&&x.v>0?el("div",{className:"need"},el("img",{src:`ents/big/${x.c.id}.webp`,alt:"",loading:"lazy"}),el("div",{},el("p",{className:"note"},"Вам бы пригодилась сущность"),el("h3",{},x.c.n),el("p",{},`«${x.up[1].S.n}» выросло бы с ${x.up[2].p} до ${x.up[1].p}%. Знаете кого-то похожего?`),call?btn("link","Позвать",call):null)):null]};
  const nums=()=>[el("div",{className:"nums"},numbers(ms).map(([v,t])=>el("div",{},el("b",{},v),el("p",{},t)))),el("p",{className:"note",style:"margin-top:14px"},"Цифры шуточные, но считаются из ваших характеров.")];
  const T=[["Кто из вас",whoTab],["Места",places],["Парочки",duoTab],["Роли",roleTab],["В цифрах",nums]];
  const tabs=bar(T.map(t=>[t[0]]),i=>{view.tab=i;hold.replaceChildren(...T[i][1]().filter(Boolean))},Math.min(T.length-1,view.tab||0));tabs.classList.add("tabs");
  const P=fit.pairs,bad=P[P.length-1],D7=arrows(ms,fit,LINES.find(l=>l.id==="spark")).find(r=>r.p===bad),hot=(p,t,x,c)=>el("button",{type:"button",className:"hot",style:`--k:${c}`,onclick:()=>pair(p)},two(p.a,p.b),el("span",{},el("small",{},t),el("b",{},`${who(p.a)} и ${who(p.b)}`),el("em",{},x)),el("strong",{},p.total+"%"));
  return{pair,person,best,worst,rs,
    ties:()=>[el("div",{className:"hots"},hot(P[0],"Не разлей вода",vr(bond(P[0].total),pk(P[0]))+".","var(--acid)"),hot(bad,bad.total<40?"Кто кого бесит":"Сложнее всего",D7?D7.x:vr(DIFF[bad.diff??0],"b"),"var(--pink)")),el("div",{className:"sec"},kinds,map,say,list)],
    scen,who:()=>[tabs,hold]};
}
const slowNote=(b,out)=>{out.textContent="Подключаем…";setTimeout(()=>{if(b.isConnected&&b.disabled&&out.textContent==="Подключаем…")out.textContent="Подключаем… Связь медленная, ещё несколько секунд."},4000)};
function openGroup(id,seen){nav("?t="+id);group(id,seen)}
// строка сверху: быстро перейти в другую свою компанию или к приглашению
function hop(id){
  const L=Team.list(),C=Team.calls(),A=[...L,...C.filter(x=>!L.includes(x))];if(!A.includes(id))A.unshift(id);if(A.length<2)return null;
  const row=el("nav",{className:"hop","aria-label":"Мои компании"},el("button",{type:"button",className:"all",onclick:companies},"Все"),
    A.map(x=>{const k=Team.fresh(x),b=el("button",{type:"button",onclick:()=>{if(x!==id)openGroup(x)}},el("span",{},Team.label(x)),x!==id&&k?el("i",{},"+"+k):!L.includes(x)&&x!==id?el("i",{},"зовут"):null);b.setAttribute("aria-pressed",x===id);return b}));
  requestAnimationFrame(()=>{const b=row.querySelector("[aria-pressed=true]");if(b)row.scrollLeft=b.offsetLeft-row.offsetLeft-60});return row;
}
const faces=(ms,k)=>el("span",{className:"faces"},ms.map(m=>el("span",{},el("img",{src:`ents/thumb/${ent(m).id}.jpg`,alt:"",width:44,height:44}))),k?el("i",{className:"new"},`+${k}`):null);
// карточка приглашения
function callCard(id){
  const ms=Team.cached(id),left=Team.size(id)-ms.length,box=el("div",{className:"crew"},el("button",{type:"button",className:"go",onclick:()=>openGroup(id)},faces(ms),el("b",{},Team.label(id)),el("small",{},`Свободных мест: ${left}. Открыть`)),
    btn("link","Не сейчас",()=>{Team.drop(id);paintMe();const s=box.closest(".sec");box.remove();if(s&&!s.querySelector(".crew"))s.remove()}));box.classList.add("call");return box;
}
const callsBox=not=>{const C=Team.calls().filter(x=>x!==not);return C.length?el("div",{className:"sec"},el("h3",{},C.length>1?"Тебя зовут в компании":"Тебя зовут в компанию"),el("div",{className:"crews"},C.map(callCard))):null};
let sweepT=0;
// новые люди в своих компаниях: проверяем в фоне и не чаще раза в минуту
async function sweep(on){
  if(Date.now()-sweepT<6e4)return;sweepT=Date.now();
  for(const id of [...Team.list(),...Team.calls()].slice(0,8)){const n=Team.cached(id).length,q=()=>JSON.stringify(Play.get(id));try{let ch=n<Team.size(id)&&(await Team.read(id)).length>n;if(Team.me(id)){const s=q();await Play.load(id);ch=ch||s!==q()}if(ch){paintMe();on()}}catch(e){return}}
}
let companies,group,joinBox,form;

// ——— компания изнутри: связи, сценарии, «кто из вас», парочки и цифры ———
// Всё считается из двенадцати черт каждого. Случайности нет: у всех участников на экране одно и то же.
const AX="TWBARSOHMCIF",mean=a=>a.reduce((s,x)=>s+x,0)/a.length,sdev=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
const keyOf=k=>k.match(/[A-Z][+-]/g).map(x=>[AX.indexOf(x[0]),x[1]==="+"?1:-1]);
const sc=(m,k)=>{const a=keyOf(k);return a.reduce((s,[i,d])=>s+m.z[i]*d,0)/Math.sqrt(a.length)};
const hashOf=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const seedOf=ms=>hashOf(ms.map(m=>m.h+":"+m.z.map(x=>x.toFixed(1)).join()).join("|"));
// имя всегда в именительном падеже: ники не склоняются
const tell=(t,A,B)=>t.split(/(\{[AB]\})/).filter(Boolean).map(x=>x==="{A}"?el("b",{},who(A)):x==="{B}"?el("b",{},who(B)):x);

// чего требует ситуация: как считать, почему хорошо, почему плохо, что поможет
const peak=(k,a=.6,b=2.6)=>ms=>lim((Math.max(...ms.map(m=>sc(m,k)))+a)/b,0,1),avg=k=>ms=>lim((mean(ms.map(m=>sc(m,k)))+1.4)/2.8,0,1),even=i=>ms=>1-lim((sdev(ms.map(m=>m.z[i]))-.35)/1.5,0,1);
const NEED={
 start:[peak("T+S-"),"Есть кому сказать «поехали».","Все ждут, что начнёт кто-то другой.","Назначьте того, кто говорит «поехали», и слушайтесь его один день."],
 plan:[peak("O+R+"),"Есть человек с планом, и план рабочий.","Плана нет ни у кого.","Потратьте десять минут на план. Один лист, три пункта."],
 calm:[avg("C+"),"Когда всё идёт не так, вы не паникуете.","Тревога у вас общая и передаётся быстро.","Договоритесь: волнуемся пять минут, потом делаем."],
 warm:[avg("W+"),"Вы бережёте друг друга.","Скажут прямо, а обидятся потом.","Перед «я просто честно» посчитайте до трёх."],
 laugh:[peak("H+"),"Есть кому рассмешить всех в плохую минуту.","Шуток маловато, и разговоры быстро становятся серьёзными.","Возьмите с собой колонку и самую глупую настолку."],
 light:[avg("M+"),"Настроение держится почти само.","Если станет грустно, то сразу всем.","Закончите раньше, чем устанете."],
 loyal:[avg("B+"),"Своих вы не бросаете.","Каждый легко уйдёт по своим делам.","Сразу договоритесь, когда встречаетесь снова."],
 ideas:[peak("I+"),"Идей хватит на весь двор.","Новое придумать некому.","Берите чужую идею и меняйте одну деталь."],
 care:[peak("W+F+"),"Кто-то обязательно заметит, если тебе плохо.","О том, что устали, придётся говорить вслух.","Раз в час спрашивайте друг друга: «Ты как?»"],
 tempo:[even(0),"Вы живёте в одном темпе.","Одни уже бегут, другие ещё обуваются.","Тем, кто собирается долго, называйте время на полчаса раньше."],
 space:[even(5),"Тишины и людей всем нужно одинаково.","Одним мало людей, другим их уже слишком много.","Разрешите уходить без объяснений. И возвращаться тоже."],
 order:[even(6),"На порядок вы смотрите одинаково.","У одних список, у других «само как-нибудь».","Поделите дела сразу, пока никто не обиделся."],
 want:[avg("A+"),"Вам всем это надо, и никто не тащит в одиночку.","Хочется, но не настолько, чтобы вставать рано.","Поставьте маленькую цель на одну неделю."],
 lead:[ms=>[.6,1,.4,.15][ms.filter(m=>sc(m,"A+W-")>.75).length]||0,"Командует кто-то один, и всех это устраивает.","С главным не определились.","Меняйте главного каждый час. Серьёзно, это работает."]
};
// время, чья это черта, что будет, если такой человек есть, что будет, если такого нет, и второй участник
const SCENES=[
 {id:"walk",n:"Гуляем весь день",w:{start:2,tempo:2,warm:2,laugh:2,space:2,light:1},b:[
  ["11:00","O+T+","{A} уже на месте и ждёт всех с кофе.","Договорились на одиннадцать. На месте никого."],
  ["11:40","O-T-","{A} пишет «выезжаю». На фоне шумит душ.","Все в сборе почти вовремя. Это подозрительно."],
  ["12:30","S-T+","{A} сворачивает не туда, и так находится лучшее место дня.","Полчаса решаете, куда идти. Побеждает ближайшая лавочка."],
  ["14:00","H+","{A} шутит, {B} смеётся так, что оборачивается вся улица.","Разговор становится серьёзным. И неожиданно хорошим.","M+"],
  ["16:30","S+","{A} тихо устаёт от людей и идёт чуть позади. Пять минут тишины, и всё снова хорошо.","Сил столько, что прохожие уступают дорогу."],
  ["19:00","W+F+","{A} замечает, что кто-то замёрз, и отдаёт свой шарф.","Все замёрзли, но никто в этом не признаётся."]],
  e:["Прощаетесь у метро ещё час.","Хороший день. Повторите через месяц, когда снова все совпадут.","К вечеру каждый гуляет в своём темпе. Зато есть что вспомнить."]},
 {id:"trip",n:"Уезжаем на выходные",w:{plan:3,calm:2,tempo:1,order:2,laugh:1,care:1},b:[
  ["За неделю","O+R+","{A} присылает таблицу. В ней есть вкладка «Если всё пойдёт не так».","Билеты куплены в последнюю ночь. Кажется, в тот город."],
  ["Утро","O-","{A} забывает зарядку, носки и сам список вещей.","Никто ничего не забыл. Так не бывает, но у вас бывает."],
  ["В дороге","H+S-","{A} уже знает имя попутчика, его кота и планы на пенсию.","Едете молча, в наушниках. Всем отлично."],
  ["На месте","T+I+","{A} тянет всех туда, где «местные говорят, красиво». {B} проверяет, ловит ли там связь.","Идёте по главной улице туда и обратно. Два раза.","C-R+"],
  ["Вечер","C+","Жильё не такое, как на фото. {A} пожимает плечами, и все успокаиваются.","Жильё не такое, как на фото. Обсуждаете это до полуночи."],
  ["Ночь","B+W+","{A} говорит: «Давайте так каждый год». Никто не спорит.","Засыпаете, не договорившись, во сколько подъём."]],
  e:["Обратно едете с общим чатом «Поездка 2» и уже без вопроса, поедете ли.","Вернулись целыми и с двумя историями, которые будете рассказывать годами.","Обратно едете в разных концах вагона. Через неделю уже смешно."]},
 {id:"party",n:"Вечеринка дома",w:{laugh:3,start:3,warm:1,space:2,light:2},b:[
  ["18:00","O+","{A} приходит раньше всех и режет салат.","Гости приходят раньше, чем вы успели убраться."],
  ["19:30","S-","{A} знакомит тех, кто и так знаком, и всем от этого лучше.","Первый час все сидят в телефонах. Потом кто-то находит настолку."],
  ["21:00","H+T+","{A} придумывает игру, правила которой понимает только {B}.","Играете в ту же игру, что всегда. И снова спорите о правилах.","I+"],
  ["22:30","S+","{A} уходит «подышать» и находится на кухне с котом.","На кухне собираются все. Как всегда."],
  ["00:00","M-F+","{A} и {B} на балконе говорят о том, о чём днём молчат.","Соседи стучат в стену. Вы стучите в ответ, в ритм.","F+W+"],
  ["02:00","B+O+","{A} моет посуду, хотя все просили оставить.","Посуду оставляете на утро. Утро об этом ещё не знает."]],
  e:["Соседи не ругаются. Соседи пришли.","Хорошо посидели. Кто-то уснул на куртках.","В одиннадцать все вдруг вспоминают, что завтра рано вставать."]},
 {id:"flat",n:"Живём в одной квартире",w:{order:3,space:2,calm:2,warm:2,lead:1,loyal:1},b:[
  ["Понедельник","O+","{A} вешает график уборки. С магнитами и цветами.","График уборки обсуждаете. Решаете обсудить позже."],
  ["Вторник","O-","{A} «замачивает» сковородку. Теперь она живёт в раковине.","Раковина пустая. Друзья вам не верят."],
  ["Среда","S+","{A} закрывает дверь и вешает табличку «меня нет». {B} стучит спросить, всё ли хорошо.","Дверей никто не закрывает. Тишины нет, зато весело.","B+W+"],
  ["Пятница","S-","{A} приводит гостей. Сначала двоих.","Гостей нет третью неделю. Все довольны."],
  ["Суббота","W-","{A} прямо говорит, кто съел чужой йогурт. {B} смотрит в окно.","Йогурт пропал. Все вежливо молчат и всё понимают.","O-H+"],
  ["Воскресенье","W+B+","{A} жарит блины на всех, и неделя прощена.","Каждый ест своё. Но за одним столом."]],
  e:["Через год продлеваете договор не читая.","Жить можно. Но у каждого должна быть своя полка в холодильнике.","Любите друг друга. Лучше через стенку, а ещё лучше через улицу."]},
 {id:"zombie",n:"Зомби-апокалипсис",w:{calm:3,plan:2,loyal:2,start:2,lead:1},b:[
  ["Минута 1","C-","{A} давно говорит, что так и будет. Рюкзак собран.","Новости никто не читал. Выходите за хлебом."],
  ["Минута 10","R+O+","{A} чертит план отхода на обороте чека.","План такой: бежать. Куда, решите по дороге."],
  ["Час 1","T+","{A} бежит впереди всех. Сторона правильная, но это везение.","Идёте так медленно, что зомби принимают вас за своих."],
  ["Час 3","A+W-","{A} командует. {B} командует тоже. Зомби ждут, чем кончится.","Главного нет. Голосуете за каждый поворот.","A+"],
  ["День 2","W+F+","{A} хочет оставить одного зомби: «Он же просто грустный».","Жалости нет ни у кого. Зомби это чувствуют."],
  ["День 30","H+","{A} шутит про мозги. Снова. На этом все и держатся.","Говорите мало. Зато живы."]],
  e:["Через год у вас своё поселение, огород и турнир по настолкам.","Выжили. Не все кастрюли, но все люди.","Зомби победили. Но сначала вы успели поспорить, кто виноват."]},
 {id:"biz",n:"Открываем своё дело",w:{plan:3,ideas:2,want:3,lead:2,calm:1,loyal:1},b:[
  ["День 1","I+","{A} приносит идею, из-за которой никто не спит.","Идея простая. Зато понятная."],
  ["Неделя 1","R+","{A} считает деньги и портит всем настроение. Очень вовремя.","Деньги никто не посчитал. «Там вроде нормально»."],
  ["Месяц 1","O-T+","{A} начинает пять задач и бросает каждую на самом интересном месте.","Задачи закрываются по списку. Скучно и прекрасно."],
  ["Месяц 3","S-W+","{A} уговаривает клиента, который уже уходил.","Клиенту пишете письмо. Вежливое, на три абзаца."],
  ["Месяц 6","W-","{A} говорит, что половину надо переделать. {B} обижается, а через день соглашается.","Все видят, что что-то не так, и ждут, кто скажет.","F+"],
  ["Год","A+B+","{A} не даёт всё бросить. И не зря.","Решаете, что это было хобби. Хорошее хобби."]],
  e:["Про вас пишут статью. Фото неудачное, но вы его повесите в рамку.","Дело живёт. Денег пока на пиццу, зато на всех.","Закрылись через полгода. Логотип был отличный."]},
 {id:"lift",n:"Застряли в лифте",w:{calm:3,laugh:3,warm:2,space:1},b:[
  ["Минута 1","T+","{A} нажимает все кнопки сразу.","Минуту все ждут, что лифт поедет сам."],
  ["Минута 5","C-","{A} уже прикидывает, на сколько хватит воздуха.","Паники нет. Есть лёгкое любопытство."],
  ["Минута 15","R+C+","{A} спокойно говорит с диспетчером и узнаёт, когда приедут.","Диспетчер говорит «ждите». Ждёте."],
  ["Минута 30","H+","{A} объявляет конкурс на лучший звук лифта. {B} побеждает.","Читаете вслух правила пользования лифтом. Неплохой слог.","I+H+"],
  ["Час 1","F+","{A} говорит вслух то, что давно держит в себе. Лифт слушает.","О чувствах никто не говорит. Зато о еде говорят все."],
  ["Час 2","B+","Двери открываются. {A} предлагает не выходить ещё минуту.","Двери открываются. Выходите быстрее, чем заходили."]],
  e:["Лучший вечер месяца прошёл между четвёртым и пятым этажом.","Нормально посидели. Домой пойдёте пешком.","Теперь у вас есть общая тайна и нелюбовь к лифтам."]},
 {id:"camp",n:"Поход с палатками",w:{plan:2,calm:2,loyal:2,care:1,start:1,tempo:2},b:[
  ["Сборы","R+O+","{A} берёт аптечку, верёвку и лишний фонарик для тех, кто не взял.","Спичек нет ни у кого. Это выяснится вечером."],
  ["Тропа","T+","{A} уходит вперёд. {B} фотографирует каждый гриб.","Идёте так неспешно, что вас обгоняет ёж.","T-I+"],
  ["Развилка","R-T+","{A} чувствует, что налево. Налево болото. Красивое.","На развилке достаёте карту и идёте правильно."],
  ["Лагерь","A+O+","{A} ставит палатку по инструкции. Остаются две лишние детали.","Палатка стоит. Лучше её не трогать."],
  ["Костёр","I+H+","{A} рассказывает страшную историю, и {B} теперь не пойдёт за дровами.","Молча смотрите на огонь. Лучший разговор за год.","C-"],
  ["Ночь","C+B+","Снаружи кто-то шуршит. {A} идёт проверить. Это снова ёж.","Снаружи кто-то шуршит. До утра не спит никто."]],
  e:["Возвращаетесь грязные, счастливые и с датой следующего похода.","Вернулись. Комаров накормили, себя почти тоже.","В следующий раз поход будет до ближайшего кафе."]},
 {id:"quest",n:"Квест-комната",w:{ideas:2,plan:3,tempo:1,lead:2,calm:2,start:1},b:[
  ["60 минут","T+","{A} дёргает всё, что не прибито. Один ящик открывается.","Сначала читаете правила. Все. До конца."],
  ["50 минут","R+","{A} складывает три подсказки и молча набирает код. Подходит.","Код подбираете с 0001."],
  ["35 минут","I+","{A} видит шифр в узоре ковра. Это просто ковёр.","Странных версий ни у кого нет. Жаль, одна бы пригодилась."],
  ["25 минут","A+W-","{A} раздаёт задания. {B} уже делает другое.","Все вежливо уступают друг другу единственный ключ.","O-"],
  ["10 минут","C-","{A} смотрит на таймер каждые семь секунд.","На таймер никто не смотрит. А зря."],
  ["1 минута","F+","{A} замечает то, мимо чего все прошли пять раз.","Последний замок открывается от отчаяния."]],
  e:["Вышли раньше времени и нашли ошибку в сценарии.","Вышли на последней минуте. Так даже интереснее.","Вас выпустил администратор. Очень вежливо."]},
 {id:"cook",n:"Готовим ужин",w:{order:2,laugh:1,warm:2,lead:2,ideas:1,plan:1,care:1},b:[
  ["17:00","O+R+","{A} читает рецепт целиком, прежде чем начать.","Рецепт открываете, когда лук уже горит."],
  ["17:30","I+O-","{A} заменяет половину продуктов на «похожие».","Всё строго по рецепту. До грамма."],
  ["18:00","A+W-","{A} объясняет, как правильно резать. {B} режет как раньше.","Советов никто не даёт. Кухня не верит своему счастью.","O-W-"],
  ["18:40","T+C-","{A} открывает духовку каждые две минуты. Быстрее не становится.","Про духовку вспоминаете по запаху."],
  ["19:30","W+B+","{A} раскладывает на всех, а себе берёт подгоревший кусок.","Лучший кусок исчезает раньше, чем накрыли стол."],
  ["20:30","H+","{A} придумывает блюду название. Оно переживёт рецепт.","Едите молча. Значит, вкусно."]],
  e:["Рецепт просят все. Повторить его невозможно.","Съедобно, местами вкусно. Посуду мыть не вам. Или вам.","Пицца приехала через сорок минут. Тоже ужин."]}
];
const NICE=[[78,"Супер круто"],[60,"Круто"],[43,"Нормально, местами смешно"],[25,"Тяжело, но выживете"],[0,"Катастрофа. Зато смешная"]],nice=v=>NICE.find(x=>v>=x[0])[1];
function scene(ms,S){
  const parts=Object.entries(S.w).map(([k,w])=>({k,w,v:NEED[k][0](ms)})),raw=parts.reduce((s,p)=>s+p.v*p.w,0)/parts.reduce((s,p)=>s+p.w,0);
  const K=SCENEK[S.id][lim(ms.length,2,10)-2],good=[...parts].sort((a,b)=>b.v*b.w-a.v*a.w).filter(p=>p.v>.55).slice(0,3),bad=[...parts].sort((a,b)=>(1-b.v)*b.w-(1-a.v)*a.w).filter(p=>p.v<.5).slice(0,3);
  return{S,p:Math.round(lim(52+(raw-K[0])/K[1]*21,3,98)),raw,good,bad};
}
function story(ms,r){
  const used=new Map(),pick=(k,not)=>{const s=ms.filter(m=>m!==not).map(m=>[sc(m,k)-(used.get(m)||0)*.35,m,sc(m,k)]).sort((a,b)=>b[0]-a[0])[0];return s};
  return r.S.b.map(([t,k,yes,no,k2])=>{const a=pick(k),ok=a[2]>.45;if(!ok)return{t,x:no};used.set(a[1],(used.get(a[1])||0)+1);let b=null;if(k2){b=pick(k2,a[1])[1];used.set(b,(used.get(b)||0)+.5)}return{t,x:yes,A:a[1],B:b}});
}

// «кто из вас»: два вопроса на карточке, у каждого свои черты
const WHO=`O-T-|Кто проспит|O+T+|Кто разбудит остальных
O+B+|На кого можно положиться всегда|O-R-|Кто пообещает и забудет
O-|Кто потеряет ключи|O+F+|Кто знает, где они лежат
T+S-|Кто первым скажет «поехали»|T-C+|Кого придётся ждать у подъезда
B+W+|Кто приедет в три часа ночи|B-S+|Кто прочитает сообщение утром
H+T+|Кто рассмешит в самый неподходящий момент|H-|Кто скажет «а если серьёзно»
S-W+|Кто знает здесь всех|S+B-|Кто уйдёт не прощаясь
R+|У кого есть план Б, В и Г|R-T+|Кто купит билеты, не посмотрев дату
C+|Кому доверить красную кнопку|C-|Кто трижды проверит утюг
I+|Чья идея окажется самой безумной|I-R+|Кто спросит «а зачем»
F+|Кто заметит, что ты не в порядке|F-|Кто не заметит новую стрижку
W-|Кто скажет правду про твою причёску|W+|Кто скажет, что тебе очень идёт
M+|Кто скажет «всё получится», и все поверят|M-R+|Кто скажет «я же говорил»
A+|Чьё имя однажды узнают все|A-M+|Кому хорошо и без всяких побед
W+C+|Кто помирит поссорившихся|W-T+|Из-за кого они поссорились
F+M-|Кто заплачет на мультике|F-H+|Кто в этот момент пошутит
R-T+|Кто сделает татуировку на спор|R+O+|Кто прочитает договор целиком
H+O-|Кто опоздает с лучшей отговоркой|O+C-|Кто придёт за полчаса до начала
B-|Кто пропадёт на месяц и вернётся как ни в чём не бывало|B+F+|Кто напишет «как ты?» без повода
A+O+|Кто доведёт общее дело до конца|T+O-|Кто начнёт пять дел сразу
C-F+|Кто перечитает своё сообщение десять раз|O-H+|Кто отправит не в тот чат
S+|Кому лучше всех в выходной без людей|S-T+|Кто позовёт гостей в понедельник
I+H+|Кто придумает всем прозвища|O+W+|Кто помнит все дни рождения
O+C-|Кто возьмёт с собой воду, пластырь и дождевик|R-C+|Кто попросит всё это через час
A+W-|Кто выиграет любой спор|W+R-|Кто уступит, лишь бы не спорить
S-H+|Кто затеет караоке|S+C-|Кто спрячется от микрофона
R+A+|Кто не простит проигрыш в настолку|H+A-|Кто играет ради смеха
B+M-|Кто хранит старые переписки|B-T+|Кто удаляет чаты не глядя
I+S+|Кто может весь день молчать и быть счастливым|S-|Кто не выдержит и часа тишины
F+B+|Кто сохранит любой секрет|S-H+|Кто проболтается случайно
C+T-|Кто уснёт в самолёте до взлёта|T+C-|Кто встанет в проход, как только он сел
A+R+|Кто первым откроет своё дело|A-H+|Кто уволится, чтобы выспаться
W+O+|Кто накормит всех|O-A-|Кто съест последний кусок и не признается
I+M-|Кто напишет об этом песню|H+M+|Кто сделает из этого мем`.split("\n").map(l=>{const[a,q,b,p]=l.split("|");return[[a,q],[b,p]]});
const ladder=(ms,k)=>[...ms].map(m=>({m,v:sc(m,k)})).sort((a,b)=>b.v-a.v);
// сначала карточки, где ответ очевиден, и так, чтобы каждому досталось поровну
function whoCards(ms){
  const all=some(WHO,14,"who"+weekNo(),x=>x[0][1]).map(p=>p.map(([k,q])=>{const L=ladder(ms,k);return{k,q,L,m:L[0].m,gap:L[0].v-L[1].v}})),n=new Map(ms.map(m=>[m,0])),out=[];
  // второй ответ не должен повторять первый
  all.forEach(c=>{if(c[1].m===c[0].m){c[1].m=c[1].L[1].m;c[1].gap=.05}});
  while(all.length){all.sort((x,y)=>s(y)-s(x));const c=all.shift();c.forEach(q=>n.set(q.m,n.get(q.m)+1));out.push(c)}
  function s(c){return c.reduce((t,q)=>t+Math.min(1.2,q.gap)-n.get(q.m)*.55,0)}
  return out;
}

// стрелки: у каждой карты своё правило, от каждого уходит одна линия
const by=(m,L)=>{const a=L.map(([k,t])=>[sc(m,k),t]).sort((a,b)=>b[0]-a[0]),ok=a.filter(x=>x[0]>-.1);return ok.length?ok:a.slice(0,1)};
const TEACH=[["Не бежать, когда никто не гонится.","Делать сразу, а не думать неделю."],["Говорить «нет» без трёх извинений.","Говорить приятное вслух."],["Отпускать.","Не пропадать."],["Отдыхать без чувства вины.","Хотеть большего и не стыдиться."],["Доверять чутью.","Считать до покупки, а не после."],["Начинать разговор с незнакомцем.","Быть наедине с собой и не скучать."],["Жить дальше, когда план рухнул.","Заканчивать начатое."],["Говорить о важном без шуток.","Смеяться над собой."],["Не делать вид, что всё отлично.","Видеть хорошее раньше плохого."],["Замечать беду заранее.","Не спасать мир до завтрака."],["Доделывать, а не только мечтать.","Придумывать лишнее. Оно и пригодится."],["Не принимать всё на свой счёт.","Слышать то, что стоит за словами."]];
const LINES=[
 {id:"bond",n:"Связь",c:"#ff4c9a",t:"Чем толще линия, тем крепче связь. Нажми на линию или процент."},
 {id:"laugh",n:"Смех",c:"#ffd23e",t:"От кого каждый смеётся сильнее всего.",from:1,v:(a,b,f)=>a.z[7]+b.z[7]*.35+b.z[8]*.2+f.friend/60,x:a=>[["W-H+","Шутит едко и точно в цель."],["I+H+","Несёт чушь, от которой невозможно остановиться."],["C-H+","Паникует так смешно, что паника проходит."],["M+H+","Начинает смеяться раньше, чем дошутит."],["S+H+","Одна тихая реплика, и всё, до слёз."],["H-","Шутит раз в год. Зато попадает."]],top:"Главный источник смеха"},
 {id:"night",n:"Опора",c:"#56e4ff",t:"К кому каждый пойдёт, когда плохо.",v:(a,b,f)=>sc(b,"W+B+")*.8+sc(b,"C+F+")*.4+f.friend/28,to:1,x:(a,b)=>[["F+","Услышит то, что не сказано."],["C+","Рядом сразу становится тише."],["W-","Скажет прямо, и полегчает."],["H+","Через минуту уже смешно."],["B+","Просто приедет."],["R+","Разложит беду на три шага."]],top:"Сюда идут за поддержкой"},
 {id:"lure",n:"Авантюры",c:"#ff8a3c",t:"Кто кого втянет в историю.",from:1,v:(a,b)=>sc(a,"T+I+")*.8+sc(a,"S-")*.4+a.z[10]*b.z[10]*.15+a.z[0]*b.z[0]*.1,x:a=>[["T+","«Выходи, я внизу». И всё."],["I+","Звучит безумно. Отказаться не получается."],["S-","«Там будут все». Значит, и ты."],["R+","Приносит план, где место уже занято тобой."],["H+","«Будет смешно». Будет."],["T-S+","Зовёт раз в сезон, поэтому отказать нельзя."]],top:"Все истории начинаются здесь"},
 {id:"calm",n:"Тишина",c:"#7fe0b0",t:"Рядом с кем каждому спокойнее всего.",from:1,v:(a,b,f)=>a.z[9]*.9+a.z[1]*.4+f.friend/35,x:a=>[["C+","Говорит «разберёмся», и вы правда разбираетесь."],["O+","Раскладывает панику по пунктам."],["H+","Сбивает тревогу одной шуткой."],["W+","Обнимает раньше, чем спрашивает."],["C-","Садится рядом и волнуется за компанию. Помогает."],["F-","Спрашивает «и что?». Действительно, и что."]],top:"Главный источник спокойствия"},
 {id:"teach",n:"Уроки",c:"#b79bff",t:"Чему один может научить другого.",v:(a,b)=>Math.max(...a.z.map((x,i)=>Math.abs(x)>.6?Math.abs(x-b.z[i])*(Math.abs(x)>Math.abs(b.z[i])?1:.6):0)),top:"Больше всего уроков достаётся"},
 {id:"spark",n:"Искры",c:"#ff5a4a",t:"Где чаще всего заискрит и как это погасить."}
];
function arrows(ms,fit,L){
  const P=(a,b)=>fit.pairs.find(p=>p.a===a&&p.b===b||p.a===b&&p.b===a);
  if(L.id==="spark")return[...fit.pairs].map(p=>{const d=[0,1,4,5,6,7,9].map(i=>[Math.abs(p.a.z[i]-p.b.z[i])*(i===1||i===6?1.15:1),i]).sort((x,y)=>y[0]-x[0])[0];return{a:p.a,b:p.b,p,v:d[0]+(100-p.friend)/60,x:vr(DIFF[d[1]],pk(p)+"d")}}).sort((x,y)=>y.v-x.v).slice(0,Math.max(1,Math.min(ms.length,Math.ceil(fit.pairs.length*.6))));
  const said=new Map();
  return ms.map(me=>{
    const other=ms.filter(m=>m!==me).map(m=>[L.from?L.v(m,me,P(m,me)):L.v(me,m,P(me,m)),m]).sort((x,y)=>y[0]-x[0])[0][1],a=L.from?other:me,b=L.from?me:other;let x;
    if(L.id==="teach"){const i=[...Array(N).keys()].map(i=>[Math.abs(a.z[i]-b.z[i])*(Math.abs(a.z[i])>Math.abs(b.z[i])?1:.6)-(said.get(i)||0),i]).sort((p,q)=>q[0]-p[0])[0][1];said.set(i,(said.get(i)||0)+1.5);x=vr(TEACH[i][a.z[i]>b.z[i]?1:0],L.id+b.uid)}
    else{const t=by(L.to?b:a,L.x(a,b)).map(([v,t])=>[v-(said.get(t[0])||0)*.7,t]).sort((p,q)=>q[0]-p[0])[0][1],c=said.get(t[0])||0;said.set(t[0],c+1);x=t[(mixOf(view.group+L.id+t[0])+c)%t.length]}
    return{a,b,p:P(a,b),x};
  });
}

// награды парочкам
const DUO=[
 ["Нельзя оставлять без присмотра","Через час у них есть план и билеты. Обратных билетов нет.",(a,b)=>Math.min(sc(a,"T+I+"),sc(b,"T+I+"))],
 ["Могут молчать часами","И обоим кажется, что вечер удался.",(a,b)=>Math.min(a.z[5],b.z[5])],
 ["Поспорят из-за посуды","Одному важно помыть сразу. Другой уверен, что она отмокает.",(a,b)=>Math.abs(a.z[6]-b.z[6])*.55],
 ["Смеются, а никто не понял над чем","Объяснить не могут. Пробовали, стало ещё смешнее.",(a,b)=>Math.min(a.z[7],b.z[7])],
 ["Приедут раньше скорой","Если беда, звоните кому угодно из них. Приедут оба.",(a,b)=>Math.min(sc(a,"B+W+"),sc(b,"B+W+"))],
 ["Будут спорить до утра","Оба правы. Оба это знают. Поэтому и не заканчивают.",(a,b)=>Math.min(sc(a,"W-A+"),sc(b,"W-A+"))+.4],
 ["Клуб «а вдруг»","Вдвоём у них продумано всё, включая метеорит.",(a,b)=>Math.min(-a.z[9],-b.z[9])],
 ["Ушли за водой и пропали","Встретили знакомых. Потом знакомых этих знакомых.",(a,b)=>Math.min(sc(a,"S-T+"),sc(b,"S-T+"))],
 ["Один придумал, другой сделал","Поодиночке это мечта и список дел. Вместе это готовая вещь.",(a,b)=>Math.max(Math.min(a.z[10],b.z[6]),Math.min(b.z[10],a.z[6]))],
 ["Плед и чай","Если грустно, садитесь между ними.",(a,b)=>Math.min(sc(a,"W+F+"),sc(b,"W+F+"))],
 ["Один газ, другой тормоз","Поэтому вы до сих пор целы.",(a,b)=>(Math.abs(a.z[0]-b.z[0])+Math.abs(a.z[4]-b.z[4]))*.32],
 ["Двое из ночной смены","После полуночи с ними говорят о настоящем.",(a,b)=>Math.min(-a.z[8],-b.z[8])],
 ["Сделают в срок","И за остальных тоже. Но припомнят.",(a,b)=>Math.min(sc(a,"O+A+"),sc(b,"O+A+"))],
 ["Солнце и плащ от дождя","Один видит радугу, другой заранее взял зонт.",(a,b)=>Math.abs(a.z[8]-b.z[8])*.5]
];
function duos(fit){
  const use=new Map(),out=[],all=some(DUO,20,"duo",x=>x[0]).map(d=>({d,L:fit.pairs.map(p=>[d[2](p.a,p.b),p]).sort((x,y)=>y[0]-x[0])})).sort((x,y)=>y.L[0][0]-x.L[0][0]);
  for(const x of all){const s=x.L.map(([v,p])=>[v-(use.get(p)||0)*.6,p,v]).sort((a,b)=>b[0]-a[0])[0];if(s[2]<.7)continue;use.set(s[1],(use.get(s[1])||0)+1);out.push({t:x.d[0],x:x.d[1],p:s[1]});if(out.length===8)break}
  return out;
}
// шуточная статистика
function numbers(ms){
  const n=ms.length,A=k=>mean(ms.map(m=>sc(m,k))),T=k=>Math.max(...ms.map(m=>sc(m,k))),pl=(v,a,b,c)=>[v.toLocaleString("ru-RU"),plural(v,a,b,c)],late=Math.round(ms.reduce((s,m)=>s+lim(9-sc(m,"O+")*8-sc(m,"T+")*2,0,40),0)),end=lim(22.5+A("S-")*1.3+A("T+")*.5+A("B+")*.5+n*.2,20.5,29),hh=Math.floor(end)%24,mm=Math.floor(end*2)%2?30:0;
  const q=(v,t)=>[v[0],v[1]+" "+t];
  return some([...NUMS(ms),
   q(pl(late,"минута","минуты","минут"),"вы опоздаете на встречу, если сложить всех"),
   q(pl(Math.round(lim(Math.exp(3.4+A("S-")*.45+A("H+")*.3)*n*.8,4,990)),"сообщение","сообщения","сообщений"),"в день будет в общем чате"),
   [Math.round(lim(46+A("O+")*15+T("O+R+")*7-(n-2)*5+A("B+")*6,4,97))+"%","шанс, что «надо бы встретиться» закончится встречей"],
   q(pl(Math.round(lim(24+A("W+")*9+A("C+")*6-sdev(ms.map(m=>m.z[0]))*6,2,70)),"минута","минуты","минут"),"до первого спора, куда пойти поесть"),
   [`${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}`,"закончится вечер, на который вышли «на часик»"],
   q(pl(Math.round(lim(n*.5-A("O+")*1.7*n*.5+.6,0,14)),"вещь","вещи","вещей"),"потеряете в одной поездке"),
   q(pl(Math.round(lim(5+A("H+")*5+A("I+")*3+A("B+")*2+n,1,40)),"шутка","шутки","шуток"),"поймёте только вы"),
   q(pl(Math.round(lim(3+A("C-")*3+A("F+")*2,0,14)*n/2),"раз","раза","раз"),"за вечер кто-то спросит «точно всё нормально?»"),
   q(pl(Math.round(lim(2.4+A("T-")*1.3+A("B+")+n*.4,1,11)),"раз","раза","раз"),"скажете «ну всё, идём», прежде чем выйти"),
   q(pl(Math.round(lim(2+T("S-F+")*3+A("B+")*2,0,20)),"голосовое","голосовых","голосовых"),"длиннее трёх минут придёт за неделю")],8,"num");
}
// на ком всё держится: насколько слабее связи без каждого
const glue=(ms,fit)=>ms.map(m=>({m,d:fit.pairs.filter(p=>p.a===m||p.b===m).reduce((s,p)=>s+p.total,0)/(ms.length-1)})).sort((a,b)=>b.d-a.d);
function bestTrio(ms,fit){let b=null;for(let i=0;i<ms.length;i++)for(let j=i+1;j<ms.length;j++)for(let k=j+1;k<ms.length;k++){const t=[ms[i],ms[j],ms[k]],v=Math.round(mean(fit.pairs.filter(p=>t.includes(p.a)&&t.includes(p.b)).map(p=>p.total)));if(!b||v>b.v)b={t,v}}return b}
function missing(ms){
  const SC=scenesOf(),now=SC.map(S=>scene(ms,S)),have=new Set(ms.map(m=>m.h));let b=null;
  CHARS.forEach((c,h)=>{if(have.has(h))return;const x=[...ms,{h,z:c.s,name:c.n}],d=SC.map((S,i)=>{const r=scene(x,S);return[r.p-now[i].p,r,now[i]]}),v=mean(d.map(q=>q[0]));if(!b||v>b.v)b={c,v,up:d.sort((p,q)=>q[0]-p[0])[0]}});
  return b;
}

// места: все на одной шкале, у первого и последнего своя подпись
const PLACES=[
 ["Надёжность","O+B+","Сказано, значит сделано.","Обещает искренне. В этом вся беда."],
 ["Подъём утром","O+T+","Уже на ногах и уже бодро поёт.","Будильник слышат все, кроме хозяина."],
 ["Деньги","R+O+","Знает, сколько стоит всё, и помнит, кто кому должен.","Деньги были. Куда делись, загадка."],
 ["Драма","F+C-","Из лифта сделает сериал на три сезона.","Драма? Где? А, это."],
 ["Храбрость","C+T+","Сначала прыгнет, потом посмотрит вниз.","Подержит ваши куртки."],
 ["Ответы в чате","B+S-","Отвечает, пока ты ещё печатаешь.","Прочитает. Подумает. Забудет."],
 ["Секреты","F+S+","Сейф. С хорошей охраной.","Уже знают двое. По секрету."],
 ["Упрямство","A+W-","Спорит даже с навигатором.","«Как скажете». И правда как скажете."],
 ["Еда для всех","W+O+","С этим человеком никто не останется голодным.","Приносит с собой только аппетит."],
 ["Безумные идеи","I+T+","Каждая вторая фраза начинается с «а что если».","Голос разума. Иногда единственный."],
 ["Смех","H+","Смешит, даже когда просто читает меню.","Улыбнётся один раз. Но вы запомните."],
 ["Терпение","T-C+","Дождётся автобуса, который отменили.","Ждёт уже целую минуту. Невыносимо."]
];
const placePct=v=>Math.round(lim(50+v*17,5,99));
// то же о человеке со стороны: [сила −, сила +, обратная −, обратная +]
const ABOUT=[
["Не спешит и поэтому замечает больше остальных.","Начинает раньше, чем остальные договорились.","Собирается так долго, что можно успеть поесть.","Прибегает на финиш раньше, чем узнаёт, куда все шли."],
["Говорит правду, даже когда все вежливо кивают.","Рядом сразу тепло, даже если молчать.","Иногда правда прилетает раньше, чем «привет».","Терпит до последнего, а потом обижается сразу за всё."],
["Не держит и не давит. Рядом легко дышать.","Своих не бросает. Совсем.","Может исчезнуть на неделю и не понять, что такого.","Переживает, если вы не написали, что доехали."],
["Умеет радоваться тому, что уже есть.","Видит цель и идёт, даже когда скучно.","Хорошая возможность может пройти мимо под тёплый чай.","Отдыхает так же серьёзно, как работает."],
["Чует верный ход раньше, чем находит причину.","Считает на три шага вперёд.","Решает быстро, объясняет потом. Если вспомнит.","Может час выбирать чайник по отзывам."],
["Находит общий язык даже с автоответчиком.","Слушает так, что рядом хочется договорить.","В тишине начинает переставлять мебель.","Пропадает с вечеринки, и никто не видел когда."],
["Не теряется, когда всё пошло не так.","У этого человека всё на своих местах, и люди тоже.","Ключи, телефон и паспорт живут своей жизнью.","Чужой беспорядок ощущает физически."],
["С важным сюда можно прийти без опаски.","Из любой беды делает анекдот.","Шутку приходится объяснять. С примерами.","Шутит и там, где стоило помолчать."],
["Не врёт, что всё хорошо, и от этого легче.","Приносит с собой хорошую погоду.","Видит тучу там, где ещё только облачко.","Верит, что всё само наладится. Иногда зря."],
["Замечает проблему раньше, чем она случилась.","Когда всё горит, спрашивает, где вода.","Проверяет утюг из другого города.","Может спокойно проспать настоящую беду."],
["Стоит на земле. На такую опору можно поставить дом.","Видит то, чего ещё нет.","Странные идеи отменяет, не дослушав.","Может уйти в мысли и пропустить свою остановку."],
["Чужие слова отскакивают, и это бережёт нервы всем.","Слышит то, что вы не сказали.","Намёк поймёт, если его объяснить.","Одно слово может звенеть в голове неделю."]];
// ——— прогноз на день и колода вопросов ———
// День общий для всех и меняется в полночь по Москве. Случайность одна на компанию: у всех на экране одно и то же.
const today=()=>Math.floor((Date.now()+108e5)/864e5),dayKey=d=>"d"+d;
// колода: у каждой компании свой порядок, повторов нет, пока не кончится вся
const deck=(id,L,d,k)=>L.map((x,i)=>[mixOf(id+k+i),x]).sort((a,b)=>a[0]-b[0])[d%L.length][1];
// вопросы: [у кого это в характере, вопрос]
const DAILY=`R-T+|Кто первым попадёт в тюрьму? За глупость
T+I+|Кто сбежит из дома, чтобы стать цирковым артистом
C-|Кто не переживёт фильм ужасов до конца
A+W-|Кто захватит мир, если дать неделю
O-|У кого в телефоне сейчас 3% заряда
S-H+|Кто через час станет лучшим другом таксиста
B+F+|Кто будет плакать на чужой свадьбе
W-|Кому нельзя показывать новую стрижку
R-|Кто купит то, что не нужно, потому что была скидка
O-T-|Кто опоздает на собственный день рождения
F+C-|Кто перечитает переписку и найдёт, на что обидеться
I+R-|Кто поверит в самую безумную теорию
H+|Кто засмеётся там, где смеяться нельзя
S+|Кто сделает вид, что телефон разрядился
A+|Кто даст интервью, хотя никто не просил
O+R+|Кто выживет на необитаемом острове
W+R-|Кого проще всего уговорить на что угодно
B-|Кто может переехать в другую страну и сказать об этом потом
T+|Кто нажмёт красную кнопку, если на ней написано «не нажимать»
M-|Кто делает селфи с лицом «жизнь тлен»
H+O-|Кто придёт на экзамен без ручки, но с шуткой
F+W+|Кому рассказывают секреты даже незнакомцы
W-A+|С кем лучше не играть в «Монополию»
S-|Кто ответит на кружочек кружочком на пять минут
C+|Кто уснёт во время землетрясения
O+|У кого дома есть специальный пакет для пакетов
I+M-|Кто пишет стихи и никому не показывает
T-|Кто будет выбирать кино дольше, чем идёт кино
B+|Кто до сих пор помнит, кто кому сколько должен с седьмого класса
R+|Кто читает отзывы на зубную щётку
M+|Кто скажет «зато погода хорошая», когда всё горит
A-|Кто мечтает стать котом
S-T+|Кто потеряется в чужом городе и вернётся с новыми друзьями
C-O+|Кто приедет в аэропорт за пять часов
H+I+|Чья жизнь больше всего похожа на сериал
W+|Кто приведёт домой бездомного щенка. Третьего
W-H+|Кто даст тебе прозвище на всю жизнь
O-R-|Кто оставит паспорт в холодильнике
F-|Кто не поймёт, что с ним флиртуют
F+|Кто поймёт всё по одной точке в конце сообщения
A+O+|Кто станет начальником остальных
T+C+|Кто первым прыгнет с парашютом
C-T-|Кто первым откажется прыгать с парашютом
B+W+|Кому можно позвонить из полиции
S+M-|Кто исчезнет с вечеринки, и никто не заметит когда
S-A+|Кто попадёт в телевизор
R+W-|Кто выиграет спор, даже если ошибается
I+|Кто назовёт ребёнка так, что в загсе переспросят
H-|Кому лучше не рассказывать анекдоты
O-I+|Кто начнёт ремонт и бросит на второй стене
M+T+|Кто бодрый в семь утра и бесит этим всех
M-R+|Кто первым скажет «я так и знал»
W+O+|Кто даст тебе с собой контейнер с едой
B-S+|Кто не ответит неделю, а потом напишет «привет, как ты»
A+T+|Кто заболеет и всё равно придёт
R-B+|Кто напишет бывшим в два часа ночи
O+W-|Кто сделает замечание чужим детям
I+S+|Кто разговаривает сам с собой. И интересно
C-F+|Кто загуглит симптом и попрощается с близкими
C+H+|Кто пошутит в кабинете стоматолога
T+O-|Кто выйдет из дома в разных носках
R+C+|Кому доверить пароль от всего
S-W+|Кто знает, как дела у продавщицы из соседнего магазина
W-C+|Кто скажет официанту, что суп холодный
W+C-|Кто съест холодный суп и скажет спасибо
A+R-|Кто поставит всё на красное
M+H+|Кто поёт в машине громче радио
F+I+|Кому снятся сны на четыре серии
T-H+|Кто скажет «сейчас» и придёт через сорок минут
O+B+|Кто хранит все чеки и все открытки
B-T+|Кто удалит чат и пожалеет через минуту
I-R+|Кто испортит фокус, объяснив его
F-W-|Кто скажет правду, о которой не спрашивали
S+R+|Кто знает про всех всё, но молчит
H+W+|С кем не страшно застрять в очереди на три часа
C-B+|Кто напишет «ты доехал?», когда ты ещё в пути
A-M+|Кто счастлив с пачкой чипсов и сериалом
A+M-|Кто получил пятёрку и расстроился
T+W+|Кто сорвётся помогать, не спросив, что случилось
O-B-|Кто забудет, что вы сегодня встречаетесь
R-H+|Кто сделает татуировку с ошибкой и полюбит её
O+M-|Кто проверит, выключен ли утюг, хотя утюга нет
I+B-|Кто будет жить в фургоне и вести блог
S-C-|Кто боится оставаться дома в одиночестве
A+S+|Кто добьётся всего молча, а вы узнаете из новостей
W-T+|Кто поругается в комментариях с незнакомцем
F+H+|Кто умеет изобразить каждого из вас
C+T-|Кто спокойно доест, пока все бегут
M-F+|Кто слушает грустную музыку, чтобы стало ещё грустнее
R+I+|Кто провернёт идеальное ограбление
W+F-|Кто обнимет так, что хрустнет`.split("\n").map(l=>l.split("|"));
// у каждой компании свой порядок, повторов нет, пока не кончатся все
const orderQ=(()=>{const m={};return t=>m[t]||(m[t]=DAILY.map((q,i)=>[mixOf(t+"~q~"+q[1]),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]))})();

const SKY=[["Ясно, местами смешно","Сегодня легко договориться о встрече. Пользуйтесь, такое не каждый день."],["Штормовое предупреждение","Слова сегодня острее обычного. Перед отправкой перечитайте дважды."],["Магнитная буря","Всё идёт не по плану, и это лучшее, что могло случиться."],["Густой туман","Никто никого не понимает. Пишите коротко и по делу."],["Тепло и без ветра","Хороший день, чтобы сказать спасибо. Без повода."],["Переменная драматичность","С утра смешно, к вечеру серьёзно. Потом опять смешно."],["Звездопад идей","Половина сегодняшних идей гениальна. Угадать бы, какая."],["Сонный антициклон","Сил нет ни у кого. Отложите всё, что можно отложить."],["Град из сообщений","В чате сегодня будет жарко. Кто-то выключит звук."],["Полнолуние","Тянет на откровенность. Осторожнее с голосовыми после полуночи."],["Северное сияние","Редкий день: можно попросить о том, о чём давно стесняешься."],["Лёгкий хаос","Кто-то всё перепутает. Но выйдет интереснее."],["Затишье","Подозрительно спокойно. Наслаждайтесь, завтра наверстаете."],["Порывистый ветер","Планы сдует. Держите под рукой запасной."]];
// из-за чего поссорятся: {A} с высокой чертой, {B} с низкой
const RIFT={
 0:["{A} уже решает, а {B} ещё думает. Заискрит на слове «ну?».","{A} пишет «выходи», {B} отвечает «сейчас». Это «сейчас» и станет проблемой.","{A} торопит, {B} из принципа идёт медленнее."],
 1:["{B} скажет правду, а {A} услышит в ней обиду.","{A} хочет помочь, {B} об этом не просит.","{B} ответит одним словом. {A} будет думать над ним весь день."],
 2:["{A} напишет и будет ждать. {B} увидит и забудет ответить.","{A} хочет увидеться, {B} хочет, чтобы никто ничего не хотел.","{B} не расскажет новость, а {A} узнает её от других."],
 4:["{A} спросит «а ты посчитал?», и у {B} испортится настроение.","{B} уже всё решает сердцем. {A} приходит с таблицей.","{A} найдёт дыру в плане. {B} впервые узнает, что был план."],
 5:["{B} позовёт гостей. {A} узнает об этом от гостей.","{B} хочет поговорить, {A} хочет, чтобы все замолчали.","{A} тихо уйдёт. {B} громко спросит куда."],
 6:["{B} что-то потеряет, а {A} знает, где это лежало бы, если бы лежало на месте.","{A} ждёт к семи. {B} выходит в семь.","{A} сделает всё за {B} и напомнит об этом трижды."],
 7:["{A} пошутит. {B} в этот момент серьёзно.","{B} начнёт важный разговор, {A} ответит мемом.","{A} смеётся, {B} спрашивает «что смешного?»."],
 9:["{B} волнуется, а {A} отвечает «да забей». Так делать не надо.","{B} в пятый раз спросит «точно?». {A} в пятый раз вздохнёт.","{A} сохраняет каменное лицо, и {B} это бесит."]};
const CALM=["Поможет еда. Любая.","Лечится одним звонком вместо двадцати сообщений.","Кто первым пошлёт смешную картинку, тот и победил.","Разойдитесь на час. Потом даже не вспомните, о чём спорили.","Просто скажите «ладно, твоя правда». Один раз не считается.","Пусть спор рассудит кто-то третий. Или жребий.","Начните фразу со слова «слушай», а не со слова «ты».","Сначала чай, потом выяснение."];
const HERO=[["W+B+","{A} сегодня спасёт чьё-то настроение."],["C+","{A} сегодня за взрослого."],["T+","{A} сегодня скажет «поехали», и лучше поехать."],["I+","{A} сегодня придумает что-то странное. Соглашайтесь."],["O+","{A} сегодня помнит всё, что забыли остальные."],["H+","{A} сегодня в ударе. Сидите рядом."],["F+","{A} сегодня видит вас насквозь. Не врите."],["R+","{A} сегодня даст совет. Он окажется верным."],["A+","{A} сегодня может всё. Просите о помощи сейчас."],["M+","{A} сегодня заряжает людей, как розетка."],["W-","{A} сегодня скажет то, что все боялись сказать."],["S+","{A} сегодня молчит. Значит, что-то знает."]];
const DARE=["{A} и {B} до вечера общаются только вопросами.","{A} присылает {B} самое старое общее фото.","{A} угадывает, что {B} ест прямо сейчас. Проверяйте фотографией.","{A} и {B} меняются заставками на телефоне. На сутки.","{A} говорит {B} три хорошие вещи. Без шуток. Ну ладно, с одной.","{A} выбирает {B} песню на день. Слушать до конца.","{B} описывает тремя словами, какой человек {A}. Остальные голосуют, правда ли.","{A} и {B} молчат в чате два часа. Кто сорвётся, угощает.","{A} рассказывает, с чего началась дружба. {B} поправляет неточности.","{B} весь день зовёт {A} «шеф».","{A} и {B} планируют встречу за пять минут. Время пошло.","{A} рисует {B} за тридцать секунд. Рисунок в общий чат.","{B} придумывает {A} новое прозвище. Живёт до полуночи.","{A} присылает {B} голосовое голосом сказочника.","{A} и {B} находят, в чём они одинаковые. Что-то странное.","{B} задаёт {A} один честный вопрос. Отвечать обязательно."];
function forecast(id,ms,fit,d=today()){
  const s=id+"."+d,R=k=>mixOf(s+k)/4294967296,P=[...fit.pairs].sort((a,b)=>a.total-b.total),p=P[Math.floor(R("r")**1.8*P.length)];
  // черта, по которой эти двое дальше всего; через день берём вторую
  const ax=Object.keys(RIFT).map(i=>[Math.abs(p.a.z[i]-p.b.z[i]),+i]).sort((x,y)=>y[0]-x[0])[R("x")<.6?0:1][1],hi=p.a.z[ax]>=p.b.z[ax]?p.a:p.b,lo=hi===p.a?p.b:p.a;
  const hero=deck(id,HERO,d,"h"),H=ladder(ms,hero[0])[0].m;
  const q=fit.pairs[mixOf(s+"d")%fit.pairs.length],sw=R("w")<.5;
  return{sky:deck(id,SKY,d,"s"),rift:{p,t:deck(id,RIFT[ax],d,"t"+ax),A:hi,B:lo,calm:deck(id,CALM,d,"c")},hero:{t:hero[1],A:H},dare:{t:deck(id,DARE,d,"d"),A:sw?q.a:q.b,B:sw?q.b:q.a}};
}

// ——— «Кто сегодня?»: что решаем ———
// [номер, название, кто выигрывает забег (1) или проигрывает (0), у кого шансов больше, итог, почему если это в характере, почему если нет]
const TOPICS=[
 ["dish","Кто моет посуду",0,"O-","{A} моет посуду",["Половина этих кружек как раз отсюда.","Сковородка «отмокает» с прошлой недели. Время пришло."],["Кружек за собой не оставляет, но жребий бессердечен.","Несправедливо. Зато чисто будет."]],
 ["pay","Кто платит",0,"R-","{A} платит",["Скидки, доставки, «один раз живём». Ещё раз не повредит.","Деньги всё равно долго не задержались бы."],["Кошелёк открывается со скрипом. Дайте минуту.","Чек будет изучен до последней строчки."]],
 ["film","Кто выбирает фильм",1,"I+","{A} выбирает фильм",["Готовьтесь к чему-то странному и с субтитрами.","Вы такого ещё не видели. Возможно, не зря."],["Будет то, что все уже видели. Зато без риска.","Комедия. Можно выдыхать."]],
 ["food","Кто решает, где едим",1,"A+","{A} решает, где едим",["Решение принято, обсуждению не подлежит.","Спорить можно, но столик уже заказан."],["«Мне всё равно» сегодня не ответ.","Дайте три варианта, иначе умрёте с голоду."]],
 ["shop","Кто идёт в магазин",0,"T+","{A} идёт в магазин",["Уже в куртке. Забудет половину списка.","Пять минут туда, пять обратно. Хлеба не будет."],["Соберётся к закрытию. Но соберётся.","Напишите список. И ещё раз напишите."]],
 ["trash","Кто выносит мусор",0,"O-","{A} выносит мусор",["Мимо пакета сегодня уже кто-то проходил. Дважды.","Пакет стоит у двери и ждёт именно тебя."],["Вынесет всё равно, даже без жребия.","Справедливости нет, есть пакет."]],
 ["call","Кто звонит и заказывает",0,"S-","{A} звонит",["Заодно узнает, как дела у оператора.","Разговоры с незнакомцами тут в радость."],["Сначала отрепетирует разговор. Это нормально.","Будет надеяться, что есть заказ через сайт."]],
 ["drive","Кто за рулём",0,"C+","{A} за рулём",["Доедете спокойно и под нормальную музыку.","Нервы крепкие, бак полный."],["Пристегнитесь и не комментируйте.","Навигатор уже волнуется."]],
 ["sorry","Кто извиняется первым",0,"W+","{A} извиняется первым",["Сделает это красиво, и всем станет стыдно.","Слово «прости» здесь уже наготове."],["Это будет «ну извини». Принимайте, это максимум.","Сквозь зубы, но считается."]],
 ["wake","Кто всех будит",0,"O+T+","{A} всех будит",["Без будильника и без жалости.","В семь утра. С песней."],["Поставьте ещё один будильник. На всякий случай.","Разбудит. К обеду."]],
 ["first","Кто начинает",1,"T+","{A} начинает",["Даже жребий не успел закончиться.","Остальным приготовиться."],["Сейчас. Почти. Ещё секунду.","Подумает и пойдёт. Не торопите."]],
 ["wish","Кто загадывает желание",1,"M+","{A} загадывает желание",["Будет что-то весёлое. Наверное.","Остальные исполняют. Таковы правила."],["Попросит, чтобы все помолчали.","Скромное, но с подвохом."]]
];

// ——— двор: сущности компании живут рядом и дурачатся ———
// Двигаются только transform и opacity. Когда двора не видно, всё стоит.
const FX={heart:'<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z" fill="#ff4c9a"/>',note:'<path d="M9 18V4l11-2v13" fill="none" stroke="#56e4ff" stroke-width="2.6"/><circle cx="6" cy="18" r="3.4" fill="#56e4ff"/><circle cx="17" cy="16" r="3.4" fill="#56e4ff"/>',bang:'<path d="M10 2h5l-1 13h-3zM10.5 18h4v4h-4z" fill="#ffd23e"/>',zzz:'<path d="M4 6h10L4 18h10M16 3h5l-5 6h5" fill="none" stroke="#c9c0f5" stroke-width="2.4"/>',star:'<path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#d7ff3e"/>',drop:'<path d="M12 2c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z" fill="#6fb6ff"/>',crumb:'<circle cx="12" cy="12" r="5" fill="#ffe2b8"/>',puff:'<circle cx="12" cy="12" r="8" fill="#8f80cf" opacity=".6"/>'};
// значок каждой стихии: им сущности обмениваются, когда встречаются
const EFX={fire:'<path d="M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 1-6 1-10z" fill="#ff7a2f"/>',storm:'<path d="M13 1L4 14h6l-1 9 10-14h-7z" fill="#b58cff"/>',light:'<circle cx="12" cy="12" r="5" fill="#ffd45e"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M7 17l-3 3" stroke="#ffd45e" stroke-width="2.4"/>',water:'<path d="M12 2c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z" fill="#37b3e6"/>',stone:'<path d="M4 17l3-9 7-3 6 6-1 8H6z" fill="#c79a63"/>',ice:'<path d="M12 1v22M2.5 6.5l19 11M21.5 6.5l-19 11" stroke="#8fd8f5" stroke-width="2.6"/>',wind:'<path d="M2 9h12a4 4 0 1 0-4-4M2 14h16a4 4 0 1 1-4 4" fill="none" stroke="#7fd9b4" stroke-width="2.6"/>',void:'<path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" fill="#8a6bff"/>',gravity:'<circle cx="12" cy="12" r="6" fill="#ff7d9c"/><ellipse cx="12" cy="12" rx="11" ry="3.5" fill="none" stroke="#ffd0dc" stroke-width="1.8"/>'};
const THING={rocket:'<svg viewBox="0 0 40 40"><path d="M20 3c6 5 8 11 8 18l-3 7H15l-3-7c0-7 2-13 8-18z" fill="#ff4c9a"/><circle cx="20" cy="16" r="4" fill="#fff3d6"/><path d="M12 20l-6 9 9-1zM28 20l6 9-9-1z" fill="#8a6bff"/><path d="M16 29h8l-4 9z" fill="#ffc46b"/></svg>',

 ball:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#ff4c9a"/><path d="M20 2a18 18 0 0 1 0 36c7-10 7-26 0-36zM3 14c10 6 24 6 34 0v12c-10-6-24-6-34 0z" fill="#fff" opacity=".85"/><circle cx="20" cy="20" r="18" fill="none" stroke="#170d3c" stroke-width="2"/></svg>',
 bun:'<svg viewBox="0 0 60 44"><path d="M4 34C4 14 18 4 30 4s26 10 26 30c0 5-6 8-26 8S4 39 4 34z" fill="#fff3df" stroke="#170d3c" stroke-width="2"/><path d="M30 6c-3 5-3 9 0 13M30 6c5 3 8 7 9 12M30 6c-5 3-8 7-9 12" fill="none" stroke="#e3b98a" stroke-width="2.5" stroke-linecap="round"/><circle cx="30" cy="8" r="3" fill="#ff4c9a"/></svg>',
 speaker:'<svg viewBox="0 0 44 60"><rect x="2" y="2" width="40" height="56" rx="6" fill="#241a4c" stroke="#d7ff3e" stroke-width="2.5"/><circle cx="22" cy="18" r="8" fill="#0c0922" stroke="#56e4ff" stroke-width="2.5"/><circle cx="22" cy="41" r="12" fill="#0c0922" stroke="#ff4c9a" stroke-width="2.5"/><circle cx="22" cy="41" r="4" fill="#ff4c9a"/></svg>',
 brolly:'<svg viewBox="0 0 120 90"><path d="M60 14v62a8 8 0 0 0 16 0" fill="none" stroke="#f4f1ff" stroke-width="4" stroke-linecap="round"/><path d="M4 52C6 22 32 8 60 8s54 14 56 44c-8-7-18-7-28 0-8-7-18-7-28 0-10-7-20-7-28 0-10-7-20-7-28 0z" fill="#d7ff3e" stroke="#170d3c" stroke-width="2.5"/></svg>',
 bush:'<svg viewBox="0 0 110 60"><path d="M6 58c-8-16 4-28 16-26C22 14 42 6 54 16c12-12 34-4 34 14 14-2 22 14 14 28z" fill="#1f8a5b" stroke="#0c2b22" stroke-width="2.5"/><g fill="#ff8fc4"><circle cx="30" cy="38" r="3.5"/><circle cx="56" cy="28" r="3.5"/><circle cx="80" cy="42" r="3.5"/></g></svg>',
 cat:'<svg viewBox="0 0 60 50"><path d="M14 48c-6-14 0-26 10-28L20 6l10 7h8l9-8-1 15c7 6 6 20 2 28z" fill="#0c0922" stroke="#ff4c9a" stroke-width="1.5"/><path d="M48 46c12 0 12-12 6-16" fill="none" stroke="#0c0922" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="24" r="3.5" fill="#d7ff3e"/><circle cx="40" cy="24" r="3.5" fill="#d7ff3e"/></svg>'};
const WISH=[["Чтобы никто никуда не спешил.","Чтобы завтра началось сегодня."],["Чтобы все говорили прямо.","Чтобы всем было тепло."],["Дорогу. И чтобы без вопросов.","Чтобы мы не потерялись."],["А мне и так хорошо.","Не скажу. Но вы увидите."],["Что-нибудь. Сюрприз!","Чтобы план сработал."],["Ещё больше гостей!","Один тихий вечер."],["Найти второй носок.","Чтобы все пришли вовремя."],["Это личное.","Такую же звезду, но с пультом."],["Чтобы ночь была длиннее.","Чтобы у всех сбылось!"],["Чтобы это была не комета.","Да всё уже есть."],["Новую крышу. Старая течёт.","Дракона. Маленького."],["Поесть.","Чтобы никто не грустил."]];
// что скажет, если нажать: по самой яркой черте, [минус, плюс]
const QUIP=[["Я не медленно. Я красиво.","Ну что, побежали?"],["Скажу честно. Садись.","Чай будешь?"],["Я скоро вернусь. Наверное.","Никуда без вас."],["Лежать тоже достижение.","А давайте на время?"],["Сердце сказало прыгать.","Высота прыжка рассчитана."],["О, люди! Ещё люди!","Я здесь, просто тихо."],["Где мой хвост? А, вот.","У меня тут всё по местам."],["Это был серьёзный прыжок.","Щекотно!"],["Красиво темнеет.","Какой хороший день!"],["А двор точно не упадёт?","Всё под контролем. Чьим-то."],["Это просто двор.","А если это палуба корабля?"],["Нормально всё.","Кто-то сейчас загрустил. Чувствую."]];
// кто кого: оценка пары, подпись, сама сценка
const SKITS=[
 {id:"ride",f:(a,b)=>sc(a,"T+H+")+sc(b,"C+")*.5,cap:"{A} запрыгивает на голову. {B} и ухом не ведёт.",async go(S,a,b){await S.near(a,b,120);await S.leap(a,b.x,S.h*.78,70);S.squash(b);S.say(a,"Отсюда видно всё!");await S.wait(1500);S.look(b,1);await S.wait(700);await S.wobble(a,b);S.look(b,0);await S.leap(a,b.x+S.side(a,b)*S.w*.95,0,30);S.fx(a,"puff",3);S.squash(a)}},
 {id:"chase",f:(a,b)=>sc(a,"T+")+sc(b,"T+")*.7+sc(b,"H+")*.4,cap:"{A} догоняет, {B} убегает. Зачем, уже никто не помнит.",async go(S,a,b){S.say(b,"Не поймаешь!");await S.wait(700);const l=S.w*.6,r=S.W-S.w*.6;let to=b.x<S.W/2?r:l;for(let i=0;i<3;i++){const p=S.run(b,to,900);await S.wait(170);await S.run(a,to+(to===r?-1:1)*S.w*.8,900);await p;to=to===r?l:r}S.fx(a,"drop",2);S.say(a,"Перерыв.");S.squash(b);await S.wait(1300)}},
 {id:"joke",f:(a,b)=>sc(a,"H+")*1.2+sc(b,"M+H+")*.6,cap:"{A} шутит. {B} сейчас упадёт от смеха.",async go(S,a,b){await S.near(a,b,30);S.look(a,2);S.say(a,["Заходит кот в интернет…","И тут я понимаю: это не мой зонт!","А он ей: «Мяу». Представляете?"][S.turn%3]);await S.wait(1700);S.look(b,1);S.fx(b,"note",4);await Promise.all([S.laugh(b,6),S.laugh(a,3)]);await S.roll(b);S.look(a,0);S.look(b,0)}},
 {id:"five",f:(a,b)=>2.2-Math.abs(a.z[0]-b.z[0])*.6+sc(b,"W+")*.3,cap:"{A} и {B}: «Дай пять!» С первого раза мимо.",async go(S,a,b){await S.near(a,b,34);await Promise.all([S.leap(a,a.x+S.side(b,a)*14,0,60),S.leap(b,b.x+S.side(a,b)*14,0,90)]);S.say(b,"Ещё раз!");await S.wait(900);const p=S.calm(Promise.all([S.leap(a,a.x,0,96),S.leap(b,b.x,0,96)]));await S.wait(260);S.fx(a,"star",6,S.side(b,a)*S.w*.4);await p}},
 {id:"wake",f:(a,b)=>sc(b,"T-O-")+sc(a,"T+")*.7,cap:"{B} спит. {A} знает, что делать.",async go(S,a,b){S.look(b,1);S.fx(b,"zzz",2);await S.wait(1200);S.fx(b,"zzz",2);await S.near(a,b,40);for(let i=0;i<3;i++){await S.leap(a,a.x,0,40+i*26);S.squash(a);S.jolt(b,8+i*8)}S.look(b,2);S.fx(b,"bang",1);S.say(b,"Я не сплю!");await S.wait(1400);S.look(b,0)}},
 {id:"boo",f:(a,b)=>sc(a,"H+T+")*.8-b.z[9],cap:"{A} подкрадывается. {B} пока не знает.",async go(S,a,b){S.face(b,S.side(a,b)*-1);await S.run(a,b.x+S.side(b,a)*-S.w*.9,1700,true);S.say(a,"БУ!");S.fx(b,"bang",3);S.look(b,2);await S.leap(b,b.x+S.side(a,b)*50,0,130);S.squash(b);S.laugh(a,4);await S.wait(900);S.toward(b,a);S.look(b,0);S.say(b,"Очень смешно.");await S.wait(1200)}},
 {id:"argue",f:(a,b)=>sc(a,"W-A+")+sc(b,"W-A+")+.6,cap:"{A} и {B} выясняют, кто выше.",async go(S,a,b){await S.near(a,b,16);for(let i=0;i<3;i++){S.fx(a,"bang",1);await S.leap(a,a.x,0,46+i*18);S.fx(b,"bang",1);await S.leap(b,b.x,0,56+i*18)}const c=S.other(a,b,"W+C+");if(c){await S.run(c,(a.x+b.x)/2,900);S.jolt(a,10);S.jolt(b,10);S.say(c,"Одинаковые. Идём есть.")}else S.say(b,"Ладно. Ничья.");await S.wait(1500);S.fx(c||a,"heart",3)}},
 {id:"comfort",f:(a,b)=>-b.z[8]+sc(a,"W+F+")*.8,cap:"{B} грустит. {A} просто садится рядом.",async go(S,a,b){S.look(b,1);S.fx(b,"drop",2);await S.wait(900);await S.near(a,b,6);S.lean(a,S.side(b,a)*7);S.lean(b,S.side(a,b)*7);await S.wait(700);S.fx(b,"heart",3);S.look(b,2);S.say(b,"Спасибо.");await S.wait(1500);S.lean(a,0);S.lean(b,0);S.look(b,0)}},
 {id:"late",f:(a,b)=>sc(a,"O-")*1.2+sc(b,"O+")*.6,cap:"{A} «уже почти на месте». {B} смотрит на часы.",async go(S,a,b){const x=a.x,e=x<S.W/2?-S.w:S.W+S.w;await S.run(a,e,700);S.look(b,2);S.say(b,"И где?");await S.wait(1500);S.look(b,1);await S.wait(900);await S.run(a,x,900);S.fx(a,"puff",4);S.say(a,"Пробки! Во дворе!");S.look(b,0);await S.wait(1500)}},
 {id:"over",f:(a,b)=>sc(a,"T+S-")*1.1,all:1,cap:"{A} прыгает через всех подряд.",async go(S,a){const r=S.L.filter(x=>x!==a).sort((p,q)=>p.x-q.x);await S.run(a,S.w*.45,600);for(const o of r){S.look(o,2);await S.leap(a,Math.min(S.W-S.w*.5,o.x+S.w*.55),0,S.h*1.15,440);S.squash(o);S.fx(a,"star",1)}S.say(a,"Ещё круг?");await S.wait(1200);r.forEach(o=>S.look(o,0))}},
 {id:"tower",f:(a,b)=>sc(a,"C+B+")*.7+sc(b,"T+H+")*.7+.7,all:1,cap:"Башня! Внизу {A}, на самом верху {B}.",async go(S,a,b){const mid=S.L.filter(x=>x!==a&&x!==b).slice(0,S.L.length>4?1:2),t=[a,...mid,b],X=S.W/2;await S.run(a,X,700);const st=S.h*Math.min(.62,(S.H-S.h-34)/(S.h*(t.length-1||1)));for(let i=1;i<t.length;i++){await S.leap(t[i],X,st*i,46,520);t.slice(0,i).forEach(x=>S.squash(x))}S.say(b,"Не дышите.");await Promise.all(t.map((x,i)=>S.sway(x,i*3)));const n=t.length;await Promise.all(t.map((x,i)=>i?S.leap(x,S.lim(X+(i%2?1:-1)*S.w*(.7+i*.25)),0,24,560):S.wait(500)));t.forEach(x=>{S.fx(x,"puff",2);S.squash(x)});S.say(a,"Две секунды. Рекорд!");await S.wait(1400)}},
 {id:"wave",f:(a,b)=>.9+sc(b,"T-")*.5,all:1,cap:"Все делают волну. {B}, как всегда, чуть позже.",async go(S,a,b){const o=[...S.L].sort((p,q)=>p.x-q.x);for(let k=0;k<2;k++){for(const x of o)if(x!==b){S.leap(x,x.x,0,62,480);await S.wait(150)}await S.wait(380);await S.leap(b,b.x,0,62,480)}S.fx(b,"note",3);S.say(b,"А я с вами!");await S.wait(1100)}}
];
// встреча двух стихий: у каждой пары стихий своя подпись
const elPair=(a,b)=>{const [p,q]=[a,b].map(x=>ELS.indexOf(elOf(ent(x.m)))).sort((x,y)=>x-y);return vr(PAIRS[ELS[p][0]+"+"+ELS[q][0]],pk({a:a.m,b:b.m})+"y")};
const CHEM={id:"chem",cap:"",async go(S,a,b){const A=ent(a.m).el,B=ent(b.m).el;await S.near(a,b,44);S.fx(a,A,5,0,EFX);await S.jolt(a,18);S.fx(b,B,5,0,EFX);await S.jolt(b,18);await Promise.all([S.leap(a,a.x,0,84),S.leap(b,b.x,0,84),S.wait(230).then(()=>{const m=S.side(a,b)*S.w*.5;S.fx(a,A,4,m,EFX);S.fx(b,B,4,-m,EFX)})]);const v=pairFit(a.m,b.m).total;await S.wait(300);if(v>=60){S.fx(a,"heart",3);S.fx(b,"heart",3);S.say(b,"Мы сработаемся.")}else if(v>=35){S.look(a,2);S.look(b,2);S.fx(a,"star",3);S.say(b,"Интересно с тобой.")}else{S.fx(a,"bang",2);S.fx(b,"bang",2);S.say(b,"Ты всегда так?")}await S.wait(1900)}};
const most=(L,k,not=[])=>L.filter(x=>!not.includes(x)).sort((a,b)=>sc(b,k)-sc(a,k))[0];
// салют открывается, когда вас десять
const SALUTE={id:"salute",n:"Салют",i:"rocket",async go(S){
  const L=S.L,go=most(L,"T+H+"),shy=most(L,"C-",[go]);S.tell("{A} поджигает фитиль. {B} на всякий случай закрывает глаза.",go,shy);S.look(shy,1);S.box.classList.add("night");
  for(let i=0;i<5;i++){const x=L[(i*3+1)%L.length],r=S.thing("rocket",.5);await r.fly(x.x,S.H*.72,30,520,x.x,0);r.gone();S.burst(x.x,S.H*.76,["#ff4c9a","#56e4ff","#d7ff3e","#ffc46b","#a58bff"][i]);L.forEach((q,k)=>k%2===i%2&&S.leap(q,q.x,0,30,420).catch(()=>{}));await S.wait(480)}
  S.look(shy,2);S.say(shy,"Ещё!");L.forEach(x=>S.fx(x,"star",1));await S.wait(1700);S.box.classList.remove("night");L.forEach(x=>S.look(x,0))}};
const TOYS=[
 {id:"ball",n:"Мяч",i:"ball",async go(S){
   const L=S.L,go=most(L,"T+H+"),shy=L.length>2?most(L,"T-C-",[go]):null,b=S.thing("ball",.36);let cur=go;
   S.tell("{A} первым делом бежит за мячом."+(shy?" {B} болеет сидя.":""),go,shy);
   await b.fly(S.lim(go.x),0,S.H*.6,600,-S.w,S.H*.7);await S.run(go,b.x-S.w*.3,420);
   if(shy)S.say(shy,"Я лучше тут.");
   for(let i=0;i<Math.min(6,L.length+3);i++){const to=L.filter(x=>x!==cur&&x!==shy)[i%Math.max(1,L.length-(shy?2:1))]||cur;S.jolt(cur,14);S.fx(cur,"star",1);if(to===cur){await b.fly(b.x,0,S.h*1.5,700);continue}await b.fly(to.x,S.h*.72,S.h*.9,560);S.squash(to);if(i%2)S.laugh(to,1).catch(()=>{});await b.fly(to.x+S.side(cur,to)*S.w*.34,0,20,240);S.toward(to,cur);cur=to}
   S.say(cur,"Ой.");await b.fly(S.W+80,S.h*2,S.h,900);S.L.forEach(x=>S.look(x,2));await S.wait(500);S.say(most(L,"O+",[cur])||cur,"И кто пойдёт за мячом?");await S.wait(1700)}},
 {id:"bun",n:"Еда",i:"bun",async go(S){
   const L=S.L,fast=most(L,"T+O-"),kind=L.length>1?most(L,"W+O+",[fast]):fast,b=S.thing("bun",.62);
   S.tell(L.length>1?"{A} прибегает к еде раньше всех. {B} следит, чтобы хватило каждому.":"{A} и целый пирожок. Идеальный вечер.",fast,kind);
   await b.fly(S.W/2,0,30,700,S.W/2,S.H+60);S.L.forEach(x=>S.look(x,2));await S.run(fast,S.W/2-S.w*.72,480);S.say(fast,"Моё!");await S.wait(900);
   if(kind!==fast){await S.run(kind,S.W/2+S.w*.72,700);S.say(kind,"Делим на всех.");await S.wait(1300)}
   b.gone();for(const x of L){S.look(x,1);S.fx(x,"crumb",3);S.jolt(x,8)}await S.wait(700);L.forEach(x=>S.fx(x,"heart",1));const last=most(L,"T-",[fast,kind]);if(last){await S.wait(500);S.look(last,2);S.say(last,"А добавка будет?")}await S.wait(1600);L.forEach(x=>S.look(x,0))}},
 {id:"music",n:"Музыка",i:"speaker",async go(S){
   const L=S.L,star=most(L,"S-H+"),calm=L.length>1?most(L,"S+",[star]):null,b=S.thing("speaker",1.15,5);
   S.tell("{A} танцует так, будто никто не смотрит."+(calm?" {B} качается в своём ритме.":""),star,calm);
   await b.fly(S.W/2,0,20,420,S.W/2,S.H*.8);S.box.classList.add("disco");S.say(star,"Это моя песня!");
   const p=L.map((x,i)=>{const t=460-Math.max(-2,Math.min(2,x.z[0]))*60;S.fx(x,"note",2);
     if(sc(x,"S+")>.7){S.look(x,1);return S.dance(x,[{transform:"rotate(-6deg)"},{transform:"rotate(6deg)"},{transform:"rotate(-6deg)"}],t*3,2)}
     if(sc(x,"H+")>.6)return S.dance(x,[{transform:"scaleX(1)"},{transform:"translateY(-24px) scaleX(-1)"},{transform:"scaleX(1)"}],t*1.3,6);
     return S.dance(x,[{transform:"translate(-7px,0) rotate(-7deg)"},{transform:"translateY(-15px)"},{transform:"translate(7px,0) rotate(7deg)"},{transform:"translateY(-15px)"},{transform:"translate(-7px,0) rotate(-7deg)"}],t*2,3)});p.forEach(x=>x.catch(()=>{}));
   for(let i=0;i<4;i++){await S.wait(850);S.fx(L[(i*2)%L.length],"note",2);b.beat()}await Promise.all(p);S.box.classList.remove("disco");L.forEach(x=>S.look(x,0));await S.wait(300)}},
 {id:"rain",n:"Дождь",i:"brolly",async go(S){
   const L=S.L,own=most(L,"O+R+"),wild=L.length>1?most(L,"H+T+",[own]):null,wet=L.filter(x=>x!==own&&x!==wild);
   S.tell(wild?"{A} всегда носит с собой зонт. {B} прыгает по лужам.":"{A} всегда носит с собой зонт.",own,wild);
   S.box.classList.add("rainy");await S.wait(500);const u=S.wear(own,"brolly");S.say(own,"Ко мне, у меня зонт!",S.h*.72);
   await Promise.all(wet.slice(0,2).map((x,i)=>S.run(x,own.x+(i?-1:1)*S.w*.42,700)));wet.slice(0,2).forEach(x=>S.fx(x,"heart",1));
   if(wild)for(let i=0;i<4;i++){await S.leap(wild,S.lim(wild.x+(i%2?-1:1)*S.w*.5),0,56,430);S.squash(wild);S.fx(wild,"drop",4)}else await S.wait(1800);
   if(wild)S.say(wild,"Тёплая!");await S.wait(1300);u.remove();S.box.classList.remove("rainy");await S.wait(300)}},
 {id:"noise",n:"Шорох",i:"bush",async go(S){
   const L=S.L,brave=most(L,"C+T+"),fear=L.length>1?most(L,"C-",[brave]):null,X=S.W-S.w*.45,b=S.thing("bush",1.05);
   S.tell(fear?"В кустах кто-то есть. {A} идёт проверить, {B} прячется за спинами.":"В кустах кто-то есть. {A} идёт проверить.",brave,fear);
   await b.fly(X,0,0,10,X,0);b.beat();await S.wait(350);L.forEach(x=>{S.look(x,2);S.face(x,1)});b.beat();if(fear){S.fx(fear,"bang",2);const d=L.filter(x=>x!==fear&&x!==brave).sort((p,q)=>p.x-q.x)[0];fear.node.style.zIndex=5;await S.run(fear,(d?d.x:brave.x)-S.w*.3,520);S.say(fear,"Это точно не ветер.");fear.node.classList.remove("on")}
   await S.wait(900);await S.run(brave,X-S.w*.95,1500,true);b.beat();await S.wait(500);const c=S.thing("cat",.62);await c.fly(X-S.w*.3,0,S.h*.9,520,X,10);S.squash(brave);S.say(brave,"Это просто кот!");L.forEach(x=>{S.look(x,0);S.fx(x,"heart",1)});await S.wait(1500);await c.fly(-60,0,16,1500);S.say(most(L,"W+",[brave])||brave,"Приходи ещё!");await S.wait(1200)}},
 {id:"star",n:"Звезда",i:null,async go(S){
   const L=S.L;S.tell("Падает звезда. Все загадывают желание, и каждый своё.");S.comet();await S.wait(700);for(const x of L)S.look(x,1);await S.wait(700);
   for(const x of [...L].sort((p,q)=>p.x-q.x)){const i=[...Array(N).keys()].sort((p,q)=>Math.abs(x.z[q])-Math.abs(x.z[p]))[0];S.look(x,2);S.say(x,turnOf(WISH[i][x.z[i]>0?1:0],S.turn));S.fx(x,"star",2);await S.wait(1500)}L.forEach(x=>S.look(x,0))}}
];
const toysOf=ms=>ms.length>9?[...TOYS,SALUTE]:TOYS;
function yard(ms){
  const cap=el("p",{className:"ycap","aria-live":"off"},ms.length>1?"Нажми на кого-нибудь, подбрось пальцем или дай им вещь снизу.":Net.L&&Object.keys(Net.L.m).length>1?"Нажми на сущность, подбрось пальцем или дай ей вещь снизу.":"Пока здесь тихо. Позови кого-нибудь."),toys=el("div",{className:"toys"}),count=el("small",{className:"ycount"}),box=el("div",{className:"yard"+(ms.length>6?" many crowd":ms.length>4?" many":ms.length<4?" few":"")}),more=ms.length>1?btn("link","Ещё сценку",()=>{hurry=1;cap.textContent="Занавес! Меняем декорации…";skip()}):null,wrap=el("div",{className:"ywrap"},box,toys,el("div",{className:"yfoot"},cap,el("div",{className:"yside"},more,count)));
  box.innerHTML=`<div class="ysky"></div><picture><source media="(max-width:600px)" srcset="bg/city-m.webp"><img class="ycity" src="bg/city.webp" alt="" decoding="async"></picture><div class="ylights"></div><i class="petal"></i><i class="petal"></i><i class="petal"></i><i class="petal"></i><i class="petal"></i><div class="yrain"></div>`;
  const S={L:[],turn:0,W:0,H:0,w:90,h:90},E="cubic-bezier(.3,0,.3,1)";let dead=false,seen=false,cut=0,next=null,sel=null,order=[],n=0,bag=[],hold=null;const wakes=new Set(),halt=()=>{cut=1;[...wakes].forEach(f=>f());S.L.forEach(x=>x.node.getAnimations({subtree:true}).forEach(k=>k instanceof CSSAnimation||k.cancel()));bag.forEach(e=>e.getAnimations().forEach(k=>k.cancel()))};
  class Stop extends Error{}
  const live=()=>{if(hold||dead||!box.isConnected&&S.on)throw new Stop();if(cut)throw new Stop()};
  const anim=async(node,kf,o)=>{live();if(RM)return;const A=node.animate(kf,{easing:"linear",...o});await A.finished.catch(()=>{});live()};
  const put=a=>{a.node.style.transform=`translate3d(${a.x.toFixed(1)}px,${(-a.y).toFixed(1)}px,0)`};
  S.lim=x=>Math.max(S.w*.5,Math.min(S.W-S.w*.5,x));S.wait=async t=>{live();await new Promise(r=>{const f=()=>{clearTimeout(k);wakes.delete(f);r()},k=setTimeout(f,RM?Math.min(t,300):t);wakes.add(f)});live()};
  S.up=a=>a.node.classList.contains("back")&&!a.node.matches(".on,.held")?S.H*.17:0;S.side=(a,b)=>a.x<=b.x?1:-1; // куда b стоит от a
  S.face=(a,d)=>{a.d=d;a.spr.style.transform=`scaleX(${d>0?-1:1})`};S.toward=(a,b)=>S.face(a,S.side(a,b));S.look=(a,f)=>{a.spr.style.backgroundPositionX=f*50+"%"};
  S.lean=(a,d)=>{a.sq.style.transform=d?`rotate(${d}deg)`:""};
  S.squash=a=>anim(a.sq,[{transform:"scale(1,1)"},{transform:"scale(1.18,.78)"},{transform:"scale(.94,1.08)"},{transform:"scale(1,1)"}],{duration:380,easing:"ease-out"}).catch(()=>{});
  S.jolt=(a,h)=>anim(a.sq,[{transform:"none"},{transform:`translateY(${-h}px) rotate(4deg)`},{transform:"none"}],{duration:240}).catch(()=>{});
  S.laugh=(a,k)=>anim(a.sq,[{transform:"none"},{transform:"translateY(-7px) rotate(-4deg)"},{transform:"none"},{transform:"translateY(-7px) rotate(4deg)"},{transform:"none"}],{duration:340,iterations:k});
  S.roll=a=>anim(a.sq,[{transform:"none"},{transform:"rotate(80deg) translateY(-6px)"},{transform:"rotate(76deg)"},{transform:"rotate(84deg)"},{transform:"rotate(80deg)"},{transform:"none"}],{duration:1500,easing:"ease-in-out"});
  S.sway=(a,d)=>anim(a.node,[-1,1,-1.6,1.6,0].map(k=>({transform:`translate3d(${a.x+k*d}px,${-a.y}px,0)`})),{duration:1900,easing:"ease-in-out"});
  S.wobble=(a,b)=>Promise.all([S.laugh(a,2),anim(b.sq,[{transform:"none"},{transform:"rotate(5deg)"},{transform:"rotate(-5deg)"},{transform:"none"}],{duration:680})]);
  S.run=async(a,x,ms,slow)=>{x=x<0||x>S.W?x:S.lim(x);const from=a.x;if(Math.abs(x-from)<4)return;S.face(a,x>from?1:-1);const k=Math.max(1,Math.round(ms/(slow?420:210)));a.x=x;put(a);
    anim(a.sq,[{transform:"none"},{transform:`translateY(${slow?-3:-11}px) rotate(${slow?2:-6}deg)`},{transform:"none"}],{duration:ms/k,iterations:k}).catch(()=>{});await anim(a.node,[{transform:`translate3d(${from}px,${-a.y}px,0)`},{transform:`translate3d(${x}px,${-a.y}px,0)`}],{duration:ms,easing:slow?"linear":E})};
  S.leap=async(a,x,y,h,ms=520)=>{const x0=a.x,y0=a.y,K=[],pk=Math.max(y0,y)+h-Math.min(y0,y)*0;if(Math.abs(x-x0)>6)S.face(a,x>x0?1:-1);for(let i=0;i<=14;i++){const t=i/14,b=4*t*(1-t);K.push({transform:`translate3d(${(x0+(x-x0)*t).toFixed(1)}px,${(-(y0+(y-y0)*t+(pk-Math.max(y0,y))*b)).toFixed(1)}px,0)`})}a.x=x;a.y=y;a.node.style.zIndex=y?20+Math.round(y):a.zb||10;put(a);await anim(a.node,K,{duration:ms})};
  S.near=async(a,b,gap)=>{const d=S.side(a,b);let x=b.x-d*(S.w*.82+gap);if(x<S.w*.45||x>S.W-S.w*.45){const nx=S.lim(x);await S.run(b,S.lim(nx+d*(S.w*.82+gap)),500);x=nx}if(Math.abs(x-a.x)>10)await S.run(a,x,Math.max(420,Math.min(1200,Math.abs(x-a.x)*3.2)));S.toward(a,b);S.toward(b,a)};
  S.other=(a,b,k)=>S.L.filter(x=>x!==a&&x!==b).sort((p,q)=>sc(q,k)-sc(p,k))[0];
  S.say=(a,t,lift=0)=>{t=turnOf(SAYS[t]||t,S.turn||0);a.bub?.remove();const b=el("div",{className:"ybub"},t);a.bub=b;box.append(b);const w=b.offsetWidth,x=Math.max(6,Math.min(S.W-w-6,a.x-w/2));b.style.left=x+"px";b.style.bottom=Math.min(S.H-b.offsetHeight-6,S.fl+a.y+S.up(a)+S.h+8+lift)+"px";box.querySelectorAll(".ybub").forEach(o=>{if(o===b)return;const p=o.getBoundingClientRect(),q=b.getBoundingClientRect();if(p.left<q.right&&q.left<p.right&&p.top<q.bottom&&q.top<p.bottom)o.remove()});b.style.setProperty("--p",Math.max(12,Math.min(w-12,a.x-x))+"px");setTimeout(()=>b.remove(),1700)};
  S.burst=(X,Y,c)=>{if(RM)return;for(let i=0;i<16;i++){const p=el("i",{className:"yspark"}),a=i/16*Math.PI*2,r=i%2?74:46;p.style.cssText=`left:${X}px;bottom:${Y}px;background:${c}`;box.append(p);p.animate([{transform:"translate(-50%,50%) scale(1)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(50% + ${Math.sin(a)*r+16}px)) scale(.3)`,opacity:0}],{duration:900+i%3*160,easing:"cubic-bezier(.1,.7,.3,1)",fill:"forwards"}).finished.catch(()=>{}).then(()=>p.remove())}};
  S.box=box;S.fx=(a,k,c,dx=0,set=FX)=>{if(RM)return;for(let i=0;i<c;i++){const p=el("i",{className:"yfx"});p.innerHTML=`<svg viewBox="0 0 24 24">${set[k]}</svg>`;p.style.left=a.x+dx+"px";p.style.bottom=S.fl+a.y+S.up(a)+(k==="puff"?0:S.h*.7)+"px";box.append(p);const s=(i-(c-1)/2)*26,up=k==="puff"?10:44+i%3*14;p.animate([{transform:"translate(-50%,0) scale(.3)",opacity:0},{transform:`translate(calc(-50% + ${s*.6}px),${-up*.6}px) scale(1)`,opacity:1,offset:.35},{transform:`translate(calc(-50% + ${s}px),${-up}px) scale(.9)`,opacity:0}],{duration:1100+i*90,delay:i*90,easing:"ease-out",fill:"backwards"}).finished.catch(()=>{}).then(()=>p.remove())}};
  S.tell=(t,a,b)=>caption(t,a,b);
  S.dance=(x,kf,ms,n)=>anim(x.sq,kf,{duration:ms,iterations:n,easing:"ease-in-out"});
  S.wear=(a,k)=>{const e=el("i",{className:"ywear"});e.innerHTML=THING[k];a.node.append(e);bag.push(e);return e};
  S.comet=()=>{const e=el("i",{className:"ycomet"});box.append(e);setTimeout(()=>e.remove(),1500)};
  // вещь: летит по дуге в точку x на высоту y
  S.thing=(k,size,z)=>{const e=el("i",{className:"ything"});if(z)e.style.zIndex=z;e.innerHTML=THING[k];e.style.width=S.w*size+"px";box.append(e);bag.push(e);const o={x:0,y:0,gone:()=>e.remove(),beat:()=>{if(!RM)e.firstChild.animate([{transform:"none"},{transform:"scale(1.12,.9)"},{transform:"scale(.95,1.08)"},{transform:"none"}],{duration:320})}};
    o.fly=async(x,y,h,ms,x0=o.x,y0=o.y)=>{const K=[],pk=h;for(let i=0;i<=14;i++){const t=i/14;K.push({transform:`translate3d(${(x0+(x-x0)*t).toFixed(1)}px,${(-(y0+(y-y0)*t+pk*4*t*(1-t))).toFixed(1)}px,0) translateX(-50%) rotate(${k==="ball"?Math.round((x-x0)*t*1.5):0}deg)`})}o.x=x;o.y=y;e.style.transform=K[14].transform;await anim(e,K,{duration:ms})};return o};
  // прерванная сценка не должна сыпать ошибками: у каждого движения есть тихий конец
  S.calm=p=>{p.catch(()=>{});return p};for(const k of ["wait","run","leap","roll","sway","laugh","wobble","dance","near"]){const f=S[k];S[k]=(...a)=>S.calm(f(...a))}
  const homes=()=>S.L.map((_,i)=>S.L.length>6?S.W*(.09+.82*i/(S.L.length-1)):S.W*(i+.5)/S.L.length);
  const measure=()=>{S.W=box.clientWidth;S.H=box.clientHeight;S.w=S.h=S.L[0].node.offsetWidth;S.fl=parseFloat(getComputedStyle(S.L[0].node).bottom)||30};
  const settle=async()=>{const h=homes();await Promise.all(S.L.map(async(a,i)=>{a.y=0;a.node.style.zIndex=a.zb||10;S.look(a,0);S.lean(a,0);if(Math.abs(a.x-h[i])>6)await S.run(a,h[i],520);S.face(a,a.x<S.W/2?1:-1)}))};
  // кому какая сценка подходит: лучшая пара, но так, чтобы участвовали все
  const plan=()=>{const used=new Map();order=SKITS.filter(s=>S.L.length>1&&(S.L.length>2||!["over","tower"].includes(s.id))).map(s=>{let b=null;for(const x of S.L)for(const y of S.L)if(x!==y){const v=s.f(x,y)-(used.get(x)||0)*.7-(used.get(y)||0)*.7;if(!b||v>b.v)b={v,x,y,s}}used.set(b.x,(used.get(b.x)||0)+1);used.set(b.y,(used.get(b.y)||0)+1);return b});const k=seedOf(ms);order=order.map((o,i)=>[hashOf(k+o.s.id),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])};
  let hurry=0;function skip(){halt();sel=null}
  // сколько сценок компания уже показала
  const all=[...SKITS.filter(s=>ms.length>1&&(ms.length>2||!["over","tower"].includes(s.id))),...(ms.length>1?[CHEM]:[]),...toysOf(ms)].map(s=>s.id),had=new Set((mem.get("aew_yard")||[]).filter(x=>all.includes(x)));
  const mark=id=>{const k=had.size;had.add(id);if(had.size!==k)mem.set("aew_yard",[...new Set([...(mem.get("aew_yard")||[]),id])]);count.textContent=had.size>=all.length?`Вы видели все ${all.length} сценок`:`Сценки: ${had.size} из ${all.length}`};
  const tidy=()=>{bag.splice(0).forEach(e=>e.remove());box.classList.remove("rainy","disco","night")};
  const caption=(t,a,b)=>{S.L.forEach(q=>{const on=q===a||q===b;q.zb=on?16:q.bk?8:10;q.node.style.zIndex=q.zb;q.node.classList.toggle("on",on)});cap.replaceChildren(...tell(t,a&&a.m,b&&b.m))};
  const idle=async()=>{for(let i=0;i<9;i++){if(next||cut)break;const a=S.L[(S.turn*3+i*5)%S.L.length];if(i%3===1){S.look(a,1);setTimeout(()=>S.look(a,0),160)}await S.wait(170)}};
  async function loop(){
    if(S.on)return;S.on=true;measure();homes().forEach((x,i)=>{const a=S.L[i];a.x=x;put(a);S.face(a,x<S.W/2?1:-1)});if(S.L.length>1)plan();
    while(!dead&&box.isConnected){
      if(hold||toss||!seen||document.hidden||document.querySelector(".v3,.modal")){await new Promise(r=>setTimeout(r,hold?80:400));continue}
      tidy();try{cut=0;await settle();if(!hurry)await idle();hurry=0;let o=next;next=null;if(!o){if(!order.length){await S.wait(600);continue}o=order[n++%order.length]}S.turn++;mark(o.s.id);if(o.s===CHEM)cap.replaceChildren(el("b",{},`${who(o.x.m)} и ${who(o.y.m)}, ${pairFit(o.x.m,o.y.m).total}%. `),elPair(o.x,o.y)),S.L.forEach(q=>q.node.classList.toggle("on",q===o.x||q===o.y));else if(o.s.cap)caption(turnOf(o.s.cap,S.turn),o.x,o.y);await S.wait(350);await o.s.go(S,o.x,o.y);await S.wait(500)}
      catch(e){if(!(e instanceof Stop)){console.error(e);await new Promise(r=>setTimeout(r,1500))}else S.L.forEach(a=>{if(a===hold)return;a.sq.getAnimations().forEach(x=>x.cancel());a.y=0;a.x=Math.max(0,Math.min(S.W,a.x));put(a)})}
    }
  }
  const tap=a=>{
    if(!S.on||hold||toss||Date.now()-(a.skip||0)<400)return;const i=[...Array(N).keys()].sort((p,q)=>Math.abs(a.z[q])-Math.abs(a.z[p]))[S.turn%2];
    if(!RM)a.tap.animate([{transform:"none"},{transform:"translateY(-26px) scale(.96,1.06)"},{transform:"none"}],{duration:420,easing:"ease-out"});
    if(sel&&sel.a!==a&&Date.now()-sel.t<6000){const x=sel.a,key=[x.m.uid,a.m.uid].sort().join(),k=met.get(key)||0;met.set(key,k+1);const s=k?[...SKITS].filter(q=>!q.all).sort((p,q)=>q.f(x,a)-p.f(x,a))[(k-1)%6]:CHEM;next={s,x,y:a};sel=null;S.L.forEach(q=>q.node.classList.remove("sel"));halt();return}
    S.L.forEach(q=>q.node.classList.toggle("sel",q===a));a.node.classList.add("on");sel={a,t:Date.now()};setTimeout(()=>{if(sel&&sel.a===a&&Date.now()-sel.t>5900){sel=null;a.node.classList.remove("sel")}},6000);S.say(a,turnOf(QUIP[i][a.z[i]>0?1:0],a.said=(a.said||0)+1));
    // остальные показывают, как к нему относятся
    if(S.L.length>1){const F=S.L.filter(q=>q!==a).map(q=>[pairFit(a.m,q.m).total,q]).sort((p,q)=>q[0]-p[0]);F.forEach(([v,q])=>{S.toward(q,a);S.fx(q,v>=60?"heart":v>=42?"note":v>=25?"star":"bang",v>=80||v<15?3:1)});cap.replaceChildren("Ближе всех: ",el("b",{},who(F[0][1].m)),`, ${F[0][0]}%. `,...(S.L.length>2?["Сложнее всего: ",el("b",{},who(F[F.length-1][1].m)),`, ${F[F.length-1][0]}%. `]:[]),"Теперь нажми на второго.");}
  };const met=new Map();
  // взять и подбросить: сцена замирает, пока сущность в руке
  const grab=a=>{
    let sx=0,sy=0,id=null,pts=[],moved=false;const n=a.node;
    n.addEventListener("pointerdown",e=>{if(!S.on||hold||id!==null)return;id=e.pointerId;sx=e.clientX;sy=e.clientY;moved=false;pts=[]});
    n.addEventListener("pointermove",e=>{if(e.pointerId!==id)return;const dx=e.clientX-sx,dy=e.clientY-sy;
      if(!moved){if(Math.hypot(dx,dy)<9)return;moved=true;hold=a;n.setPointerCapture(id);const r=box.getBoundingClientRect(),q=n.getBoundingClientRect();halt();tidy();a.ox=q.left+q.width/2-r.left-dx;a.oy=r.bottom-S.fl-q.bottom+dy;n.style.zIndex=120;n.classList.add("held");S.look(a,2);S.L.forEach(x=>{if(x!==a){x.y=0;put(x);S.look(x,2)}});cap.replaceChildren(el("b",{},who(a.m)),sc(a,"C+")>0?" летит и наслаждается видом.":" летит и держится за воздух.")}
      a.x=Math.max(0,Math.min(S.W,a.ox+dx));a.y=Math.max(0,Math.min(S.H-S.h*.6,a.oy-dy));put(a);S.lean(a,Math.max(-24,Math.min(24,(pts.length?e.clientX-pts[pts.length-1][0]:0)*2)));pts.push([e.clientX,e.clientY,e.timeStamp]);if(pts.length>6)pts.shift()});
    const up=async e=>{if(e.pointerId!==id)return;id=null;if(!moved)return;a.skip=Date.now();const p=pts[0],q=pts[pts.length-1],t=Math.max(16,q[2]-p[2]),vx=e.type==="pointercancel"?0:(q[0]-p[0])/t,vy=(p[1]-q[1])/t;hold=null;cut=0;
      const x=S.lim(a.x+Math.max(-1,Math.min(1,vx))*S.W*.45),on=S.L.find(o=>o!==a&&Math.abs(o.x-x)<S.w*.4),up=Math.max(0,Math.min(S.H*.5,vy*110));toss=true;
      try{S.lean(a,0);await S.leap(a,x,on?S.h*.72:0,up+6,Math.min(1100,380+up*2.4+a.y));if(on){S.squash(on);S.fx(on,"bang",2);S.say(on,sc(on,"H+")>0?"Мягкая посадка!":"Я вообще-то сижу.");await S.wait(800);await S.leap(a,S.lim(on.x+(on.x<S.W/2?1:-1)*S.w),0,26)}S.squash(a);S.fx(a,"puff",3);await S.leap(a,a.x,0,20,260);S.say(a,sc(a,"H+T+")>.3?"Ещё! Выше!":sc(a,"C-")>.4?"Земля! Родная земля!":"Предупреждать надо.");await S.wait(1500)}catch(_){if(hold!==a){a.y=0;put(a)}}
      if(hold===a)return;toss=false;n.classList.remove("held");n.style.zIndex="";S.L.forEach(o=>S.look(o,0))};
    n.addEventListener("pointerup",up);n.addEventListener("pointercancel",up);
  };let toss=false;
  ms.forEach((m,i)=>{const c=ent(m),spr=el("i",{className:"yspr"});spr.style.backgroundImage=`url(ents/pose/${c.id}.webp)`;const sq=el("span",{className:"ysq"},spr),tp=el("span",{className:"ytap"},sq),a={m,z:m.z,x:0,y:0,spr,sq,tap:tp};a.node=el("button",{type:"button",className:"yact","aria-label":`${who(m)}, ${c.n}`,onclick:()=>tap(a)},tp,el("b",{},who(m)));box.append(a.node);S.L.push(a);if(ms.length>6&&i%2){a.node.classList.add("back");a.bk=true;a.zb=8};tp.style.animationDelay=-i*.7+"s";grab(a)});
  if(ms.length>9)toys.classList.add("full");toys.style.setProperty("--n",toysOf(ms).length);toysOf(ms).forEach(t=>{const b=el("button",{type:"button",className:"toy",onclick:()=>{if(!S.on||toss)return;next={s:t,x:S.L[0],y:S.L[0]};halt();sel=null}});b.innerHTML=t.i?THING[t.i]:`<svg viewBox="0 0 24 24">${FX.star}</svg>`;b.append(t.n);toys.append(b)});
  const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen&&!S.on)loop()},{threshold:.25});io.observe(box);
  const ro=new ResizeObserver(()=>{if(S.on&&box.clientWidth&&Math.abs(box.clientWidth-S.W)>2){measure();homes().forEach((x,i)=>{S.L[i].x=x;put(S.L[i])});halt()}});ro.observe(box);
  wrap.end=()=>{dead=true;io.disconnect();ro.disconnect()};
  return wrap;
}
// ——— разнообразие: у каждой мысли несколько текстов, и каждая компания получает свои ———
// Выбор зависит от номера компании: внутри неё у всех одно и то же, в соседней другое.
const mixOf=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return(h^h>>>16)>>>0};
const vr=(x,key="")=>Array.isArray(x)?x[mixOf((view.group||"")+"~"+key)%x.length]:x;
const some=(L,n,key,name=(x,i)=>i)=>L.map((x,i)=>[mixOf((view.group||"")+"~"+key+name(x,i)),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);
const pk=p=>[p.a,p.b].map(m=>m.h+m.z[0].toFixed(1)).sort().join();
// строки идут в том же порядке, что и основа, варианты через «|»
const lines=t=>t.trim().split("\n").map(l=>l.split("|").map(x=>x.trim()));
const more=(get,set,t)=>lines(t).forEach((v,i)=>set(i,[get(i),...v]));
const polesV=(D,t,minusFirst)=>more(i=>D[i>>1][i%2],(i,v)=>{D[i>>1][i%2]=v},t);

lines(`
fire+fire|Два костра рядом. Издалека видно, вблизи жарко.|Салют без инструкции. Красиво, но отойдите на пять метров.
fire+storm|Бензин и зажигалка. В хорошем смысле. Почти всегда.|Вместе вы за час сделаете то, на что другим нужен месяц. И сломаете тоже.
fire+light|Фейерверк днём и свечка ночью. Вас хватает на любое время суток.|Один зажигает, другой показывает, куда идти.
fire+water|Чайник. Один кипит, другой становится горячее. Кто-то должен вовремя снять с плиты.|Баня. Сначала тяжело дышать, потом не хочется уходить.
fire+stone|Печка. Один горит, другой хранит тепло ещё сутки.|Вулкан. Снаружи спокойно, внутри всё готово.
fire+ice|Мороженое в жару. Долго не простоит, зато какое удовольствие.|Глинтвейн на морозе. Вам обоим от этого лучше.
fire+wind|Воздушный шар. Один греет, другой несёт. Куда, никто не спросил.|Искры летят далеко. Предупредите соседей.
fire+void|Маяк. Один светит, другой темнота, ради которой это нужно.|Костёр под звёздами. Разговор сам становится важным.
storm+storm|Два грома. Кто первый замолчит, тот проиграл.|Короткое замыкание. Свет гаснет во всём квартале, зато весело.
storm+light|Вспышка фотоаппарата. Моргнуть не успели, а воспоминание готово.|Неоновая вывеска. Гудит, мигает, и все к вам идут.
storm+water|Гроза на море. Не лезьте между ними.|Фен и ванна. Держите дистанцию, когда оба на взводе.
storm+stone|Молния бьёт в скалу. Скала спрашивает: «Ты всё?»|Розетка и вилка. Один даёт ток, другой крепко держится за стену.
storm+ice|Кубик льда в газировке. Шипит, трещит, освежает.|Буря в морозилке. Тихо снаружи, а внутри решается судьба мира.
storm+wind|Ураган с планом. План меняется каждые десять минут.|Вы заходите в комнату, и бумаги взлетают со стола.
storm+void|Радиосигнал из ниоткуда. Понимаете его только вы.|Гроза на другой планете. Красиво, и никто не поверит.
light+light|Два солнца. Загорите все, кто рядом.|Гирлянда. Одна лампочка погаснет, вторая светит за двоих.
light+water|Радуга. Нужно чуть солнца и чуть слёз.|Аквариум с подсветкой. На вас можно смотреть и успокаиваться.
light+stone|Витраж. Крепкая рама и свет, который через неё идёт.|Скамейка на солнце. Сюда приходят посидеть все.
light+ice|Солнечный день в феврале. Слепит, бодрит, и нос холодный.|Бриллиант. Один гранит, другой заставляет сиять.
light+wind|Воздушный змей. Одному небо, другому радость на земле.|Окно настежь в мае. С вами хочется начать всё заново.
light+void|Проектор и экран. Кино получается, только когда вы оба на месте.|Луна днём. Странно видеть вас рядом, и глаз не отвести.
water+water|Два озера с тайным проливом. Всё, что знает один, знает и другой.|Слезы на титрах. Потом чай. Потом снова слезы.
water+stone|Аквариум. Один течёт, другой следит, чтобы не на пол.|Вода камень точит. Медленно. Камень делает вид, что не замечает.
water+ice|Айсберг. Видно немного, а главное у вас внизу.|Коктейль. Один даёт вкус, другой не даёт закипеть.
water+wind|Парусник. Без одного стоите, без другого тонете.|Брызги. Рядом с вами никто не остаётся сухим.
water+void|Колодец. Крикните что-нибудь, и ответ придёт через минуту. Зато честный.|Подводная лодка. Глубоко, тихо, и связь только с избранными.
stone+stone|Два шкафа. Вас не сдвинуть, зато всё на полках.|Крепость. Снаружи неприступно, внутри пьют чай.
stone+ice|Северный полюс и сейф. Секреты у вас в полной безопасности.|Каток. Гладко, крепко, и падать на вас больно.
stone+wind|Флюгер. Один стоит, другой крутит. Направление вы всегда знаете.|Мельница. Пока один шумит, другой мелет муку.
stone+void|Обсерватория. Крепкие стены и окно в бесконечность.|Метеорит. Прилетел из космоса и лежит. Очень довольный.
ice+ice|Два кубика в стакане. Стоите рядом, звените и не признаётесь, что вам хорошо.|Шахматы на морозе. Молча, долго, с огромным уважением.
ice+wind|Метель. Вдвоём вы заметёте любой неудобный вопрос.|Кондиционер. Спасаете, когда у остальных закипает голова.
ice+void|Луна с той стороны. Никто не был, все хотят узнать.|Две формулы на одной доске. Доказательство сходится.
wind+wind|Два пакета на перекрёстке. Танцуете красиво, пока не разнесёт.|Сквозняк. Дверь хлопнула, вас уже нет.
wind+void|Спутник. Один летает, другой не против.|Космический мусор и мечты. Иногда это одно и то же.
void+void|Две чёрные комнаты и один фонарик. Интересно же, что там.|Вы молчите на одну тему. Остальные гадают какую.
fire+gravity|Комета на орбите. Горит, но возвращается.|Костёр, к которому всех тянет. И никто не помнит, кто позвал.
storm+gravity|Маятник под током. Качается широко и бьёт точно.|Два полюса. То притягивает, то отталкивает, и всё это за один вечер.
light+gravity|Солнечная система. Один светит, другой держит всех по местам.|Диско-шар. Крутится, блестит, и весь зал вокруг.
water+gravity|Водопад. Один падает, другой знает зачем.|Якорь и море. Качает, но не уносит.
stone+gravity|Гиря. Вы оба понимаете, что лёгких путей не будет, и довольны.|Гора и её подножие. Обойти вас проще, чем подвинуть.
ice+gravity|Сосулька в марте. Все ходят осторожно и смотрят вверх.|Лёд на спутнике Юпитера. Холодно, далеко, и внутри целый океан.
wind+gravity|Йо-йо. Один улетает, другой держит верёвочку.|Парашют. Один тянет вниз, другой делает так, чтобы было мягко.
void+gravity|Чёрная дыра на двоих. Пятнадцать минут разговора, а на часах утро.|Космос держится на таких, как вы. Чем именно, учёные ещё не поняли.
gravity+gravity|Два магнита. Либо не оторвать, либо не прижать. Поверните одного.|Вокруг вас всегда кто-то крутится. Решите уже, чья это орбита.
`).forEach(([k,...v])=>{PAIRS[k]=[PAIRS[k],...v]});

polesV(COMMON,`
Вы выходите из дома за минуту после слова «погнали».|Оба терпеть не можете очереди. На этом можно строить дружбу.|«Потом» в вашем языке отсутствует.
Опоздаете вместе и с достоинством.|Оба считаете, что спешка придумана для других.|Завтрак у вас плавно становится обедом. И никто не против.
Оба спросите «ты поел?» раньше, чем «привет».|Когда один злится на весь мир, другой уже ставит чайник.|Спорите только о том, кто кому уступит место.
Комплименты у вас звучат как ругань. Но вы-то знаете.|Оба не выносите сладких речей. Поэтому верите друг другу.|«Нормально» от любого из вас стоит десяти «супер» от других.
Помните дни рождения, обиды и любимый вкус мороженого друг друга.|Если один переедет, другой переедет через месяц. Случайно.|Старые переписки у обоих целы. Обеих сторон.
Никто не спросит «ты где пропадал?». И это лучшее в вас.|Дружите без абонентской платы.|Можете не видеться полгода и начать с середины фразы.
Соревнуетесь даже в том, кто меньше соревнуется.|Скажи одному «слабо», и вы оба уже делаете.|Планы на год у вас длиннее, чем список покупок.
Оба давно выиграли в главном: вам и так нормально.|Диван для двоих. Амбиции остались в прихожей.|Чужие успехи вас радуют и ни к чему не обязывают.
Прежде чем рискнуть, оба читаете отзывы. Все. До единого.|Ваш любимый жанр: «давай сначала посчитаем».|У вас есть запасной план для запасного плана.
Карту вы открываете, когда уже заблудились.|Оба решаете сердцем. Сердце иногда берёт кредит.|«А давай!» говорите хором. Думаете потом, тоже хором.
Лучшая встреча: каждый в своём углу, и никто не разговаривает.|Оба радуетесь, когда встречу отменили. Но дружите крепко.|Вдвоём вам не тесно. Втроём уже шумно.
Пошли за хлебом, вернулись с тремя новыми знакомыми.|Тишина длится у вас секунды четыре.|Где вы двое, там уже вечеринка. Даже в поликлинике.
У вас обоих есть список. И список списков.|Приходите за десять минут и ждёте друг друга, довольные.|Чужой криво стоящий стул видите оба. И оба встаёте.
Общий беспорядок сближает: ищете ключи вместе.|«Где-то было» для вас точный адрес.|Дедлайн вы замечаете по звуку, когда он пролетает мимо.
Одно слово, и оба под столом. Со стороны это пугает.|Из любой неприятности у вас через час готов номер.|Мемы вы шлёте вместо «доброе утро».
Оба не притворяетесь, что смешно, если не смешно.|С вами не бывает неловких шуток. Их просто нет.|Говорите о важном без перемигиваний. Это редкость.
Дождь в отпуске? «Зато не жарко», хором.|Вы оба верите, что автобус вот-вот приедет. И он приезжает.|Плохой день у вас длится до первого пирожка.
Вам не нужно объяснять, почему грустно в хорошую погоду.|Любимые песни у обоих такие, что соседи волнуются.|Радость вы проверяете на прочность. Зато она настоящая.
Горит чайник? Один спросит «вкусно хоть?».|Ваш общий пульс ниже, чем у обычного кота.|На краю света вы бы достали бутерброды.
Утюг вы проверяете в четыре глаза.|Один начинает волноваться, второй подхватывает. Как хор.|«Ты доехал?» пишете одновременно.
Через полчаса ваш разговор уже про жизнь осьминогов в космосе.|У вас есть общий мир, и у него уже есть карта.|«А представь» у вас вместо «здравствуй».
Чудес не ждёте, поэтому всё работает.|Инструкцию вы читаете и ей следуете. Уникальный случай.|Мечты у вас с размерами и ценой. Поэтому сбываются.
Оба слышите, как изменился голос. На полтона.|Поссорились молча, помирились молча. Никто ничего не понял.|Точку в конце сообщения замечаете оба. И оба не спите.
Обидеть вас можно только официальным письмом.|Прямо сказали, прямо ответили, пошли есть.|Намёков не понимаете оба, поэтому ссор на пустом месте нет.
`);

more(i=>DIFF[i],(i,v)=>{DIFF[i]=v},`
Один нажимает «дальше», второй читает первую строку. Дайте друг другу пять минут форы.|«Уже иду» и «сейчас» у вас значат разное. Проверяйте по часам.|Одному скучно ждать, другому страшно бежать. Чередуйте: раз по-твоему, раз по-моему.
Один говорит «ну ты даёшь», другой три дня думает, что это значило.|Один обнимает, другой терпит объятия. По расписанию терпеть легче.|Правда без упаковки против упаковки без правды. Встретьтесь посередине.
Один считает дни тишины, другой не заметил, что они были.|Одному друг это каждый день, другому это навсегда, но раз в месяц.|«Почему не написал?» и «а что-то случилось?». Вот и вся ваша ссора.
Один говорит о целях, другой о том, что ужин остывает. Правы оба.|Один спросит «и что дальше?», другой ответит «дальше чай».|Один не умеет отдыхать, другой умеет за двоих. Обменяйтесь опытом.
«Я чувствую» против «я посчитал». Пусть решает монетка, она не обидится.|Один уже купил, другой ещё сравнивает. Через неделю вещь снимут с продажи.|Одному нужна причина, другому хватает настроения. Скажите об этом вслух, и ссора кончится.
Один зовёт «ещё пару человек», другой уже ищет пальто.|Одному вечер удался, если было тридцать человек. Другому, если никого.|Один заряжается от людей, другой от розетки в пустой комнате.
Один знает, где лежат ножницы. Другой только что их там не положил.|«Я уберу» и «когда?». На этом слове всё и начинается.|У одного порядок, у другого «творческий порядок». Поделите полки.
«Я же пошутил» здесь не извинение. Попробуйте просто извиниться.|Один смеётся на похоронах хомячка. Другой копал могилу.|Если лицо серьёзное, шутку лучше приберечь. Хотя бы на час.
«Да всё будет хорошо!» иногда звучит как «я тебя не слышу».|Один видит лужу, другой в ней небо. И оба намочат ноги.|Одному нужно поныть, другой бросается спасать. Спросите: «Тебе помочь или послушать?»
Один спит, другой читает новости и толкает его в бок.|«Расслабься» никого ещё не расслабило. Предложите чай.|Один волнуется за двоих, другой за это не платит. Скажите спасибо.
«А если крыша из стекла?» «А кто будет её мыть?» И так весь ремонт.|Один видит дракона, другой видит облако. Облако и правда похоже.|Один придумывает, другой спрашивает «зачем». Не каждый раз нужен ответ.
Один бросил фразу и забыл. Другой с ней живёт.|Один ждёт, что догадаются. Другой не догадается никогда. Просто скажите.|У одного кожа тонкая, у другого её как будто две. Поделитесь.
`);

const nameS=lines(`
Красная кнопка~Собраться и уехать раньше, чем закончится разговор об этом.|Пятая скорость~Успеть за выходные то, на что другим нужен отпуск.
Завтра начнём~Лечь на траву и три часа обсуждать облака.|Черепаший совет~Доехать позже всех и увидеть больше всех.
Общий плед~Накормить, обогреть и отправить домой с контейнером.|Кухня в полночь~Слушать одного так, будто остального мира нет.
Наждачка~Разобрать чужую идею так, что она станет лучше.|Без сиропа~Посоветовать честно. Больно, но один раз.
Свои навсегда~Собраться всем составом, даже если двое в других городах.|Стая~Приехать впятером на проблему, с которой справился бы один.
Перелётные~Случайно встретиться в чужом городе и провести лучший вечер.|Каждый сам по себе, но вместе~Отпуск, где у каждого свой маршрут и общий ужин.
Завоеватели~Прийти на любительский турнир и отнестись к нему слишком серьёзно.|Список побед~Поспорить, что сможете, и смочь.
Клуб любителей дивана~Посмотреть сезон за ночь и не пожалеть.|И так сойдёт~Праздник без повода, плана и уборки.
Совет стратегов~Купить всё со скидкой и доказать это таблицей.|Семь раз отмерь~Планировать отпуск дольше, чем он длится. И с удовольствием.
Авось и компания~Сесть не в тот поезд и не пожалеть.|Монетка решит~Поужинать там, где меню не поймёт никто.
Библиотека~Сидеть в одной комнате, молчать и считать это праздником.|Тихий час~Уехать туда, где не ловит связь, и не заметить этого.
Проходной двор~Познакомить между собой половину города.|Громче всех~Спеть в караоке так, что запомнит охрана.
Швейцарские часы~Провести праздник по расписанию. С перерывом на веселье.|Отряд контейнеров~Собрать вещи на неделю в одну сумку. И всё найти.
Куда я положил~Найти то, что искали в прошлом году.|Творческий беспорядок~Приготовить ужин из того, что нашлось. Нашлось странное.
Нас попросили тише~Быть теми, на кого оборачивается всё кафе.|Цирк уехал~Превратить скучную очередь в представление.
Серьёзные люди~Поговорить так, что после этого хочется менять жизнь.|По делу~Решить за вечер то, что другие обсуждают год.
Лето круглый год~Устроить пикник в ноябре и не заметить холода.|Зато живы~Рассмеяться посреди полного провала.
Клуб грустных песен~Молчать об одном и том же. Это лечит.|Поздний троллейбус~Гулять ночью и говорить то, чего днём не скажешь.
Ноль паники~Застрять, сломаться, опоздать и отлично провести время.|Каменные лица~Выиграть в покер у кого угодно.
А вдруг~Взять с собой всё. И оно пригодится другим.|Комитет спасения~Заметить беду за неделю до того, как она случится.
Кто пустил фантазёров~Построить из коробок замок. В двадцать пять лет. Или в сорок.|Мысли вслух~Придумать игру, в которую потом играет весь двор.
Руки из плеч~Починить то, что мастер посоветовал выбросить.|Без сказок~Сделать просто, быстро и чтобы работало.
Антенны~Понять, что пора уходить, по одному взгляду.|Шестое чувство~Приехать без звонка. И вовремя.
Танковая дружба~Наговорить друг другу всего и вместе пойти за пельменями.|Толстая кожа~Пережить комментарии родственников на любом празднике.
`);
SQUAD.forEach((p,i)=>p.forEach((s,j)=>{p[j]=[s,...nameS[i*2+j].map(x=>x.split("~"))]}));

Object.keys(HOLE).forEach((k,i)=>{HOLE[k]=[HOLE[k],...lines(`
Все вежливо ждут, пока начнёт кто-то другой. Считайте до трёх и начинайте хором.|Стартёра в комплекте нет. Заведите фразу-пинок, например «три, два, поехали».
С амбициями тихо. Зато и выгорать некому. Хотите сдвинуться, поспорьте на пиццу.|Никто не зовёт вас на вершину. Проверьте, может, вам туда и не надо.
Считать никто не любит. Пусть бюджетом занимается тот, кто проиграет жребий.|Решаете сердцем все разом. Дайте кому-нибудь роль зануды на один вечер.
Будильник общий, а толку нет. Говорите всем время на час раньше. Да, всем.|Порядок к вам не заходит. Хотя бы билеты храните у того, кто теряет меньше.
Паникуете дружно и на голоса. Назначьте спокойного по очереди.|Чужая тревога у вас прилипает сразу. Сначала еда, потом решения.
Новое у вас появляется со скрипом. Раз в месяц делайте то, чего никто не пробовал.|Фантазии в дефиците. Возьмите чужую традицию и испортите её по-своему.
`)[i]]});
const roleS=lines(`
говорит «погнали», когда никто ещё не понял куда|нажимает на кнопку, пока остальные читают инструкцию
знает маршрут, время и где там туалет|единственный человек, который открывал карту
спрашивает «ты как?» и ждёт настоящего ответа|замечает, кто сегодня молчит дольше обычного
собирает всех, кто расползся|стоит на месте, пока остальных мотает
шутит, когда уже почти поздно|включает нужную песню в нужную секунду
превращает «скучно» в «ого»|приходит с идеей и не уходит без согласия
исчезает и возвращается с историей|спрашивает «а кто сказал, что так надо?»
говорит раз в час, но в точку|сидит рядом, и становится тише
проверяет, все ли пристегнулись|говорит «стоп» за секунду до глупости
портит сказку и спасает деньги|спрашивает то, о чём неловко спрашивать
`);
ROLES.forEach((r,i)=>{r[2]=[r[2],...roleS[i]]});

more(i=>ABOUT[i>>2][i%4],(i,v)=>{ABOUT[i>>2][i%4]=v},`
Пока все бегут, видит, куда бежать не стоило.|Рядом с этим человеком время идёт медленнее. Это лечит.
Будит всех одним словом «пошли».|Успевает сделать, пока остальные выбирают, с чего начать.
Кофе остынет, поезд уедет, а шнурок ещё не завязан.|На «собирайся» отвечает «уже», лёжа.
Обгоняет собственный план. И потом не помнит, был ли он.|Ждать умеет секунд сорок.
Скажет, что у тебя шпинат в зубах. Настоящий друг.|Не хвалит просто так, поэтому похвалу запоминаешь на годы.
Люди рассказывают этому человеку всё. Даже кассиры.|Умеет извиниться так, что неловко становится всем.
Комплимент звучит как диагноз.|Спорит, даже когда согласны.
Говорит «мне не сложно», когда очень сложно.|Не может сказать «нет» и поэтому везёт чужой шкаф.
Не спрашивает «где ты?». Рада тебе любая минута.|Даёт свободу всем, начиная с себя.
Помнит, как вы познакомились, и что на тебе было.|Приедет. Можно даже не объяснять зачем.
Забывает ответить. Но думает о вас. Кажется.|В планах на «когда-нибудь» числится мастером.
Хранит обиду так же бережно, как и подарки.|Проверяет, были ли вы в сети.
Счастье находит в булочке. И делится.|Не завидует никому, и рядом тоже перестаёшь.
Не бросает на середине. Даже плохой фильм.|Заставляет поверить, что получится, и получается.
Может всё. Но зачем?|Рекорды ставит только по лежанию.
Отпуск проводит по пунктам.|Проигрыш в лото помнит с позапрошлого года.
Угадывает лучший столик, лучший день и лучший момент.|Верит людям сразу. И чаще всего не зря.
Читает мелкий шрифт. Все спасены.|Знает, чем кончится, ещё на первой серии.
Покупает палатку, хотя шли за хлебом.|На вопрос «почему?» отвечает «захотелось».
Сравнивает две одинаковые гречки.|Радуется, но сначала проверяет договор.
Через пять минут знает имя бармена, его мамы и собаки.|Рядом никто не остаётся в углу.
Замечает то, что в шуме потеряли все.|Одиночество превращает в отпуск.
Рассказывает твой секрет, потому что «все же свои».|Боится тишины больше, чем темноты.
Отвечает на звонок сообщением «что случилось?».|Репетирует фразу «мне пора» с самого порога.
Находит выход, потому что вход потерян.|Не расстраивается из-за планов. Их и не было.
Знает, где паспорт. Твой тоже.|Обещание записывает. И выполняет.
Три раза возвращается домой: за телефоном, за ключами и за собой.|Сдаёт всё в последнюю минуту. В чужую последнюю минуту.
Переставляет тарелки в чужой посудомойке.|Отдыхает строго с двух до четырёх.
С этим человеком не страшно быть серьёзным.|Не прячется за шутками. Говорит как есть.
Рассмешит даже налоговую.|Один взгляд, и важное совещание сорвано.
Спрашивает «а что смешного?» и правда хочет знать.|Анекдот рассказывает с введением и выводами.
Не может остановиться. Помогите.|На вопрос «как ты?» отвечает номером на пять минут.
Не говорит «не грусти». Просто сидит рядом.|Ценит хорошее вдвойне: проверяет, настоящее ли оно.
Находит плюс даже в понедельнике.|После разговора хочется открыть окно и петь.
На дне рождения вспоминает, что годы идут.|Ждёт подвоха даже от подарка.
Утешает погодой, когда умер телефон.|Про беду сообщает словами «ну есть нюансик».
Заранее знает, где запасной выход.|Проверит трижды, поэтому ничего и не случается.
Рядом сердце само замедляется.|В аврале говорит тихо, и все начинают слышать.
Прощается так, будто вы улетаете на Марс.|Гуглит симптом и прощается с близкими.
На крик «пожар!» отвечает «сейчас, доем».|Не замечает, что все давно переживают.
Обещанное существует, его можно потрогать.|Чинит, а не сочувствует. И это лучше.
Видит в луже портал. И ты уже тоже.|Любую скуку превращает в приключение за минуту.
Сказке задаёт вопросы по технике безопасности.|«Как обычно» считает лучшим блюдом в меню.
Отвечает на вопрос, который задали вчера.|Рассказывает сон дольше, чем он снился.
Не держит зла: не заметил, что было за что.|Рядом можно ляпнуть, и мир не рухнет.
Чувствует ссору за два дня до неё.|Слышит «всё нормально» и сразу едет.
О твоей грусти узнаёт последним в чате.|Спросит «ты плачешь?», когда уже закончился платок.
Прочитала бы и паузу между буквами. Находит там обиду.|Чужое плохое настроение уносит домой.
`);
// без рода: правим строки, где он пробрался
const fixA=(i,j,k,t)=>{ABOUT[i][j][k]=t};
fixA(2,0,1,"Не спрашивает «где ты?». Радуется любой минуте.");fixA(2,2,2,"Говорит «надо увидеться» и правда в это верит.");fixA(11,2,1,"О твоей грусти узнаёт после всего чата.");fixA(11,3,1,"Читает даже паузу между буквами. И находит там обиду.");fixA(11,0,1,"Не держит зла, потому что не замечает, за что.");

more(i=>TEACH[i>>1][i%2],(i,v)=>{TEACH[i>>1][i%2]=v},`
Пить чай, пока он горячий, и никуда не смотреть.|Идти пешком, даже если опаздываешь.
Нажимать «отправить», не перечитывая семь раз.|Выходить из дома с первого раза.
Говорить «мне не нравится» и не умирать после этого.|Спорить и оставаться друзьями.
Обнимать первым движением, а не последним.|Говорить «спасибо» длиннее, чем одним словом.
Не ждать ответа, глядя в телефон.|Дружить без отчётов.
Звонить просто так, без повода.|Помнить дни рождения без подсказки.
Лежать в воскресенье и не считать это провалом.|Проигрывать и заказывать десерт.
Доводить «когда-нибудь» до конкретного четверга.|Просить больше, чем дают.
Прыгать, не измерив глубину. Ну хотя бы в бассейн.|Покупать мороженое без сравнения цен.
Спать с решением одну ночь.|Читать, под чем подписываешься.
Говорить с соседями в лифте. Это не больно.|Звать гостей, даже если дома не идеально.
Уходить с вечеринки, когда хочется, а не когда все.|Молчать и не чинить тишину.
Терять ключи и сохранять лицо.|Менять план без траура по старому.
Класть вещь туда, откуда она взята. Фантастика, но работает.|Приходить вовремя. Для начала раз в год.
Молчать, когда хочется пошутить. Иногда.|Говорить «мне больно», а не «ха-ха».
Шутить, когда всё плохо. Особенно тогда.|Носить смешные носки на серьёзные встречи.
Грустить без чувства вины.|Признавать, что день не удался, и идти спать.
Радоваться сразу, не дожидаясь подвоха.|Говорить «зато» хотя бы раз в день.
Проверять прогноз погоды до похода, а не во время.|Бояться вовремя. Это полезно.
Выключать утюг один раз.|Верить, что молчание в чате это просто молчание.
Прибивать полку, а не рисовать её.|Просыпаться в этом мире. Тут тоже интересно.
Спрашивать «а что, если?» хотя бы по пятницам.|Рисовать на полях.
Пропускать чужие слова мимо. Половину точно можно.|Не искать обиду в точке.
Замечать, когда у друга другой голос.|Спрашивать «что случилось?» дважды. Во второй раз ответят.
`);
// из заметных черт берём одну: в другой компании те же двое прочтут про другую
const near2=(L,min,key)=>{const a=L.filter(x=>x[0]>min).sort((x,y)=>y[0]-x[0]),t=a.filter(x=>x[0]>a[0][0]*.55).slice(0,3);return t.length?t[mixOf((view.group||"")+"~"+key)%t.length]:L.sort((x,y)=>y[0]-x[0])[0]};
const weekNo=()=>Math.floor((today()+3)/7);
const HOLE2=Object.fromEntries(Object.entries(HOLE).map(([k,v])=>[k,v.map(t=>t.replace("Волнуются все","Волнуетесь оба").replace("Паникуете дружно и на голоса","Паникуете дуэтом").replace("Решаете сердцем все разом","Оба решаете сердцем").replace("Говорите всем время на час раньше. Да, всем.","Ставьте время на час раньше. Оба."))]));
// каждый понедельник компания получает следующие восемь историй из своей колоды
const scenesOf=()=>{const D=some(SCENES,SCENES.length,"sc",x=>x.id),k=weekNo()*8%D.length;return[...D,...D].slice(k,k+8)};
const linesOf=()=>{const keep=["bond","spark"],r=some(LINES.filter(l=>!keep.includes(l.id)),5,"ln",x=>x.id);return LINES.filter(l=>keep.includes(l.id)||r.includes(l))};
const turnOf=(x,n)=>Array.isArray(x)?x[(mixOf(view.group||"")+n)%x.length]:x;
// стрелки на карте: у каждой черты по нескольку объяснений
const lineS={laugh:lines(`
Комплимент это или приговор, непонятно. Но смешно.|Одно слово, и ты плачешь от смеха и немного от обиды.|Шутит с каменным лицом. Проверяйте пульс.
Пересказывает фильм, которого нет.|Из одной ложки делает спектакль на час.|Даёт прозвища чайнику, лифту и начальнику.
Рассказывает, как всё плохо, и это лучший стендап года.|Боится голубей. Очень подробно боится.|Кричит на навигатор. Навигатор молчит. Все лежат.
Смеётся так, что шутка уже не нужна.|Заражает весь стол за три секунды.|Поёт не те слова и не сдаётся.
Молчит весь вечер, потом говорит одно слово. Занавес.|Шепчет комментарии. Слышишь только ты.|Поднимает бровь, и ты уже под столом.
Не шутит. Просто так живёт.|Говорит серьёзно о том, о чём серьёзно нельзя.|Смешнее всего, когда злится на инструкцию.
`),night:lines(`
Скажешь «всё нормально», а в ответ: «Не ври».|Вспомнит, что именно тебе помогло в прошлый раз.|Молчит рядом так, что говорить уже не нужно.
Голос такой, что можно укачивать корабли.|Рядом понимаешь: никто не умер, всё решаемо.|Ставит чайник, и мир перестаёт шататься.
Скажет «хватит ныть», и почему-то правда хватит.|Не жалеет, а вытаскивает.|Назовёт вещи своими именами, и страшное сразу мельче.
Доведёт до смеха прямо сквозь слёзы.|Пришлёт кота в шляпе. В три ночи. Поможет.|Высмеет твою беду так, что она обидится и уйдёт.
Возьмёт трубку в любое время. Даже во сне.|Останется, пока не уснёшь.|Приедет с едой и без вопросов.
Задаст три вопроса, и окажется, что выход есть.|Найдёт номер нужного врача, юриста и пиццерии.|Составит план спасения. С приложением.
`),lure:lines(`
«Через десять минут у подъезда». И трубку уже положили.|Говорит «погнали» раньше, чем объяснит куда.|Стоит у двери с твоей курткой.
«А давай проверим, правда ли там призраки?»|Находит объявление «требуются смельчаки» и записывает двоих.|Предлагает ночной заплыв. В ноябре.
«Я тут познакомился с людьми, у них есть лодка».|Зовёт на пять минут. Возвращаетесь утром.|Уже всем пообещано, что ты придёшь.
Показывает три аргумента и билет на твоё имя.|«Это выгодно». И вот вы на острове.|Рассчитывает всё, кроме твоего желания спать.
«Хуже точно не будет». Бывало и хуже, но было смешно.|Спорит на желание. И выигрывает.|Придумывает вам легенду и чужие имена.
Молчит, молчит, а потом: «Поехали к морю».|Предлагает редко, поэтому все сразу собираются.|Говорит «можешь не ехать» так, что едешь.
`),calm:lines(`
Говорит медленно, и сердце догоняет.|При этом человеке стыдно паниковать.|Смотрит на пожар и ищет зефир.
Достаёт из сумки именно то, чего не хватало.|«По порядку. Что первое?» И становится легче.|Помнит номер брони. Всегда.
Начинает репортаж с места катастрофы. Катастрофа смешная.|Называет беду глупым именем, и она уменьшается.|Предлагает заплакать хором. На счёт три.
Укрывает пледом без спроса.|Держит за руку в самолёте. И не комментирует.|Наливает суп. Суп решает.
Паникует громче тебя, и ты вдруг взрослый человек.|Знает всё о худшем исходе. Он не такой уж страшный.|Говорит «мне тоже страшно». И уже не страшно.
Просто не замечает, что что-то случилось.|Спрашивает «есть будешь?». Вопрос закрыт.|Пожимает плечами с таким талантом, что хочется тоже.
`)};
LINES.forEach(L=>{if(!lineS[L.id])return;const f=L.x;L.x=(a,b)=>f(a,b).map(([k,t],i)=>[k,[t,...lineS[L.id][i]]])});
lineS.lure[2][0]="«Я тут кое с кем разговорился, у них есть лодка».".replace("Я тут кое с кем разговорился, у них есть лодка","Тут люди с лодкой, нас ждут");
Object.assign(LINES[1],{t:["От кого каждый смеётся сильнее всего.","Кто кого доводит до слёз. От смеха."]});
LINES[2].t=["К кому каждый пойдёт, когда плохо.","Чей номер наберут в три часа ночи."];LINES[3].t=["Кто кого втянет в историю.","Из-за кого вы окажетесь в чужом городе без зарядки."];LINES[4].t=["Рядом с кем каждому спокойнее всего.","Кто кому заменяет валерьянку."];LINES[5].t=["Чему один может научить другого.","Чего одному не хватает, а у другого в избытке."];LINES[6].t=["Где чаще всего заискрит и как это погасить.","Из-за чего хлопнет дверь и что с этим делать."];
// ещё две карты
LINES.push(
 {id:"tease",n:"Подколы",c:"#c8f04a",t:["Кто кого подкалывает чаще всего.","Кто чья любимая мишень."],v:(a,b,f)=>a.z[7]*.9-a.z[1]*.5+Math.abs(a.z[6]-b.z[6])*.3+Math.abs(a.z[4]-b.z[4])*.3+(b.z[11]<0?.3:0)+f.friend/80,x:(a,b)=>[["O-",["За потерянные ключи. Опять.","За «я почти вышел». Уже год.","За рюкзак, в котором живёт бутерброд."]],["O+",["За список списков.","За подписанные контейнеры.","За фразу «по плану у нас»."]],["C-",["За «а вдруг». На каждый «а вдруг» есть ответ.","За пять проверок одного утюга.","За аптечку размером с чемодан."]],["R-",["За покупки в час ночи.","За три ненужные вещи с распродажи.","За веру в гороскоп по чётным дням."]],["T-",["За скорость. То есть за её отсутствие.","За завтрак в два часа дня.","За «сейчас», которое длится вечно."]],["S-",["За голосовые по семь минут.","За знакомство с каждым голубем.","За «ой, я случайно рассказал всем»."]],["I+",["За теорию про дельфинов.","За идею, которую лучше не вспоминать.","За взгляд в окно посреди разговора."]],["F+",["За слёзы на рекламе.","За анализ одного смайлика.","За вопрос «ты не обижаешься?»."]],["A+",["За «я просто немного поработаю» в отпуске.","За грамоту с олимпиады на стене.","За будильник в субботу."]]],to:1,top:"Главная мишень для шуток"},
 {id:"envy",n:"Восхищение",c:"#ffa7e0",t:["Чему каждый тихо завидует. По-хорошему.","Что каждый хотел бы украсть у другого."],v:(a,b)=>Math.max(...b.z.map((x,i)=>Math.max(0,x-a.z[i]))),x:(a,b)=>[["T+",["Умению начать прямо сейчас.","Энергии. Где её продают?","Тому, как быстро всё решается."]],["W+",["Тому, как легко говорить людям хорошее.","Умению обнять и не застыть.","Терпению к чужим глупостям."]],["B+",["Верности. Без громких слов.","Тому, как хранятся старые дружбы.","Умению быть рядом годами."]],["A+",["Упорству. Просто железному.","Тому, как мечта становится задачей.","Умению не бросать на середине."]],["R+",["Холодной голове в горячий момент.","Тому, что всегда есть запасной план.","Умению не покупать лишнее."]],["S+",["Умению быть в одиночку и не скучать.","Внутренней тишине.","Лёгкости, с которой отклоняются приглашения."]],["O+",["Чистому столу. И вообще.","Тому, что вещи сами находятся.","Привычке делать, а не обещать."]],["H+",["Умению смеяться над своим провалом.","Лёгкости. Абсолютной.","Тому, как шутка находится сама."]],["M+",["Вере в то, что всё получится.","Хорошему настроению с утра. Подозрительно.","Умению видеть солнце в луже."]],["C+",["Нервам. Сделаны из троса.","Сну без будильника и мыслей.","Спокойствию в очереди."]],["I+",["Голове, в которой столько миров.","Тому, что скучно не бывает.","Умению придумать из ничего."]],["F+",["Тому, как точно считываются люди.","Умению слышать несказанное.","Тонкости. Самой настоящей."]]],to:1,top:"Больше всего восхищаются здесь"});
LINES[7].x=(f=>(a,b)=>f(a,b).map(([k,t])=>[k,t.map(x=>x.replace("За «я почти вышел». Уже год.","За «почти на месте». Уже год.").replace("За «ой, я случайно рассказал всем».","За секрет, который знает весь район."))]))(LINES[7].x);

// награды парочкам: ещё двадцать шесть
const both=k=>(a,b)=>Math.min(sc(a,k),sc(b,k)),mixd=(k,q)=>(a,b)=>Math.max(Math.min(sc(a,k),sc(b,q)),Math.min(sc(b,k),sc(a,q)));
DUO.push(
 ["Штаб-квартира","Все планы компании рождаются здесь. Остальных просто ставят в известность.",both("O+R+")],
 ["Магазин «Лишнее»","Вдвоём в торговый центр не пускать. Последний раз купили надувного фламинго.",both("R-T+")],
 ["Радио без кнопки «выкл»","Говорят одновременно и отлично друг друга слышат.",both("S-H+")],
 ["Тихий заговор","Переглянулись, и решение принято. Остальные узнают потом.",both("S+F+")],
 ["Пожарная команда","Когда все кричат, эти двое ищут огнетушитель.",both("C+O+")],
 ["Склад забытых вещей","Два зонта, три зарядки и чей-то паспорт. Всё это сейчас у кого-то в такси.",both("O-T+")],
 ["Клуб честных отзывов","Не спрашивайте их про новую стрижку, если не готовы.",both("W-R+")],
 ["Группа поддержки","Хвалят так, что ты уже почти летишь.",both("W+M+")],
 ["Философы на кухне","Начали с сериала, закончили смыслом жизни. Чай остыл дважды.",both("I+F+")],
 ["Два капитана","Корабль один. Плывёт он сразу в обе стороны.",both("A+W-")],
 ["Олимпийский резерв","Превращают в соревнование даже чистку картошки.",both("A+T+")],
 ["Сонное царство","Встреча в полдень у них считается ранней.",both("T-O-")],
 ["Архив компании","Помнят, кто что сказал в позапрошлом июле.",both("B+O+")],
 ["Конструкторское бюро","Придумают кровать из поддонов и на ней же уснут.",both("I+O+")],
 ["Двойная порция драмы","Сломанный ноготь здесь проживают как финал сезона.",both("F+C-")],
 ["Свободная касса","Никто никому ничего не должен. Держится годами.",both("B-C+")],
 ["Плохой и добрый","Один требует скидку, другой извиняется. Скидку дают.",mixd("W-A+","W+F+")],
 ["Шило и подушка","Одного не остановить, другого не поднять. Встречаются в кафе посередине.",mixd("T+S-","T-S+")],
 ["Сценарист и продюсер","Один видит дракона, другой считает, сколько он ест.",mixd("I+","R+")],
 ["Человек-праздник и его тень","Один на сцене, другой держит куртку и гордится.",mixd("S-H+","S+W+")],
 ["Тревога и валерьянка","Один спрашивает «а вдруг?», другой отвечает «ну и что».",mixd("C-","C+")],
 ["Ключи у него, адрес у неё".replace("Ключи у него, адрес у неё","Один теряет, другой находит"),"Идеальный круговорот вещей в природе.",mixd("O-","O+F+")],
 ["Шутка и смех","Один говорит, другой падает. Остальные платят за билет.",mixd("H+","M+W+")],
 ["Якорь и парус","Одному домой, другому за горизонт. Поэтому вы плывёте и не тонете.",mixd("B+C+","B-T+")],
 ["Мечта и дедлайн","Один обещает космос, другой уточняет, к какому числу.",mixd("I+O-","O+A+")],
 ["Суд присяжных","Любой ваш спор закончится у них. Решение обжалованию не подлежит.",both("R+C+")]
);
// места: теперь двадцать шесть, компании достаётся восемь
PLACES.push(
 ["Пунктуальность","O+C-","Приходит так рано, что помогает открывать.","Живёт в своём часовом поясе."],
 ["Харизма","S-M+","Входит в комнату, и в ней становится светлее.","Харизма есть. В режиме инкогнито."],
 ["Самоирония","H+C+","Первым делом смеётся над собой. Конкурентам нечего добавить.","Шутку про себя рассмотрит в течение трёх рабочих дней."],
 ["Спонтанность","T+R-","Чемодан собран всегда. В нём только шляпа.","Спонтанность внесена в календарь на четверг."],
 ["Злопамятность","B+F+W-","Помнит, кто не вернул карандаш в третьем классе.","Простит раньше, чем вы закончите извиняться."],
 ["Дипломатия","W+R+","Помирит кошку с пылесосом.","Скажет как есть. Дипломаты уже выехали."],
 ["Выживание в лесу","R+C+O+","Добудет огонь, воду и сигнал.","Попросит у медведя зарядку."],
 ["Внутренний ребёнок","H+I+","Не устоит перед лужей и воздушным шариком.","Внутренний ребёнок сдал экзамены и работает бухгалтером."],
 ["Мудрость","R+S+","Скажет одну фразу, и ты запишешь её на холодильник.","Совет даст смелый. Лучше сделать наоборот."],
 ["Энергия","T+M+","Заряжает телефоны прикосновением.","Осталось четыре процента. С утра."],
 ["Подозрительность","C-R+","Проверил даже эту страницу на подвох.".replace("Проверил даже эту страницу на подвох","Ищет подвох даже в этой строчке"),"Откроет дверь любому, кто скажет «это я»."],
 ["Романтика","F+I+M+","Видит знаки судьбы в чеке из магазина.","Дарит на праздник сковородку. Хорошую."],
 ["Командир","A+W-S-","Раздаёт указания, даже когда едет пассажиром.","«Как все, так и я». И все смотрят друг на друга."],
 ["Загадочность","S+I+","Никто не знает, где этот человек был вчера.","Рассказывает всё о себе ещё до знакомства."]
);

more(i=>{const k=Object.keys(NEED)[i/3|0];return NEED[k][1+i%3]},(i,v)=>{NEED[Object.keys(NEED)[i/3|0]][1+i%3]=v},`
Старт не проблема: кто-то уже в дверях.|Раскачиваться не придётся, вас раскачают.
Все готовы, никто не начинает.|«Ну что, идём?» звучит шестой раз.
Кто первым встал со стула, тот и главный по старту.|Поставьте таймер на пять минут. По звонку выходите все.
Кто-то уже всё продумал, расслабьтесь.|Маршрут есть, время есть, даже салфетки есть.
План звучит как «разберёмся на месте».|У каждого в голове свой план, и они не знакомы.
Запишите в чат: где, когда и кто берёт еду. Всё.|Дайте одному человеку право решать до ужина.
Сломалось? Ну, бывает. Едем дальше.|Кризис вы встречаете с бутербродом в руках.
Один ахнул, и ахают все.|Любая мелочь разрастается до размеров катастрофы.
Сначала еда, потом выводы.|Назначьте самого спокойного ответственным за новости.
Никто никого не бросит и не высмеет.|Обиды тут живут минут десять.
Слова летают острые. Берегите уши.|«Я просто честно» прозвучит раз пять.
За каждую колкость с вас один комплимент.|Ругайте идею, а не человека.
Смеяться будете даже там, где не положено.|Плохие моменты сразу становятся историями.
Слишком серьёзно для такого дела.|Шутка повисает в воздухе. Там ей и жить.
Включите самое глупое видео за год.|Объявите приз за худшую шутку.
Хорошее настроение включено в стоимость.|Даже дождь вы назовёте освежающим.
К вечеру повеет тоской.|Кто-то скажет «всё равно не получится». И все задумаются.
Берите сладкое. Много.|Начните с того, что точно получится.
Держитесь вместе, даже когда можно разойтись.|Отставших тут ждут.
К середине половина уже по своим делам.|Каждый думает, что его и так не хватятся.
Договоритесь о точке сбора. И о времени.|Одно общее дело на всех, иначе разбредётесь.
Скучно не будет: фантазия работает без выходных.|Из ничего вы сделаете событие.
Делаете как всегда. Как всегда и выйдет.|Все ждут идею. Идея не приходит.
Пусть каждый принесёт одну глупую мысль.|Спросите у ребёнка. Серьёзно.
Уставших тут замечают раньше, чем они сядут на пол.|Кто-то уже протягивает воду.
Кому-то плохо, а остальные узнают завтра.|Про чужую усталость догадаетесь по хлопку двери.
Договоритесь о слове «пауза». Без объяснений.|Каждый присматривает за одним человеком. По кругу.
Идёте в ногу, и это редкость.|Никто не ждёт и никто не бежит.
Одни уже там, другие ещё ищут второй ботинок.|Половина торопит, половина тормозит.
Разделитесь на быстрых и неспешных. Встреча на финише.|Быстрые отвечают за билеты, медленные за еду.
Шума и тишины вам нужно поровну.|Никто не прячется и никто не навязывается.
Одному нужен праздник, другому берушы.|Кто-то ищет компанию, кто-то выход.
Заведите тихий угол. И не ходите туда с вопросами.|Чередуйте: час вместе, час порознь.
Чистота у вас значит одно и то же.|Никто не считает чужие чашки.
Одного бесит крошка, другой не видит слона.|Носки на полу станут темой дня.
Дела на бумажке, бумажка на холодильнике.|Кто не убирает, тот платит за пиццу.
Хотят все, поэтому и получится.|Никого не нужно уговаривать.
К третьему часу интерес тает.|«А нам точно это надо?» спросят вслух.
Придумайте приз. Любой.|Делайте полчаса, потом решайте, продолжать ли.
Один говорит, остальные делают. Мир и порядок.|Главный есть, и корона ему не жмёт.
Либо командуют все, либо никто.|Решение принято. Потом ещё одно. Потом обратное.
Бросьте жребий, кто сегодня главный.|Каждый решает за свою часть, и точка.
`);
NEED.space[2][1]="Одному нужен праздник, другому беруши.";

// оценки словами
const mw=(D,t)=>more(i=>D[i],(i,v)=>{D[i]=v},t);
mw(BOND,`
Как будто знакомы с прошлой жизни|Одна голова на двоих, и та смеётся|Осторожно, вы можете срастись
Рядом легко дышится|Хорошая пара для любого вечера|Звоните друг другу чаще
Притираетесь, и это слышно|Половина совпала, половина спорит|Нормально. Как у людей
Любите друг друга через одного|Дружба с инструкцией|В маленьких дозах прекрасно
Масло и вода|Два будильника на разное время|Как вас вообще посадили рядом
`);
mw(MODES.love.bond,`
Кажется, пора выбирать фамилию коту|Так смотрят в кино, в последней сцене
Бабочки в животе и мир на кухне|Есть всё, чтобы было надолго
Любовь возможна. Работа тоже|Свидание удастся, если никто не опоздает
Искры есть, проводка слабая|Роман на одну весну
Через неделю поделите кота|Ваша химия больше похожа на опыт со взрывом
`);
mw(MODES.flat.bond,`
Можно брать ипотеку|Соседи мечты. Даже чашки стоят ровно
Дома хорошо, холодильник не поделён|Ужинать будете вместе, и это приятно
Нужен один график и две ванные|Терпимо, если есть дверь
Скотч посередине комнаты|Любите приезжать друг к другу. Ключевое слово: приезжать
Хозяйка услышит вас первой|Один останется, другой останется в истории
`);
mw(MODES.work.bond,`
Берите заказ любой сложности|Конкурентам пора нервничать
Дело пойдёт. Возможно, даже вовремя|Хорошая команда на трудный проект
Получится, если поделить обязанности|Нужен срок и человек с палкой
Проект назовут поучительным|Созвон, чтобы назначить созвон
Уволитесь оба. Даже если фирма ваша|Вдвоём вы сделаете вдвое меньше
`);
NICE.forEach((x,i)=>{x[1]=[x[1],...lines(`
Легенда, а не день|Вас будут просить повторить
Хорошо идёт|Почти без жертв
Серединка на половинку|Сойдёт. И посмеётесь
Держитесь там|Сложно, зато закаляет
Полный провал. Берите камеру|Не надо. Правда, не надо
`)[i]]});
const toget=lines(`
Коротко и весело: кофе на сорок минут или кино, где можно молчать. Неделю в палатке не надо.|Встречаться при свидетелях. Втроём вам легче, чем вдвоём.|Переписываться. На письме вы оба гораздо приятнее.|Играть друг против друга. Энергии хватит, а посуда останется цела.
Всё подряд: и отдыхать, и затевать общее дело.|Хоть ремонт, хоть отпуск. Главное, не расходиться надолго.|Открыть что-нибудь своё. Хотя бы традицию по пятницам.|Собирать остальных. Вокруг вас двоих всем хорошо.
Болтать, гулять, ездить куда глаза глядят. Рядом вам легче, чем за общей работой.|Ужинать, смеяться и никогда не заводить общую таблицу.|Отпуск без планов. А деньги считает кто-то третий.|Смотреть плохие фильмы и комментировать каждую сцену.
Делать что-то общее. Один проект сблизит вас быстрее десяти вечеринок.|Собрать шкаф. Говорить не придётся, а дружить начнёте.|Готовиться к чему-то сложному. В деле вы лучше, чем за столом.|Взять одну задачу на двоих и не обсуждать чувства до финиша.
Начать с малого: один вечер, одно дело на двоих. Дальше станет понятно.|Прогулка с целью: дойти, купить, вернуться. Разговор появится сам.|Попробовать новое для обоих. Глупо выглядеть лучше вдвоём.|Приготовить одно блюдо. Кто режет, кто мешает, решит характер.
`);

// для пары, соседей и работы: [держит, ломает, правило] ещё по два варианта
const modeS={love:`
Никому не приходится просить «побудь со мной».~Одному мало сообщений в день, другому много одного.~Придумайте короткий знак «я тут». Хватит смайлика.|«Скучаю» и «и я» приходят почти одновременно.~Один уже выбрал шторы, другой ещё выбирает, оставаться ли на ночь.~Говорите о сроках вслух. Молчание каждый понимает по-своему.
Утром кто-то обязательно нальёт второму кофе.~«Ты мне нравишься» у вас звучит как «ну, пойдёт».~Обнимайтесь молча. Слова подтянутся.|Прозвища у вас уже стыдно произносить при людях.~Комплимент здесь надо выпрашивать, с двух сторон.~Записки. На бумаге вы оба смелее.
Плохой день распознаётся по звуку ключа в двери.~Новую стрижку заметят через неделю. Оба.~Спрашивайте «что ты сейчас чувствуешь?». Да, странно. Работает.|Вы умеете просить прощения раньше, чем обидели.~Один вздыхает, другой уточняет, не простуда ли.~Хочешь цветы, скажи «хочу цветы».
Планы на субботу совпадают без переговоров.~Одному нужно в гости, другому нужно, чтобы гости ушли.~Приходить можно вместе, уходить порознь.|Вам одинаково хорошо и в толпе, и вдвоём.~На чужой свадьбе один танцует, другой ищет, где посидеть.~Договоритесь о слове «домой». И не спорьте с ним.
Смеётесь в самый неподходящий момент. Вместе.~Один лечит обиду шуткой, другой от этого обижается ещё раз.~Сначала «прости», потом шутка. Порядок важен.|У вас уже есть шутка, которую не объяснить.~Шутка про маму была лишней. Будет лишней и завтра.~Составьте список запретных тем. Три пункта.
Можете обсудить трудное и не хлопнуть дверью.~Оба умеют придумать трагедию из фразы «поговорим вечером».~Никогда не пишите «надо поговорить» без темы.|После ссоры вы просто идёте есть.~Ревность, тревога и три часа ночи. Классика.~Спать ложитесь помирившись. Или хотя бы накормленными.
Радуетесь и грустите в одном ритме.~Один говорит «ура», другой «посмотрим».~Дайте одному час погрустить, а другому час порадоваться. Потом меняйтесь.|Плохое настроение не застаёт вас обоих сразу.~Чужая хандра кажется упрёком. Это не упрёк.~Спросите: «Это про меня?» Почти всегда нет.
Мечтаете в одну сторону.~Одному переезд ради мечты, другому мечта в шаге от дома.~Выберите одну общую цель. Пусть даже это палатка.|Успех одного второй празднует громче.~Один вечно занят, другой вечно ждёт.~Один вечер в неделю без работы. Священный.`,
flat:`
Полотенца висят ровно, и никто не знает, чья это заслуга.~У одного всё на местах, у другого места на всём.~Общие комнаты по правилам, свои как угодно.|Беспорядок у вас общий и дружелюбный.~Чашка простоит в комнате до появления жизни.~Раз в неделю час уборки под музыку. Вместе.
Вечером вам обоим нужно одно и то же: люди или покой.~Караоке в десять вечера и мигрень за стеной.~Табличка на двери: зелёная «заходи», красная «меня нет».|Никто не вздрагивает от звонка в дверь. Или вздрагивают оба.~Один говорит с порога, другому нужно сорок минут тишины.~Первые полчаса дома никто ни с кем не разговаривает.
Потоп вы обсудите за чаем. Стоя в воде.~Скрипнула дверь, и вы оба не спите.~Договоритесь, кто смотрит, что там за шум. По чётным дням один.|Квитанции вас не пугают.~Из одной протечки вырастет разговор о том, как всё плохо.~Заведите копилку на поломки. И нервы целы, и кран.
Последний кусок пирога вы уступаете друг другу до утра.~Замечание о крошках прозвучит как объявление войны.~Просьба, а не приказ. «Пожалуйста» бесплатно.|Заболел один, суп варит другой.~«Это не моя чашка» станет любимой фразой.~Раз в месяц ужин без разговоров о быте.
Встаёте и ложитесь почти вместе, и никто никого не будит.~Блендер в семь утра. Комментарии излишни.~Громкие приборы только после девяти.|В коридоре вы не сталкиваетесь. Танец отработан.~Один собирается пять минут, другой занимает зеркало на час.~Второе зеркало. Самая выгодная покупка года.
Дела делаются как-то сами. То есть вами.~Лампочка перегорела в марте. Скоро снова март.~Одно дело в неделю каждому. Без обсуждений.|Счета оплачены, цветы политы.~Цветы вы завели зря.~Напоминание в телефоне. У обоих. С громким звуком.`,
work:`
Кто-то из вас закроет задачу, даже если погаснет свет.~Начатых дел у вас семь. Законченных, ну, скоро будет.~Новое не брать, пока не сдано старое.|Файл назван правильно. Уже победа.~Последняя версия называется «финал_точно_3».~Одна папка, одно имя, один ответственный.
Риски посчитаны до того, как стали новостями.~Смету вы напишете после того, как закончатся деньги.~Прежде чем обещать клиенту, посмотрите друг на друга и посчитайте до пяти.|Один взгляд на договор, и подвох найден.~«Да ладно, прорвёмся» здесь считается стратегией.~Спросите третьего. Того, кто скучный.
Скучных решений у вас не бывает.~Сделаете ровно то, что просили. А просили ерунду.~Подсмотрите у чужой отрасли. Там давно придумали.|Из провала вы сделаете новый продукт.~Логотип будет синий. Как у всех.~Десять плохих идей за десять минут. Одиннадцатая будет хорошей.
В понедельник вы оба правда хотите начать.~Мотивация ушла на обед и не вернулась.~Делите работу на куски по одному часу. И кофе после каждого.|Никто не спрашивает «а это обязательно?».~Оба ждут, что другому это нужнее.~Напишите, зачем вам это. Повесьте над столом.
Правки прилетают, пока ещё горячо.~Одному срочно вчера, другому нормально к пятнице.~Срок называйте датой и часом. Не словом «скоро».|Вы думаете на одной скорости, и созвоны короткие.~Пока один объясняет, другой уже сделал. Не то.~Сначала повторите задачу вслух. Потом бегите.
Плохое письмо от заказчика вы читаете вслух и смеётесь.~Одно «есть правки», и у вас обоих выходной испорчен.~Письма после семи вечера не открывать.|Сервер упал. Вы нет.~Паника размножается в переписке.~В кризис звоните, а не пишите.
Кто главный, решилось само и без крови.~Две концепции, две презентации, один очень уставший клиент.~Кто принёс заказ, тот и решает.|Один предлагает, другой доводит. Никто не меряется.~Правки к правкам к правкам.~Последнее слово по чётным дням у одного, по нечётным у другого.`};
Object.entries(modeS).forEach(([k,t])=>lines(t).forEach((v,i)=>{const p=MODES[k].p[i];[3,4,5].forEach((j,q)=>{p[j]=[p[j],...v.map(x=>x.split("~")[q].trim())]})}));
const duelS={love:`B+A-|Кто захочет жить вместе через неделю
S-|Кто познакомит с родителями на третий день
C-F+|Кто перечитает переписку перед сном
H+|Кто испортит романтический момент шуткой
O-|Кто забудет про годовщину
W-|Кто скажет «я же не сержусь» и сердится
I+M+|Кто устроит сюрприз на крыше
T-|Кто будет собираться на свидание два часа
R+|Кто спросит, сколько стоил букет
W+O+|Кто запомнит, как другой пьёт кофе`,flat:`O+W-|Кто составит правила и повесит на дверь
H+S-|Кто устроит вечеринку в среду
C-|Кто проснётся от шороха и разбудит другого
A+|Кто поставит турник и будет считать вслух
I+O-|Кто заведёт кактус, рыбок и забудет про них
R-|Кто закажет третью доставку за день
T-|Кто досидит в ванной до вмешательства спасателей
W+|Кто накормит чужих гостей
S+|Кто сделает вид, что дома никого нет
B+|Кто заплачет при переезде`,work:`C-|Кто перепроверит письмо восемь раз
H+|Кто уронит созвон одной шуткой
O+C+|Кто сдаст раньше срока и промолчит
R-T+|Кто пообещает клиенту невозможное
A+T+|Кто ответит на письмо в отпуске
W+|Кто возьмёт на себя чужую вину
T-O-|Кто скажет «почти готово», ещё не начав
R+W-|Кто найдёт ошибку в чужой таблице и покажет всем
I+|Кто нарисует на полях дракона вместо графика
S+|Кто проведёт созвон без камеры и звука`};
Object.entries(duelS).forEach(([k,t])=>MODES[k].duel.push(...lines(t)));
// ——— ещё шестнадцать историй «если вместе»: каждой компании на неделю достаётся семь ———
const story6=(t,e)=>({b:lines(t).map(l=>l.length>4?l:l.slice(0,4)),e:lines(e)[0]});
[
 ["ikea","Собираем шкаф",{order:3,plan:3,calm:2,lead:2,warm:1},`
Коробка|O+R+|{A} раскладывает винты по кучкам и считает.|Инструкцию унёс ветер. Или вы.
Шаг 1|T+|{A} уже что-то прикручивает. Кажется, задом наперёд.|Полчаса смотрите на картинку с человечком. Человечек доволен.
Шаг 4|A+W-|{A} уверенно говорит «это сюда». {B} молча показывает на рисунок.|Все говорят «давай ты».|R+
Шаг 7|C-|{A} находит лишний винт и не может думать ни о чём другом.|Осталось шесть винтов. Никого это не смущает.
Шаг 9|H+|{A} залезает в шкаф и отказывается выходить.|Работаете молча, как хирурги.
Финал|B+W+|{A} фотографирует всех на фоне шкафа. Шкаф чуть наклонился.|Дверца не закрывается. Называете это дизайном.`,"Шкаф стоит, дружба тоже. Лишних деталей ноль.|Шкаф стоит, если не дышать.|Теперь у вас есть полка. И никто не разговаривает."],
 ["heist","Идеальное ограбление",{plan:3,calm:3,lead:2,ideas:2,loyal:1},`
Штаб|R+|{A} чертит схему здания. С вентиляцией.|План на салфетке. Салфеткой уже вытерли стол.
Роли|H+I+|{A} приносит всем усы и чужие имена.|Идёте в своей одежде и под своими именами.
Вход|S-W+|{A} отвлекает охрану разговором. Охрана рассказывает про развод.|Охранника обходите на цыпочках. Он машет вам рукой.
Сейф|C+O+|{A} открывает замок с третьей попытки и не потеет.|Код от сейфа приклеен на сейфе.
Тревога|C-|{A} шепчет «всё пропало» громче сирены. {B} закрывает этот рот шоколадкой.|Сирена воет, вы спокойно выбираете лифт.|C+
Отход|T+|{A} ведёт машину. Все пристёгнуты и молятся.|Уезжаете на автобусе. С пересадкой.`,"Про вас снимут фильм. Вы будете ругать актёров.|Унесли не то, зато унесли красиво.|Вас поймали, потому что кто-то вернулся за шарфом."],
 ["island","Необитаемый остров",{plan:2,calm:3,loyal:2,care:1,order:1,ideas:2},`
Берег|C+|{A} осматривается и говорит: «Ну, зато море».|Час кричите. Чайки кричат в ответ.
День 1|O+A+|{A} строит шалаш. С прихожей.|Спите под пальмой. Кокосы голосуют против.
День 3|I+|{A} делает удочку из шнурка и серёжки.|Питаетесь бананами. Всё ещё бананами.
День 7|S-H+|{A} даёт имена крабам и знакомит с ними остальных.|Разговоры кончились. Слушаете волны.
День 12|W-A+|{A} и {B} делят остров на две страны. Визы дорогие.|Границ нет, всё общее. Даже единственная расчёска.|A+
Корабль|B+|{A} машет кораблю, но немного грустит.|Корабль проходит мимо. Вы спорите, чья очередь была дежурить.`,"Спасателей вы угощаете ужином и не спешите собираться.|Вернулись загорелыми и с новыми правилами дружбы.|Одного краба вы взяли с собой. Он единственный вёл себя прилично."],
 ["wedding","Гуляем на свадьбе",{laugh:2,light:2,start:2,space:2,warm:2},`
12:00|O-T-|{A} гладит рубашку в такси.|Все одеты и готовы. Тамада нервничает.
14:00|F+|{A} плачет уже на входе. Невесту ещё не видно.|Глаза сухие. Едите оливки.
16:00|S-H+|{A} берёт микрофон. Забрать его никто не может.|Тост читаете по бумажке. Коротко.
18:00|T+|{A} ловит букет, хотя стоит в другом конце зала.|Букет падает на пол. Все делают шаг назад.
20:00|M+S-|{A} водит хоровод. {B} пытается пройти к торту и попадает в хоровод.|Танцуете плечами, сидя.|S+
Полночь|S+|{A} сидит на крыльце с чужой бабушкой. Это лучший разговор вечера.|Уходите последними. Свет уже выключен.`,"Вас теперь зовут на свадьбы незнакомых людей.|Подарок вручили, салат унесли.|На фото вы есть. На всех фото у вас закрыты глаза."],
 ["band","Собираем группу",{ideas:3,want:2,laugh:1,lead:2,tempo:2},`
Название|I+H+|{A} предлагает «Мокрый тостер». Остальное уже не важно.|Название ищете месяц. Пока вы просто «группа».
Репетиция|T-O-|{A} приходит к последнему припеву.|Все вовремя. Соседи тоже.
Песня|F+M-|{A} пишет текст. После первого куплета хочется обнять стену.|Поёте чужое. Зато знаете слова.
Спор|W-|{A} говорит, что барабаны громкие. {B} играет громче.|Все хвалят всех. Звучит ужасно.|A+
Концерт|C-|{A} забывает слова и поёт список покупок.|На сцене вы спокойны. Зал пуст.
Слава|A+|{A} уже даёт автограф. Курьеру.|Записываете песню на телефон и слушаете сами.`,"Вторую песню просят три раза.|Маме понравилось. Мама просит потише.|Распались из-за творческих разногласий. То есть из-за пиццы."],
 ["mystery","Детектив в поезде",{plan:3,care:2,calm:2,ideas:2,laugh:1},`
Вагон 1|C-|{A} говорит, что проводник странный. Проводник просто устал.|Подозрительного никто не замечает. Кроме трупа в меню: рыба.
Вагон 3|F+|{A} замечает, что дама в шляпе врёт.|Все пассажиры кажутся милыми.
Купе|O+R+|{A} рисует схему, кто где сидел.|Улики складываете в пакет с бутербродами.
Допрос|S-W+|{A} пьёт чай со всеми подозреваемыми и знает их детство.|Вопросы задаёте по списку из фильма.
Версия|I+|{A} уверяет, что виноваты близнецы. {B} просит сначала найти близнецов.|Версий нет. Есть чай.|R+
Развязка|A+S-|{A} собирает всех в вагоне-ресторане и держит паузу.|Преступник признаётся сам: вы очень медленно думали.`,"Дело раскрыто за две станции до конечной.|Преступник найден. Ваши чемоданы нет.|Виноваты оказались вы. Не спрашивайте."],
 ["cat","Заводим общего кота",{care:3,warm:2,order:2,loyal:2,lead:1},`
Приют|W+F+|{A} выбирает самого грустного. Потом ещё одного.|Кот выбирает вас. Вздыхает и выбирает.
Имя|I+H+|{A} предлагает назвать кота «Бухгалтерия».|Кота зовут Кот.
Ночь 1|T-C+|Кот спит на {A}. Шевелиться нельзя никому.|Кот бегает до утра. Вы тоже.
Диван|O+|{A} покупает когтеточку. Кот благодарит и точит диван.|Дивана больше нет.
Ветеринар|C-|{A} волнуется в очереди сильнее кота. {B} держит обоих.|Кот здоров, счёт большой.|C+
Год|B+|{A} празднует день рождения кота. С колпаками.|Кот считает вас прислугой. И прав.`,"Кот доволен. Большей похвалы не бывает.|Кот терпит. Вы ходите тихо.|Кот ушёл к соседям. Там график кормления."],
 ["reality","Попали в шоу на выживание",{want:3,loyal:2,calm:2,start:2,lead:1},`
Кастинг|S-|{A} за минуту рассказывает продюсеру всю жизнь.|В анкете у всех «ну, обычный человек».
Выпуск 1|A+|{A} собирается побеждать. Все остальные собираются есть.|Никому не нужна победа. Режиссёр плачет.
Выпуск 3|W-|{A} говорит на камеру то, что думает. {B} узнаёт это из эфира.|Все хвалят друг друга. Рейтинги падают.|F+
Испытание|T+C+|{A} съедает жука раньше всех и просит добавки.|Жука рассматриваете час. Жук нервничает.
Тайный союз|R+S+|{A} молча договаривается со всеми сразу.|Союз у вас один и громкий.
Финал|W+B+|{A} делит приз на всех. Режиссёр опять плачет.|Приз уходит съёмочной группе. По ошибке.`,"Вас зовут на второй сезон и просят быть злее.|Дошли до середины. Стали мемом.|Вылетели всей командой в первом выпуске. Рекорд шоу."],
 ["space","Летим на Марс",{calm:3,plan:3,space:2,loyal:2,ideas:1},`
Старт|C-|{A} уточняет, проверил ли кто-нибудь люк.|Перед стартом все спят.
Месяц 1|O+|{A} подписывает тюбики с едой.|Борщ плавает по кораблю. Никто не признаётся.
Месяц 3|S+|{A} занимает дальний отсек и счастье.|Дальний отсек пустует. Все сидят в одном.
Месяц 5|H+|{A} пугает экипаж стуком снаружи. {B} не разговаривает два дня.|Шуток нет. Есть отчёты.|C-
Посадка|R+C+|{A} сажает корабль вручную и спрашивает, кто голодный.|Автопилот справляется. Вы аплодируете автопилоту.
Марс|I+F+|{A} молча смотрит на закат. Он тут синий.|Первые слова на Марсе: «Тут связь ловит?»`,"Колонию назвали в вашу честь. Криво, но от души.|Долетели. Один тапок остался на орбите.|Вернулись за зарядкой. С полпути."],
 ["marathon","Бежим марафон",{want:3,tempo:3,care:1,light:2,start:1},`
Регистрация|A+|{A} записывает всех на полную дистанцию. Не спросив.|Записались на пять километров. Округлили.
Старт|T+|{A} исчезает за горизонтом на первой минуте.|Стартуете последними. Осознанно.
Км 5|H+|{A} машет болельщикам, как королева. {B} делает вид, что бежит отдельно.|Бежите молча и сопите.|S+
Км 10|T-|{A} переходит на шаг и собирает цветы.|Темп держите. Сами в шоке.
Км 20|W+F+|{A} останавливается, чтобы завязать чужой шнурок.|Каждый борется со своей ногой.
Финиш|B+|{A} ждёт последнего у ленты. Лента уже свёрнута.|Медали надеваете прямо в метро.`,"Добежали все. Один даже дважды.|Добежали до кафе на двенадцатом километре. Хорошее кафе.|Забег выиграла бабушка с палками. Вы ей хлопали."],
 ["tv","Снимаем своё кино",{ideas:3,lead:2,plan:2,warm:1,laugh:2},`
Сценарий|I+|{A} пишет про любовь пылесоса и луны.|Сценарий: два человека идут и разговаривают.
Кастинг|S-A+|{A} берёт себе главную роль. И вторую.|Никто не хочет в кадр. Снимаете дерево.
Дубль 1|H+|{A} смеётся на слове «трагедия». Дубль двенадцать.|С первого дубля. Подозрительно.
Дубль 20|A+W-|{A} кричит «не верю!». {B} не верит, что это всерьёз.|Режиссёра нет, все договариваются жестами.|W-
Монтаж|O+R+|{A} не спит две ночи, и всё наконец складывается.|Монтаж делает чей-то племянник.
Премьера|F+|{A} плачет на титрах. Там есть имя.|Премьера на кухне. Попкорн лучше фильма.`,"Приз зрительских симпатий. Зрителей было девять.|Критики назвали фильм «смелым». Спасибо им.|Файл не сохранился. Возможно, к лучшему."],
 ["museum","Ночь в музее",{calm:2,ideas:2,space:2,laugh:2,care:1},`
23:00|T-I+|{A} застывает у картины. Уже сорок минут.|Все залы пройдены за десять минут.
00:10|C-|{A} уверяет, что рыцарь моргнул.|Свет гаснет. Никто не замечает.
01:00|H+|{A} встаёт на постамент. Туристы фотографируют.|Говорите шёпотом. Даже кашляете шёпотом.
02:00|R+|{A} поправляет экскурсовода. {B} делает вид, что вы не знакомы.|Экскурсовод засыпает раньше вас.|W+
03:00|S-|{A} дружит с охранником. Вам открывают закрытый зал.|Закрытый зал закрыт.
05:00|F+M-|{A} тихо говорит: «Они все когда-то жили». Все молчат.|Рассвет встречаете в сувенирном.`,"Вас пустят ещё. Охранник попросил.|Культурно. Местами даже слишком.|Ваза была копией. Вам так сказали, чтобы вы не плакали."],
 ["repair","Делаем ремонт",{order:3,plan:2,calm:2,want:2,warm:1},`
Обои|I+|{A} выбирает фламинго. На все четыре стены.|Белые стены. Чуть белее, ещё белее.
Смета|R+|{A} округляет смету вверх и оказывается слишком добрым.|Смета называется «посмотрим».
День 3|T+O-|{A} ломает стену. Не ту.|Стены целы. Работа, кажется, не началась.
День 9|W-|{A} видит, что криво, и говорит. {B} кладёт шпатель и уходит гулять.|Криво видят все. Молчат тоже все.|F+
День 20|O+A+|{A} доклеивает последний угол в час ночи.|Последний угол закрывает шкаф.
Гости|H+|{A} водит экскурсию по пятнам.|Гости спрашивают, когда начнёте ремонт.`,"Красиво. Соседи просят телефон мастера.|Жить можно. В одной комнате даже хорошо.|Вы переехали. Так было проще."],
 ["auction","Гаражная распродажа",{start:2,warm:1,laugh:2,lead:1,plan:2,light:1},`
07:00|O+T+|{A} расставляет всё по цене и цвету.|Столы собираете, когда уже пришли люди.
09:00|B+M-|{A} не отдаёт старую лампу. «С ней столько связано».|Продаётся всё. Даже стул, на котором сидят.
10:00|S-W+|{A} продаёт утюг вместе с историей утюга.|Покупатели берут молча и быстро.
11:00|R-|{A} покупает вещи с соседнего стола.|Денег стало больше. Так и задумано.
12:00|R+W-|{A} торгуется до последнего рубля. {B} тайком отдаёт даром.|Цену снижаете, не дождавшись вопроса.|W+
14:00|H+|{A} устраивает аукцион на пустую коробку. Коробку берут.|Остатки уносите домой.`,"Заработали на ужин и продали пылесос дважды.|Вышли в ноль. Зато без хлама.|Домой привезли больше, чем увезли."],
 ["snow","Застряли в снегу",{care:3,calm:3,warm:2,laugh:2,loyal:1},`
18:00|C+|{A} глушит мотор и достаёт термос.|Термоса нет. Есть одна мятная конфета.
19:00|T+|{A} выходит толкать. Машина не согласна.|Ждёте. Снег тоже ждёт.
20:00|C-|{A} пишет всем родным прощальное. Связь пропадает на слове «люблю».|Никто не волнуется. Это волнует.
21:00|H+I+|{A} придумывает игру в «я вижу». Видно только белое. {B} выигрывает.|Радио ловит одну станцию. Там про удобрения.|R+
23:00|W+F+|{A} отдаёт свою шапку и говорит, что жарко.|Греетесь спорами.
01:00|S-|{A} уговаривает тракториста. Тракторист теперь ваш друг.|Трактор приезжает сам. Чудо.`,"Каждую зиму вы теперь вспоминаете это с улыбкой.|Ноги холодные, разговоры тёплые.|Договорились ездить только летом. И на поезде."],
 ["exam","Готовимся к экзамену",{want:3,plan:3,order:2,calm:1,laugh:1},`
За месяц|O+A+|{A} делает карточки. Трёх цветов.|Месяц? Ещё целая вечность.
За неделю|R-H+|{A} предлагает выучить только чётные билеты.|Учите всё подряд. По алфавиту.
Ночь|C-|{A} уже ничего не помнит. Даже фамилию. {B} пересказывает всё с начала.|Ночью спите. Дерзко.|R+
Утро|T-O-|{A} приходит к концу и без ручки.|Все на месте. Ручек больше, чем людей.
Билет|I+|{A} не знает ответа, но рассказывает так, что записывает даже комиссия.|Отвечаете по учебнику. Учебник гордится.
После|W+B+|{A} ждёт остальных у двери с пирожками.|Расходитесь спать до конца лета.`,"Сдали все. Преподаватель просит ваши карточки.|Сдали. Как именно, лучше не вспоминать.|Увидимся на пересдаче. Место встречи то же."]
].forEach(([id,n,w,t,e])=>SCENES.push({id,n,w,...story6(t,e)}));
{const r=SCENES.find(s=>s.id==="repair").b[1];r[2]="{A} округляет смету вверх. И всё равно мало.";const m=SCENES.find(s=>s.id==="marathon").b[2];m[2]="{A} машет болельщикам, как на параде. {B} делает вид, что бежит отдельно."}
// у старых историй другой финал и совет от случая к случаю
const endS=lines(`
Повторить хочется уже завтра.|Об этом дне будут легенды. Часть из них правда.|Кто-то уже создал чат с названием «Ещё раз».
Бывало и лучше, но рассказать есть что.|Никто не уснул. И то хорошо.|Повторите. Когда отдохнёте друг от друга.
Договорились никому не рассказывать. Рассказали все.|Лет через пять станет смешно.|Дружба пережила и это. Чудом.
`);
const endOf=(r,key)=>{const i=r.p>=65?0:r.p>=38?1:2;return vr([r.S.e[i],r.S.e[i],...endS[i]],key)};

// ещё сорок восемь карточек «кто из вас»
WHO.push(...lines(`
S-T+|Кто заговорит с кассиром о жизни|S+|Кто выберет кассу без кассира
I+R-|Кто поверит, что в доме живёт призрак|R+C+|Кто пойдёт проверить и починит трубу
O-H+|Кто придёт в разной обуви|O+W-|Кто заметит это первым и скажет вслух
B+C-|Кто проводит до двери и попросит написать|B-C+|Кто забудет написать, что всё в порядке
A+T+|Кто выйдет на пробежку в дождь|A-T-|Кто смотрит на это из окна с какао
F+W+|Кому незнакомцы рассказывают свою жизнь|F-W-|Кто на это скажет «ну бывает»
H+C-|Кто хохочет на американских горках от ужаса|C+S+|Кто едет с лицом бухгалтера
M+R-|Кто купит лотерейный билет и уже тратит выигрыш|M-R+|Кто объяснит, какие там шансы
O+A+|Кто читает инструкцию к чайнику|T+R-|Кто уже включает и нюхает дым
I+O-|Кто забудет, зачем зашёл в комнату|O+F+|Кто подскажет зачем
W-H+|Кто дразнит официанта|W+S-|Кто потом извиняется и оставляет чаевые
A+B-|Кто уедет за мечтой с одним чемоданом|B+M-|Кто будет хранить твою кружку
S-A+|Кто станет ведущим на любой вечеринке|S+H+|Кто комментирует её шёпотом
T-R+|Кто выбирает арбуз двадцать минут|T+M+|Кто уже ест его прямо на рынке
C-O+|Кто возит с собой аптечку|C+O-|Кто лечит всё подорожником
F+I+|Кто плачет от красивой музыки|H+F-|Кто в этот момент подпевает не туда
B+S-|Кто устроит встречу одноклассников|B-S+|Кто случайно окажется в этот день в другом городе
R-H+|Кто нажмёт на красную кнопку ради шутки|R+W+|Кто уже отсоединил провод
A-M+|Кому хорошо в гамаке|A+C-|Кто и в гамаке отвечает на письма
W+T-|Кто ждёт, пока все доедят|W-T+|Кто просит счёт, пока ты жуёшь
I-O+|Кто заказывает одно и то же десять лет|I+T+|Кто берёт блюдо, название которого нельзя прочесть
M-S+|Кто слушает дождь и не хочет разговаривать|M+S-|Кто зовёт всех прыгать по лужам
R+S-|Кто выторгует скидку на бесплатное|W+R-|Кто заплатит дважды, потому что неудобно
O-B+|Кто потеряет подарок, который ты сделаешь|F+O+|Кто сохранит даже ленточку от него
H+M-|Кто шутит про конец света|C-M-|Кто закупает на него гречку
T+W-|Кто сигналит в пробке|T-C+|Кто в это время подпевает радио
A+I+|Кто построит ракету в гараже|R+I-|Кто спросит про разрешение на гараж
S+F+|Кто знает о твоей влюблённости раньше тебя|S-F-|Кто спросит о ней при всех
C+A-|Кто проспит метеорит|T+C-|Кто первым заснимет его и убежит
B+R+|У кого есть твои запасные ключи|O-W+|Кто потеряет их и приедет сидеть с тобой под дверью
H+W+|Кто рассмешит плачущего ребёнка|F+C-|Кто заплачет вместе с ним
I+S-|Кто рассказывает сон за завтраком всем|I-W-|Кто скажет «это просто сон»
A+R-|Кто поспорит на то, чего не умеет|A-R+|Кто заранее ставит против
O+M+|Кто поливает цветы и разговаривает с ними|O-A-|У кого выживает только кактус
B-T+|Кто живёт на чемоданах|B+T-|Кто живёт в одном доме с рождения и рад
W-R+|Кому страшно показывать свой дизайн|W+M+|Кто похвалит даже черновик черновика
F-T+|Кто уйдёт, не заметив, что все плачут|F+T-|Кто останется мыть посуду и слушать
H-O+|Кто не смеётся на стендапе|H+S-|Кого комик вытащит на сцену
S+I+|У кого есть тайный блог|S-O-|Кто случайно отправит его в общий чат
C-W+|Кто извинится перед столом, ударившись|C+W-|Кто поругается со столом и победит
M+B+|Кто хранит билеты из кино|M-B-|Кто выбрасывает даже фотографии
A+W+|Кто запишет всех на благотворительный забег|A-H+|Кто будет болеть с мегафоном
R-C-|Кто гуглит «можно ли есть зелёный хлеб»|R+T-|Кто просто не ест зелёный хлеб
O+H+|Кто шутит по расписанию|I+H+|Кто смешит, не понимая чем
`).map(([a,q,b,p])=>[[a,q],[b,p]]));

// ещё цифры: компании достаётся десять из двадцати четырёх
const NUMS=ms=>{
  const n=ms.length,A=k=>mean(ms.map(m=>sc(m,k))),T=k=>Math.max(...ms.map(m=>sc(m,k))),D=i=>sdev(ms.map(m=>m.z[i])),r=(v,a,b)=>Math.round(lim(v,a,b)),q=(v,a,b,c,t)=>[v.toLocaleString("ru-RU"),plural(v,a,b,c)+" "+t];
  return[
   q(r(n*.7+A("O-")*2+1,0,15),"зарядка","зарядки","зарядок","останется в чужих квартирах за год"),
   q(r(3+A("I+")*4+n*.5,1,20),"идея","идеи","идей","для совместного бизнеса умрёт до утра"),
   [r(50+A("O+")*20-D(0)*12,3,97)+"%","вероятность, что все придут в один день"],
   q(r(6+D(3)*7+A("W-")*5+n,1,40),"минута","минуты","минут","вы проспорите из-за музыки в машине"),
   q(r(2+T("R-T+")*4+n*.4,0,18),"покупка","покупки","покупок","на троих, о которых все пожалеют").map((x,i)=>i?x.replace(" на троих,"," вскладчину,"):x),
   q(r(1+A("F+")*3+A("M-")*2+n*.3,0,14),"раз","раза","раз","кто-то заплачет на мультике. В этом году"),
   [r(45+A("C+")*22,4,98)+"%","шанс доехать до аэропорта без паники"],
   q(r(20+A("S-")*14+A("H+")*8+n*3,3,99),"фото","фото","фото","за вечер, и одно из них удачное"),
   q(r(A("T-")*25+D(0)*18+20,2,95),"минута","минуты","минут","между первым «выходим» и дверью"),
   q(r(2+T("H+I+")*4+n*.3,1,15),"прозвище","прозвища","прозвищ","появится у вас к лету"),
   [r(38+A("B+")*22+A("O+")*8,3,97)+"%","вероятность, что чат будет жив через десять лет"],
   q(r(4+A("A-")*3+A("M+")*2+n*.5,1,16),"порция","порции","порций","мороженого уйдёт за одну прогулку"),
   q(r(1+A("W-")*3+D(1)*3,0,12),"раз","раза","раз","за год кто-то выйдет из чата. И вернётся"),
   q(r(30+A("I+")*20+A("S+")*8,5,99),"минута","минуты","минут","может длиться разговор об инопланетянах")];
};

// утренние вопросы: ещё сто шестьдесят
DAILY.push(...lines(`
S-R-|Кто расскажет спойлер и не заметит
O+C+|Кто соберёт кубик Рубика и не похвастается
T+H+|Кто залезет на дерево в парадной одежде
F+B+|Кто хранит твой секрет с прошлого года
A+I+|Кто напишет книгу раньше остальных
W-S+|Кто закатывает глаза молча, но громко
M+S-|Кто заговорит в лифте о погоде и всех развеселит
R-I+|Кто купит карту сокровищ
C-S-|Кто звонит, когда можно написать
O-W+|Кто опоздает, но с пирожками
B+R+|Кому ты оставишь ключи и кота
H+F-|Кто смеётся над твоей бедой раньше, чем посочувствует
A-C+|Кто не встанет с дивана даже при пожарной тревоге
T-I+|Кто полчаса смотрит на стену и думает о рыбах
W+S-|Кто познакомит тебя со своей мамой через час
A+O-|Кто хочет всё сразу и ничего не успевает
R+M-|Кто читает прогноз погоды как приговор
F+S-|Кто узнаёт все сплетни первым
I+C-|Кто придумал себе болезнь, которой нет
B-W-|Кто удалит тебя из друзей за опечатку
T+O+|Кто соберёт чемодан за семь минут
M-H+|Кто пошутит на собственных похоронах
S+A-|Кто мечтает, чтобы всё отменили
R+H+|Кто выигрывает в споре с помощью мема
O+W+|Кто принесёт запасные носки для всех
C+I+|Кто первым поздоровается с инопланетянином
W-O-|Кто не вернёт книгу и ещё поругает её
A+F-|Кто не заметит, что все устали
B+T+|Кто сорвётся в другой город на твой день рождения
H+R-|Кто поспорит на бритую голову
M+C+|Кто спит в самолёте при турбулентности
F+R-|Кто влюбится в отпуске
I+W-|Кто критикует собственный сон
O-S-|Кто потеряет телефон, пока по нему говорит
T-W+|Кто ждёт тебя под дождём и не жалуется
S+R+|Кто знает ответ, но промолчит
C-H+|Кто визжит громче всех в комнате страха
A+W+|Кто станет президентом и всех простит
B-I+|Кто исчезнет на год и вернётся с бородой и мудростью
R-O-|Кто заплатит чужой картой по ошибке
F-O+|Кто ответит на признание в любви «спасибо, принято»
M-W+|Кто скажет «всё нормально» с таким лицом
H+T-|Кто смеётся над шуткой через пять минут
S-O+|Кто устроит вечеринку со списком гостей и бейджами
A-W+|Кто отдаст тебе последнюю котлету
I-C+|Кто скажет «это просто кошка», когда в темноте горят глаза
T+B-|Кто сменит номер и забудет сказать
O+F-|Кто исправит ошибку в твоём любовном письме
R+B-|Кто уйдёт из компании, если найдёт выгоднее
C+S-|Кто выступит перед стадионом без подготовки
W+C+|Кого слушаются собаки и дети
H+B+|Кто через двадцать лет расскажет про тебя тот самый случай
F+A+|Кто работает со слезами на глазах, но в срок
M+O-|Кто забыл всё дома и рад прогулке обратно
S+T-|Кто живёт в режиме «не беспокоить»
I+F-|Кто расскажет о космосе, пока у тебя горит дом
B+W-|Кто ругает тебя, но другим не разрешает
A+C+|Кто полезет на Эверест после обеда
R-S+|Кто тайно играет в лотерею
T-M+|Кто просыпается к обеду и поёт
O+I-|Кто ест одно и то же по понедельникам
C-R-|Кто паникует и жмёт на всё подряд
W-F+|Кто знает, куда уколоть, и всё-таки колет
S-M+|Кто поёт песню на весь автобус
H-R+|Кто объяснит, почему шутка не работает
A-O+|Кто раскладывает подушки и больше ничего не хочет
B+I+|Кто придумал вам общий герб
T+F-|Кто перебьёт на самом важном месте
M-O+|Кто заранее выбрал музыку на похороны
F+M+|Кто плачет от счастья чаще, чем от горя
R+T+|Кто найдёт выход из лабиринта за минуту
I+O+|Кто нарисует план побега с картинками
H+W-|Кто придумает кличку твоему бывшему
C+B-|Кто расстанется по телефону, жуя яблоко
S+W-|Кто выключит свет и сделает вид, что спит
A+S-|Кто продаст снег зимой
O-F+|Кто забыл поздравить и мучается третий день
W+I+|Кто вяжет шапку для твоего кактуса
T+R+|Кто успеет на поезд, который уже тронулся
B-M+|Кто уехал без прощания, но прислал открытку
M-I+|Кто пишет завещание в стихах
S-C+|Кто поёт в караоке мимо нот и доволен
R-W+|Кто отдаст деньги первому, кто грустно посмотрит
F-H+|Кто пошутит про твою стрижку до того, как увидит слёзы
O+H-|Кто не смеётся, а отмечает «смешно» галочкой
A-R-|Кто надеется, что само рассосётся
C-I+|Кто слышит шаги на чердаке, хотя чердака нет
W+A-|Кто уступит и место, и мечту
T+S+|Кто уйдёт гулять ночью и вернётся утром
B+H-|Кто серьёзно спросит, друзья ли вы
I-S-|Кто пересказывает новости всем подряд
M+R+|Кто верит в лучшее, но зонт берёт
O-C-|Кто теряет билет и находит его в зубах
H+O+|Кто прячет подарки с картой и подсказками
F+T+|Кто бросится мирить дерущихся голубей
A+B+|Кто потащит тебя к успеху за шкирку
S+M+|Кто счастлив в пустом кинотеатре
W-I-|Кто назовёт современное искусство мазнёй
R-F+|Кто верит гороскопу больше, чем врачу
C+O-|Кто сидит на горящем стуле и говорит «тепло»
T-B+|Кто ответит на твоё письмо через год, зато длинно
I+M+|Кто устроит праздник в честь вторника
M-A+|Кто выиграет и скажет «могло быть лучше»
S-W-|Кто скажет тост, после которого тишина
O+B-|Кто вернёт тебе вещи в подписанном пакете
H+A+|Кто победит и сделает смешной танец
F+O-|Кто плачет над потерянной варежкой
B+C+|Кто дождётся тебя у больницы с супом
R+I-|Кто разгадает фокус и испортит праздник
W+H-|Кто не понял шутку, но улыбнулся из вежливости
A-S-|Кто болтает, пока другие работают
T+A-|Кто бегает по кругу, лишь бы не начинать дело
C-A+|Кто боится высоты, но лезет
I-B+|Кто носит один свитер со школы
M+W-|Кто весело говорит тебе гадости
O-M-|Кто смотрит на гору посуды и видит смысл бытия
S+O+|Кто раскладывает книги по цвету и никому не показывает
F-C+|Кто во время землетрясения спросит, будешь ли ты доедать
H+S+|Кто смеётся в пустой комнате
R-M+|Кто поедет автостопом с одной шоколадкой
B-F-|Кто забудет твоё имя на твоей свадьбе
W+T+|Кто прибежит раньше, чем ты закончишь фразу «мне нужна по…»
A+H-|Кто воспринимает шашки как войну
I+B+|Кто построит вам дом на дереве, но для взрослых
C+R-|Кто прыгнет с тарзанки, не спросив про верёвку
T-F+|Кто долго молчит, а потом говорит самое важное
O+S-|Кто назначит время, место и дресс-код для пикника
M-T+|Кто бежит от грустных мыслей буквально
S-B-|Кто дружит со всеми и ни с кем
H-W+|Кто гладит по голове, когда ты шутишь
R+F+|Кто знает, почему ты злишься, лучше тебя
F-I+|Кто забыл о свидании, потому что строил модель вселенной
W-B+|Кто скажет твоему начальнику всё, что думает
A-I+|Кто придумает машину, чтобы не вставать
C-W-|Кто ругается, когда страшно
B+O-|Кто помнит о тебе всегда, а о встрече никогда
T+I-|Кто бежит быстро, но по тому же маршруту
M+F-|Кто не знает, что на него уже месяц обижаются
O+T-|Кто аккуратно и очень медленно режет торт
S+C+|Кто спокойно ужинает в ресторане в одиночку с видом победителя
H+C+|Кто споткнулся на сцене и поклонился
R-A+|Кто ставит будильник на пять, потому что начинает новую жизнь
I+R+|Кто изобретёт что-то полезное из вилки
F+W-|Кто обижается первым и язвит вторым
W+M-|Кто утешает всех, а о своей грусти молчит
A+T-|Кто строит империю, не вставая с кровати
B-O-|У кого велосипед живёт своей жизнью
C+M-|Кто говорит «всё плохо» совершенно спокойно
S-T-|Кто сидит в гостях до утра и не замечает намёков
M+I-|Кому для счастья хватает картошки
T+W-|Кто закончит за тебя предложение, и неправильно
O-R+|Кто гений, но в тапках на разные ноги
H-S+|Кто приходит на вечеринку почитать
I-W+|Кто дарит полезное, то есть опять полотенце
`).map(x=>[x[0],x[1]]));
const seenQ=new Set();for(let i=DAILY.length-1;i>=0;i--){if(seenQ.has(DAILY[i][1]))DAILY.splice(i,1);else seenQ.add(DAILY[i][1])}

// погода, ссоры, герои и задания
SKY.push(...lines(`
Осадки в виде мемов|Телефон лучше держать под рукой. И не за едой.
Дружеский циклон|Сегодня всех тянет друг к другу. Не сопротивляйтесь.
Радуга после вчерашнего|Кто поругался, сегодня легко помирится.
Туман с просветами|К обеду выяснится, что именно вы вчера решили.
Жара в комментариях|Одно слово может раздуть спор на весь день. Выберите доброе.
Ветер перемен|Кто-то предложит новое. Не говорите «нет» сразу.
Моросит лень|Делайте половину. Вторая половина подождёт.
Солнце сквозь зевоту|Утро тяжёлое, вечер отличный. Доживите.
Давление растёт|Все немного на взводе. Поешьте и проветрите комнату.
Ясная голова|Хороший день для решений, которые вы откладывали.
Метель из дел|Просите о помощи первым. Тогда помогут и второму.
Парад планет|Совпадает всё: время, место и настроение. Почти подозрительно.
Гололёд|Осторожнее с шутками про чужую внешность.
Оттепель|Тот, кто молчал, сегодня напишет.
Бархатный вечер|Зовите гостей. Даже если дома не убрано.
Гроза в стакане|Много шума из ерунды. К вечеру все будут смеяться.
Лунный ветер|Хочется уехать. Хотя бы на другую остановку.
Морозный юмор|Шутки сегодня понимают не все. Поясняйте смайликом.
Приливная волна|Разом навалится всё. И так же разом схлынет.
Полный штиль|Никто не пишет первым. Напишите вы.
Искры на проводах|Удачные идеи приходят в дороге. Записывайте.
Тёплый фронт|Кто-то давно хочет сказать вам хорошее. Дайте повод.
Пыльная буря в шкафу|День, чтобы вернуть чужие вещи. Они знают, что они у вас.
Затмение на полчаса|Кто-то пропадёт со связи. Ничего страшного, вернётся с едой.
Облачно, возможны объятия|Без предупреждения. Уклоняться бесполезно.
Дождь из совпадений|Вы подумаете об одном и том же. Проверьте вслух.
Сухо и смешно|День коротких ответов и длинного смеха.
Кометный хвост|Старая история вернётся. Встретьте её со смехом.
`));
Object.entries({0:`{A} купит билеты, пока {B} решает, хочет ли ехать.|{A} доедает десерт, {B} только открыл меню.|{B} скажет «давай завтра». {A} не знает такого слова.|{A} ходит кругами у двери. {B} выбирает носки.|{A} ответит за {B}. Это была ошибка.`,
1:`{A} три раза извинится, {B} спросит, за что.|{B} пришлёт «ок». {A} прочитает это как разрыв отношений.|{A} хвалит, {B} ищет подвох.|{B} назовёт вещи своими именами. Одна из вещей принадлежит {A}.|{A} уступит и запомнит. {B} даже не поймёт, что был выбор.`,
2:`{A} планирует общий отпуск. {B} узнаёт, что у него отпуск.|{B} уедет и не скажет. {A} узнает по фотографии.|{A} спросит «мы вообще друзья?». {B} в это время спит.|{A} считает часы без ответа. {B} считает овец.|{B} отменит встречу одной строчкой. {A} напишет в ответ двенадцать.`,
4:`{B} уже нажимает «купить», {A} ещё читает отзывы.|{A} скажет «я предупреждал». Это будет правдой и ошибкой.|{B} верит знакам, {A} верит чекам.|{A} предложит подумать. {B} уже всё чувствует.|{B} выберет дорогу по красоте. {A} будет молчать очень выразительно.`,
5:`{B} включит громкую связь. {A} выключит телефон.|{A} отменит планы и расцветёт. {B} завянет.|{B} расскажет всем то, что {A} держит при себе.|{B} придёт «на минутку». {A} посмотрит на часы через час.|{A} скажет «мне надо побыть в тишине», {B} спросит почему. И ещё раз почему.`,
6:`{B} поставит кружку без подставки. {A} услышит это из другой комнаты.|{A} пришлёт напоминание. {B} пришлёт сердечко и забудет.|{B} найдёт решение за минуту до срока. {A} постареет на год.|{A} переложит вещи {B} «как удобнее». Неудобно станет всем.|{B} возьмёт чужую зарядку. {A} знает её серийный номер.`,
7:`{A} пародирует {B}. Похоже. В этом и беда.|{B} ждёт извинений, а приходит мем.|{A} подпишет {B} в телефоне так, что лучше не видеть.|{B} скажет «это не смешно». {A} засмеётся ещё громче.|{A} превратит жалобу {B} в номер. Зал в восторге, {B} нет.`,
9:`{B} составит список всего, что может пойти не так. {A} добавит «метеорит» и уйдёт.|{A} потеряет документы и зевнёт. {B} поседеет.|{B} позвонит пять раз подряд. {A} увидит вечером.|{A} опоздает на рейс спокойно. {B} опоздает с криком.|{B} шепчет «мы все умрём». {A} уточняет, до ужина или после.`}).forEach(([k,t])=>RIFT[k].push(...t.split("|")));
RIFT[2]=RIFT[2].map(x=>x.replace("{B} узнаёт, что у него отпуск","{B} узнаёт об отпуске из общего чата"));RIFT[4]=RIFT[4].map(x=>x.replace("{A} скажет «я предупреждал»","{A} скажет «а было предупреждение»"));RIFT[1]=RIFT[1].map(x=>x.replace("Одна из вещей принадлежит {A}.","{A} краснеет."));RIFT[0]=RIFT[0].map(x=>x.replace("{B} только открыл меню","{B} всё ещё читает меню").replace("{A} ответит за {B}. Это была ошибка.","{A} выберет за двоих. {B} хочет другое.")); RIFT[6]=RIFT[6].map(x=>x.replace("{A} переложит вещи {B} «как удобнее». Неудобно станет всем.","{A} наведёт порядок. {B} теперь ничего не найдёт.").replace("{B} поставит кружку без подставки. {A} услышит это из другой комнаты.","{B} ставит кружку без подставки. {A} слышит это из другой комнаты."));RIFT[7]=RIFT[7].map(x=>x.replace("{A} подпишет {B} в телефоне так, что лучше не видеть.","{A} придумает прозвище. {B} узнает о нём позже всех.").replace("{A} пародирует {B}. Похоже. В этом и беда.","{A} показывает пародию. {B} узнаёт себя. В этом и беда.").replace("{A} превратит жалобу {B} в номер. Зал в восторге, {B} нет.","{B} жалуется, {A} делает из этого номер. Зал в восторге, {B} нет."));
CALM.push(..."Спросите «ты сейчас злишься или голодный человек?».|Напишите друг другу по одному смайлику. Без слов.|Поменяйтесь ролями на пять минут. Станет смешно.|Выйдите на улицу. Стены любят ссоры, а небо нет.|Кто прав, не важно. Важно, кто поставит чайник.|Уступите сегодня. Завтра уступят вам.|Перечитайте сообщение голосом мультяшной утки.|Дайте спору глупое название. Он сразу уменьшится.|Обнимитесь на три секунды. На четвёртой станет неловко, и вы засмеётесь.|Отложите до утра. Утром этого спора уже нет.|Спросите у третьего. Пусть теперь ссорятся с ним.|Скажите: «Мне важно, а не правильно».|Купите мороженое. С холодным ртом не покричишь.|Признайте, что оба немного переборщили.|Вспомните самый глупый общий день.|Сыграйте в камень, ножницы, бумагу. До трёх.".split("|"));
CALM[8]="Спросите: «Это злость или голод?» Чаще голод.";
HERO.push(...lines(`
W+F+|{A} сегодня заметит то, о чём ты молчишь.
R+O+|{A} сегодня найдёт пропажу. Даже ту, о которой забыли.
H+M+|{A} сегодня рассмешит кого-то до икоты.
S-|{A} сегодня знает новость, которую не знает никто.
T+A+|{A} сегодня делает за час то, что другие за день.
B+|{A} сегодня напишет «ну как вы там?» раньше всех.
I+H+|{A} сегодня придумает фразу, которая войдёт в историю чата.
C+B+|{A} сегодня стоит как скала. Прислоняйтесь.
O+W+|{A} сегодня накормит кого-нибудь. Будьте рядом.
M-|{A} сегодня скажет что-то грустное и очень точное.
R-T+|{A} сегодня рискнёт, и это окупится.
W-R+|{A} сегодня скажет «стоп». Послушайтесь.
A+B+|{A} сегодня вытащит всех на себе.
F+S+|{A} сегодня всё понимает без слов. Не отворачивайтесь.
T-C+|{A} сегодня учит всех не спешить.
H+C+|{A} сегодня смеётся в лицо понедельнику. Даже если не понедельник.
S-W+|{A} сегодня познакомит вас с кем-то важным.
I+F+|{A} сегодня видит знаки. Один из них настоящий.
`));
DARE.push(..."{A} и {B} весь день отвечают друг другу рифмой.|{A} хвалит {B} при всех. Долго. Не останавливаться.|{B} придумывает, на какой еде похож характер {A}.|{A} и {B} находят песню, которую ненавидят оба.|{A} рассказывает {B} свой самый глупый страх.|{B} присылает фото того, что лежит слева. {A} придумывает этому легенду.|{A} и {B} спорят, у кого детское фото смешнее. Судят остальные.|{A} выбирает, что {B} съест на ужин. Без вредительства.|{B} пишет {A} письмо из 2050 года.|{A} и {B} меняются одним рецептом. Готовить обязательно.|{A} загадывает предмет, {B} угадывает за десять вопросов.|{B} записывает голосом рекламу {A}. Как рекламу пылесоса.|{A} и {B} придумывают общее тайное рукопожатие.|{A} отвечает на любое сообщение от {B} словом «гениально». До ночи.|{B} и {A} вспоминают, кто кому должен. Долги прощаются.|{A} показывает последнюю фотографию в телефоне. {B} отвечает тем же.|{A} и {B} молча обмениваются тремя смайликами. Остальные гадают, о чём речь.|{B} советует фильм, {A} обязан посмотреть. Хотя бы начало.|{A} придумывает, кем {B} работает в параллельной вселенной.|{A} и {B} весь день на «вы».|{B} рисует портрет левой рукой. {A} угадывает, кто это.|{A} и {B} загадывают, что будет через год. Запишите и спрячьте.|{A} выучит одно слово на новом языке и научит {B}.|{A} пересказывает {B} любимый фильм в пяти словах.|{A} и {B} делают одно доброе дело для кого-то третьего. Тайно.|{B} сочиняет про {A} две строчки. Рифма не обязательна.|{A} и {B} находят десять минут на звонок. Без повода.|{A} показывает место, где думается лучше всего. {B} показывает своё.|{B} говорит, чему научила дружба с {A}. Серьёзно, хоть раз.|{A} и {B} ставят друг другу мелодию звонка.".replace("{A} выбирает, что {B} съест на ужин. Без вредительства.","{A} выбирает ужин, {B} его ест. Без вредительства.").replace("{B} придумывает, на какой еде похож характер {A}.","{B} решает, какая еда похожа на {A} по характеру.").split("|"));
for(let i=DARE.length-1;i>=0;i--)DARE[i]=DARE[i].replace("{B} записывает голосом рекламу {A}. Как рекламу пылесоса.","{B} записывает рекламу. Товар называется «{A}».").replace("{B} говорит, чему научила дружба с {A}. Серьёзно, хоть раз.","{B} говорит, чему научила эта дружба. {A} слушает серьёзно.").replace("{A} отвечает на любое сообщение от {B} словом «гениально». До ночи.","{B} пишет что угодно, {A} отвечает только «гениально». До ночи.").replace("{A} обязан посмотреть","{A} смотрит").replace("{B} решает, какая еда похожа на {A} по характеру.","{B} решает, какой едой по характеру был бы человек по имени {A}.").replace("{B} сочиняет про {A} две строчки. Рифма не обязательна.","{B} сочиняет две строчки. Главный герой {A}.");

// «кто сегодня»: ещё темы и причины
TOPICS.push(
 ["dj","Кто ставит музыку",1,"S-H+","{A} ставит музыку",["Соседи уже знают весь альбом.","Будет громко, и будет хорошо.","Одна песня прозвучит шесть раз."],["Тихий плейлист, который удивит всех.","Включит что-то странное. Вам понравится.","Спросит «нормально?» после каждой песни."]],
 ["photo","Кто всех фотографирует",0,"I+F+","{A} всех фотографирует",["Кадр будет красивый. Но подождите, свет не тот.","Поймает момент, где вы настоящие."],["Палец в кадре, зато от души.","Одно фото. Кто моргнул, тот моргнул."]],
 ["cook","Кто готовит",0,"W+O+","{A} готовит",["Накормит всех и ещё с собой даст.","Рецепт в голове, фартук на месте."],["Пельмени тоже блюдо.","Держите номер доставки наготове."]],
 ["secret","Кто рассказывает секрет",0,"S-F+","{A} рассказывает секрет",["И так собирался вырваться наружу.","Начнёт с одного, закончит тремя."],["Секрет будет маленький. Но честный.","Долго подумает и выберет самый безопасный."]],
 ["walk","Кто гуляет с собакой",0,"T+M+","{A} гуляет с собакой",["Непонятно, кто кого выгуливает.","Вернутся оба мокрые и счастливые."],["Собака будет ждать. Долго.","Двор, куст, домой. Рекорд скорости."]],
 ["seat","Кто сидит впереди",1,"A+W-","{A} сидит впереди",["Это было решено ещё до жребия.","Музыка и окно теперь тоже под управлением."],["Честно предлагает поменяться. Не соглашайтесь.","Впереди тоже можно спать."]],
 ["last","Кому последний кусок",1,"A-O-","{A} забирает последний кусок",["Кажется, половина уже надкушена.","Справедливость восторжествовала. И жуёт."],["Пополам? Нет, жребий есть жребий.","Съест и будет чувствовать вину минуты две."]],
 ["plan","Кто планирует встречу",0,"O+R+","{A} планирует встречу",["Таблица придёт через десять минут.","Время, место и запасное место уже выбраны."],["Встреча будет. Когда-нибудь. Где-нибудь.","Напишет «ну что, когда?» и пропадёт."]],
 ["joke","Кто рассказывает анекдот",0,"H+","{A} рассказывает анекдот",["Остановить уже не получится.","Смеяться начнут до конца."],["Перепутает финал, и так даже смешнее.","Анекдот будет про трёх программистов. Держитесь."]],
 ["dare","Кто выполняет желание",0,"R-H+","{A} выполняет желание",["И уже подозрительно улыбается.","Соглашается, не дослушав. Ваш шанс."],["Попросит письменное описание.","Держите желание в рамках закона."]],
 ["early","Кто уходит спать первым",0,"S+T-","{A} уходит спать первым",["Уже зевает третий раз.","Плед и тишина ждут."],["С кровати ещё час будет писать в чат.","Уйдёт под протесты. Свои."]]
);
const topS={dish:[["Губка уже выбрала любимчика.","«Я потом» закончилось прямо сейчас."],["Даже тарелки удивились.","Хоть кто-то сделает это нормально."]],pay:[["«Я угощаю» прозвучало само.","Чек не открывайте, просто верьте."],["Попросит разделить счёт по граммам.","Сдачу пересчитает дважды."]],film:[["Сюжет не поймёт никто, обсуждать будете неделю.","Три часа, чёрно-белый, гениальный."],["Проверенная классика. Все уснут довольными.","Выберет тот же, что в прошлый раз."]],food:[["Вопрос «а может» не принимается.","Вы уже идёте. Просто не заметили."],["Сорок минут на меню заложите сразу.","Выберет ближайшее. Гениально просто."]],shop:[["Принесёт чипсы вместо молока. Чипсы вкуснее.","Бегом. Без списка. С азартом."],["Позвонит из магазина четыре раза.","Обойдёт все полки. Познакомится с ценами."]],trash:[["Пакет смотрит с укором.","Сделать вид, что не видно, больше не выйдет."],["Вынесет и ещё пол протрёт.","Герой в тапках."]],call:[["Через минуту уже на «ты».","Выбьет бесплатный соус одним обаянием."],["Напишет в чат поддержки. Тоже считается.","Глубокий вдох. Гудки. Ещё вдох."]],drive:[["Ни одного лишнего слова в адрес других водителей.","Пробка? Время для подкаста."],["Все познакомятся с тормозами.","Дорога будет запоминающейся."]],sorry:[["И обнимет сверху.","Уже давно хотелось, просто не было повода."],["Глядя в окно и очень тихо.","«Извини, что ты так это понял». Старается."]],wake:[["Шторы нараспашку, кофе на столе.","Сопротивление бесполезно."],["Первым делом надо разбудить будильщика.","Напишет «доброе утро» в полдень."]],first:[["На старт, внимание, уже финиш.","Ждать тут не умеют."],["Спросит «а может, ты?». Нет, не может.","Сначала чай."]],wish:[["Приготовьте реквизит.","Скучно не будет, обещаю."],["Пожелает спать пораньше. Уважайте.","Возьмёт паузу до завтра. Имеет право."]]};
topS.sorry[1][1]="«Ну ладно, перегиб был». Большая победа.";
TOPICS.forEach(t=>{const x=topS[t[0]];if(x){t[5].push(...x[0]);t[6].push(...x[1])}});

// двор: другие подписи и реплики
const capS=lines(`
Такси подано. {B} везёт, {A} командует.|{A} нашёл лучшее место во дворе. Оно на {B}.
Круг почёта. {A} и {B} уже забыли, кто водит.|{B} убегает из принципа, {A} догоняет из любви к спорту.
{A} рассказывает анекдот. {B} начинает смеяться на середине.|{B} просит остановиться. {A} не умеет.
{A} и {B} здороваются. Координация подвела.|Тайное рукопожатие {A} и {B}. Очень тайное, даже для них.
{A} работает будильником. {B} против.|{B} видит седьмой сон. {A} пришёл как реклама.
Операция «Испуг». {A} на позиции, {B} нюхает цветы.|{A} крадётся. {B} думает о вечном.
{A} и {B} меряются характером. Рулетку никто не взял.|Спор века: {A} против {B}. Предмет спора утерян.
{A} молчит рядом. {B} уже легче.|{B} сегодня не в духе. {A} приносит плечо.
{A} пишет «выхожу». {B} знает, что это значит.|{B} ждёт. {A} ищет второй носок.
{A} открывает сезон прыжков. Согласия никто не дал.|Чехарда! {A} разгоняется, остальные пригибаются.
Живая пирамида. {A} держит, {B} машет крылом или чем есть.|{B} лезет выше всех. {A} делает вид, что не тяжело.
Волна пошла. {B} узнает о ней позже.|Все синхронно. Кроме одного. Да, это {B}.
`);
capS[0][1]="{A} занимает лучшее место во дворе. {B} и есть это место.";capS[4][1]="{B} видит седьмой сон. {A} врывается, как реклама.";capS[3][1]="{A} и {B} исполняют тайное рукопожатие. Очень тайное, даже для них.";
SKITS.forEach((s,i)=>{if(capS[i])s.cap=[s.cap,...capS[i]]});
polesV(QUIP,`
Подождите меня. Нет, правда, подождите.|Я на своей волне. Она медленная.|Ещё пять минуточек.
Стоять скучно!|Кто последний, тот варёная тыква!|Я тут уже три круга намотал. И ещё три.
У тебя лепесток на носу. Уже час.|Мне нравится. Это максимум.|Говорю прямо, стою криво.
Обнимашки по записи и без.|Тебе не холодно?|Возьми мой пирожок.
Мне бы дорогу подлиннее.|Привязываться? К чему, к фонарю?|Я тут проездом.
Все на месте? Пересчитаю.|А помните, как мы сюда пришли?|Не расходитесь далеко.
Победила подушка. Опять.|Мне и второго места много.|Цель на сегодня: полежать.
Выше ворот прыгнуть? Легко.|Записывайте: это был рекорд.|Завтра будет ещё лучше.
Думать буду потом.|А что будет, если лизнуть фонарь?|Так велела луна.
Вероятность дождя тридцать процентов.|По моим расчётам, пора есть.|Сначала план, потом лапы.
Поговори со мной! О чём угодно!|А давайте позовём ещё кого-нибудь!|Тихо? Сейчас исправим.
Мне и на краю двора хорошо.|Тсс. Слышите? Вот именно.|Я не прячусь. Я отдыхаю.
Кто-то взял мою лапу. А, это моя.|Порядок? Не слышали.|Где-то тут был план.
Фонарь стоит криво. Терплю.|Лепестки я уже подмёл. Почти.|Шаг влево, и всё симметрично.
Мне не щекотно.|Давайте по делу.|Это двор, а не цирк. К сожалению.
Смотри, я умею падать!|Почему скелет не пошёл на вечеринку? Не с кем.|Ой, хвостом задело. Сам хвост виноват.
Лепестки падают. Как и всё.|Люблю, когда темно и дождь.|Ничего. И это пройдёт.
Солнце у меня внутри, я проверял. Нет, правда!|Пахнет пирожками и удачей.|Даже фонарь сегодня улыбается.
А вдруг луна упадёт?|Вы закрыли ворота? А окна?|Мне кажется, на нас смотрит кот.
Рухнет, тогда и подумаем.|Дышим. Просто дышим.|Паника отменяется, есть печенье.
Камень как камень.|Луна это спутник, а не сыр.|Прыгнул, приземлился. Физика.
За теми воротами дракон. Маленький.|Этот лепесток раньше был облаком.|Представьте, что мы в книге.
Что? А, ничего не почувствовал.|Толкайте сильнее, мне нормально.|Кто обиделся? Когда?
Ты моргнул грустно.|Здесь кто-то недавно мечтал.|Я чувствую тебя через экран.
`);
[[0,1,3,"Три круга готово. И ещё три."],[6,1,2,"Лепестки почти подметены. Почти."],[7,1,3,"Ой, хвост. Хвост виноват."],[8,1,1,"Солнце у меня внутри. Проверено."],[11,1,1,"Кажется, ты сейчас грустишь."],[10,0,3,"Прыжок, посадка. Физика."]].forEach(([i,j,k,t])=>{QUIP[i][j][k]=t});
polesV(WISH,`
Чтобы утро начиналось после обеда.|Чтобы дорога была длинной.
Реактивный ранец!|Чтобы не было красных светофоров.
Чтобы все перестали притворяться.|Одну честную газету.
Чтобы никто не ел в одиночку.|Суп для всех.
Крылья. Напрокат.|Билет в один конец и обратно.
Чтобы мы так и сидели вместе.|Чтобы никто не уезжал.
Гамак.|Пусть всё останется как есть.
Кубок. Любой, но большой.|Чтобы получилось с первого раза.
Удиви меня, звезда.|Чего хочет сердце. Оно знает.
Запасное желание.|Чтобы сошлось до копейки.
Чтобы двор был размером с город.|Микрофон!
Дверь с табличкой «не сейчас».|Остров. Без соседей.
Чтобы вещи сами возвращались.|Вторые ключи. И третьи.
Чтобы всё стояло ровно.|Полку для полок.
Чтобы поняли правильно.|Чтобы сбылось без сюрпризов.
Чтобы люди чаще падали со смеху.|Ведро блёсток.
Тихий дождь и окно.|Чтобы можно было грустить спокойно.
Лето. Прямо сейчас.|Чтобы всем повезло разом.
Чтобы крыша держалась.|Чтобы ничего не случилось. Вообще.
Ну, пусть будет чай.|Мне хватит. Отдай кому-нибудь.
Новый кран на кухню.|Удобные тапки.
Город под водой. С метро.|Говорящего кота.
Бутерброд.|Не знаю. Что тут обычно просят?
Чтобы тебе стало легче.|Чтобы меня поняли без слов.
`);
// реплики сценок во дворе
const SAYS={};lines(`
Отсюда видно всё!|Вперёд, мой транспорт!|Тут даже ветер другой.
Не поймаешь!|Догоняй, черепаха!|Я быстрее собственной тени!
Перерыв.|Всё, ты победил, уйди.|Дышу. Не мешай.
Заходит кот в интернет…|Идут как-то два облака…|Знаешь, почему фонарь грустный?
Ещё раз!|Нет-нет, другой рукой!|Давай по счёту. Три!
Я не сплю!|Кто здесь?!|Ещё одну серию. Сна.
БУ!|ГАВ!|Налоговая!
Очень смешно.|Я чуть не выпал из тела.|Месть будет. Нескоро, но будет.
Одинаковые. Идём есть.|Мир. До завтра.|Спор перенесён на пятницу.
Ладно. Ничья.|Хорошо, но я запомню.|Твоя правда. Сегодня.
Спасибо.|Посиди ещё.|Уже легче.
И где?|Я старею тут.|Пять минут, говоришь…
Пробки! Во дворе!|Меня задержал голубь.|Я был близко! Мысленно!
Ещё круг?|Кого я пропустил?|Мягкая посадка!
Не дышите.|Отсюда видно мой дом.|Кто чихнёт, тот виноват.
Две секунды. Рекорд!|Инженер среди нас есть?|Стояло же!
А я с вами!|Подождите, начинаю!|Это был мой личный ритм.
Мы сработаемся.|Где ты был раньше?|Так, теперь мы банда.
Интересно с тобой.|Ты странный. Мне нравится.|Надо это обсудить.
Ты всегда так?|Нам нужен переводчик.|Давай держать дистанцию. Метра три.
Я лучше тут.|Я комментатор.|Спорт опасен для здоровья.
Ой.|Это не я.|Так и задумано.
Моё!|Кто первый, того и начинка!|Я только попробую. Всё.
Делим на всех.|По кусочку каждому!|Руки помыли?
А добавка будет?|Кому крошки?|Это была разминка?
Это моя песня!|Громче!|Меня уже не остановить!
Ко мне, у меня зонт!|Кто говорил, что дождя не будет?|Под зонт, быстро!
Тёплая!|Плюх!|Это лучший душ в жизни!
Это точно не ветер.|Оно дышит.|Скажите маме, что я любил пирожки.
Это просто кот!|Он нас боится больше!|Хвост. Значит, кот.
`).forEach(([a,...b])=>{SAYS[a]=[a,...b]});
// без рода в прошедшем времени: сущность не мальчик и не девочка
Object.assign(SAYS,{"Перерыв.":["Перерыв.","Всё, победа твоя, уйди.","Дышу. Не мешай."],"Очень смешно.":["Очень смешно.","Моя душа вышла и вернулась.","Месть будет. Нескоро, но будет."],"Пробки! Во дворе!":["Пробки! Во дворе!","Меня задержал голубь.","Уже минут сорок почти рядом!"],"Ещё круг?":["Ещё круг?","Никого не забыли?","Мягкая посадка!"],"Мы сработаемся.":["Мы сработаемся.","Где же тебя носило раньше?","Так, теперь мы банда."],"Интересно с тобой.":["Интересно с тобой.","Странно с тобой. Мне нравится.","Надо это обсудить."],"Это точно не ветер.":["Это точно не ветер.","Оно дышит.","Передайте маме: пирожки были вкусные."]});
// похвала и беды в историях: ещё по три на каждую причину
lines(`
Раскачка займёт ровно ноль минут.|Мотор уже гудит, садитесь.|Кто-то крикнет «за мной!», и все пойдут.
Собираетесь так, будто впереди вечность.|Все ждут знака. Знак тоже ждёт.|На «поехали» никто не решается.
Есть список. Есть даже список того, что забыли.|Всё учтено, кроме чудес.|Заблудиться вам не дадут.
Надежда на авось. Авось в отпуске.|Кто взял билеты? Тишина.|Каждый уверен, что всё взял другой.
Пульс ровный, руки не дрожат.|Проблемы видят ваши лица и уходят.|Паника стучалась, ей не открыли.
Волнение передаётся у вас по воздуху.|Все дышат часто и советуют разом.|Из искры сомнения мигом выйдет пожар.
Подставят плечо раньше, чем споткнёшься.|Ссора закончится чаем.|Даже замечания тут звучат ласково.
Шпильки летят во все стороны.|Нежность есть, но её прячут.|Кто-то обязательно скажет лишнее. И не одно.
Животы заболят от смеха, а не от страха.|Неловкие паузы вымерли.|Любую беду вы разыграете по ролям.
Лица как на паспорте.|Смешное случится, но его не заметят.|Вместо шуток факты.
Солнце у вас с собой.|Нытьё тут не приживается.|Уныние заглянуло и передумало.
Радость выдают по капле.|Хмуро. Местами ливень из вздохов.|«А смысл?» прозвучит до обеда.
Один за всех, и бутерброды пополам.|Уйти одному тут никто не даст.|Держитесь друг за друга даже во сне.
Компания тает, как мороженое.|«Я скоро» прозвучит раза три. Без возвращений.|Связь теряется раньше, чем сигнал.
«А что, если» спасёт вас раза три.|Скучный путь вы даже не рассмотрите.|Идеи лезут быстрее, чем успеваете записать.
Выберете то, что уже выбирали.|Свежая мысль заблудилась по дороге.|Инструкция закончилась, и вы замерли.
Чужую усталость тут слышат по шагам.|Кто приуныл, тому первая порция.|Никто не останется один на один с бедой.
«Ты чего молчишь?» спросят слишком поздно.|Намёков не поймёт никто.|Обиженный будет ждать вопроса до ночи.
Шаг один на всех.|Устаёте и оживаете одновременно.|Спешить и тормозить тут не с кем.
Авангард уже ужинает, хвост ещё в пути.|«Быстрее!» и «куда спешим?» звучат хором.|Растянулись на полкилометра.
Когда хочется шума, его хотят все.|Уставшие от людей и жадные до них тут одинаковы.|Поговорить и помолчать успеете поровну.
Одни только разошлись, другие уже засыпают.|Кому-то тесно, кому-то пусто.|Дверь то хлопает, то запирается.
Вещи лежат там, где все и думали.|О бардаке вы договорились молча.|Полка общая, и мир общий.
«Где моя ложка?» станет боевым кличем.|Один складывает, другой раскидывает. Вечный двигатель.|Из-за полотенца выйдет разговор на час.
Глаза горят у всех, выключите лишний свет.|Сдаваться никто не планировал.|До конца дойдут даже уставшие.
Азарт выдохнется на полпути.|Кто-то уже смотрит на диван.|«Может, ну его?» получит большинство голосов.
Слово за одним, и всем от этого легче.|Решения принимаются без собраний.|Руль один, руки на нём одни.
Голосование длится дольше самого дела.|Командиров больше, чем людей.|«Решай ты». «Нет, ты». И так час.
`).forEach((v,i)=>{const k=Object.keys(NEED)[i>>1];NEED[k][1+i%2].push(...v)});
// ——— тексты особых окон. По две строки на черту: левый полюс, правый полюс ———
const both24=t=>lines(t);
// правда о человеке: для «Два факта и враньё»
const FACT=both24(`
Ест обед дольше, чем его готовили|Отвечает «сейчас» и имеет в виду вечер|Никогда не бежит за автобусом
Доедает, пока остальные выбирают|Выходит из дома за минуту до выхода|Перематывает голосовые на двойную скорость
Говорит «нет» без объяснений|Скажет, если подарок не понравился|Не лайкает из вежливости
Спрашивает, поели ли вы|Извиняется перед тем, кто наступил на ногу|Отдаёт последний кусок и говорит, что не хочется
Может неделю не открывать чат и не заметить|Уезжает, никого не предупредив|Не хранит старые открытки
Помнит, в чём вы были в день знакомства|Пишет «доехали?» каждому|Хранит билеты с первой общей поездки
Не ставит будильник, если можно не ставить|Радуется отменённым делам|На вопрос о планах на жизнь отвечает «поужинать»
Ставит цель даже на отпуск|Злится, проиграв в настолку|Читает о чужом успехе и открывает блокнот
Покупает по обложке|Решает за секунду, объясняет никогда|Верит приметам, когда удобно
Читает отзывы на губку для посуды|Знает цену всему в этой комнате|Сначала считает, потом мечтает
Болтает с таксистом всю дорогу|Не умеет есть в одиночку|Звонит, хотя можно написать
Радуется, когда гости ушли|Ходит в кино без компании и счастлив этим|Выключает звук в чате навсегда
Ищет телефон с фонариком этого телефона|Хранит важное «где-то тут»|Открывает двадцать вкладок и теряется в них
Складывает пакеты треугольниками|Приходит раньше и гуляет вокруг дома|Подписывает провода
Не понимает мемов с первого раза|Отвечает на шутку всерьёз|Не любит розыгрыши
Шутит в кабинете у зубного|Придумывает прозвища бытовой технике|Смеётся над своей шуткой заранее
Слушает грустное в солнечный день|Не верит слову «отлично»|Любит дождь больше, чем отпуск на море
Напевает в душе и не только|Находит плюсы в пробке|Желает доброго утра голубям
Возвращается проверить дверь|Приезжает в аэропорт за четыре часа|Читает о симптомах ночью
Засыпает за минуту где угодно|Не помнит, когда в последний раз паниковало сердце|Спокойно теряет багаж
Не понимает, о чём думать в тишине|Рисует только стрелки и таблицы|Предпочитает инструкцию вдохновению
Придумывает жизнь прохожим|Разговаривает с персонажами книг|Забывает, где заканчивается сон
Не замечает, что на него дуются|Критику слушает как прогноз погоды|Не перечитывает свои сообщения
Слышит обиду в слове «ок»|Плачет на рекламе корма для собак|Помнит случайную фразу десять лет
`);
Object.assign(FACT[11],{1:"Ходит в кино без компании, и это счастье"});FACT[22][0]="Не замечает чужих обид";FACT[19][1]="Не помнит, как выглядит паника";
// через десять лет
const FUT=both24(`
Открывает кафе «Никуда не спешим». Заказ несут два часа, очередь на месяц вперёд.|Пишет книгу «Потом». Обещают дописать.|Выигрывает чемпионат мира по лежанию в гамаке. Финал длится неделю.
Доставляет почту быстрее интернета.|Ставит рекорд: восемь стран за выходные. Ни одной не помнит.|Изобретает кнопку «пропустить понедельник».
Ведёт шоу «Скажу как есть». Гости плачут, рейтинг растёт.|Становится критиком. Рестораны закрываются заранее.|Пишет самые честные открытки. «С днём рождения. Ты стареешь».
Кормит полрайона и знает всех по имени.|Мирит две страны за одним ужином. Помог пирог.|Открывает службу «Обниму за вас».
Живёт в доме на колёсах. Адрес неизвестен, открытки приходят.|Присылает раз в год фото. Каждый раз другой океан.|Исчезает и находится в титрах фильма.
Собирает вас всех на одной улице. Дома уже куплены.|Хранит архив вашего чата. Двенадцать томов.|Открывает музей вашей компании. Вход по паролю.
Отказывается от трёх высоких должностей ради рыбалки.|Живёт у озера и ничего не хочет. Учёные изучают.|Получает премию «Самый довольный человек года». За ней не приходит.
Попадает на обложку журнала. В кадр влезает только половина наград.|Покупает стадион. Чтобы бегать по утрам.|Становится президентом. Небольшой, но гордой страны.
Находит клад, свернув не туда.|Продаёт картину, на которую случайно сел кот. За миллион.|Угадывает номер в лотерею. Билет не куплен.
Предсказывает кризис и заранее покупает гречку.|Выигрывает суд у парковочного автомата.|Составляет план на сто лет. Вы там на странице сорок.
Ведёт утренний эфир для всей страны. Молчать так и не выходит.|Знает по имени каждого в аэропорту.|Устраивает праздник на стадион. Без повода.
Покупает маяк и отвечает на письма раз в год.|Снимает фильм без единого слова. Полный зал.|Живёт в лесу. Белки в курсе всех новостей.
Теряет собственный остров. Помнит только, что он с пальмой.|Случайно открывает новый вид жуков в своём рюкзаке.|Становится великим художником. Мастерская не найдена.
Наводит порядок в целом министерстве. За вторник.|Выпускает самый красивый в мире ежедневник.|Раскладывает по полочкам теорию всего. Буквально.
Ведёт программу «Серьёзный разговор». Министры готовятся неделю.|Получает награду за вклад в тишину.|Читает лекцию без единой шутки. Все смеются.
Собирает залы. На бис выходит с историей про вас.|Озвучивает мультфильм. Играет чайник.|Шутит на вручении премии. Премию дают ещё раз.
Пишет песню, под которую грустит весь мир.|Открывает кинотеатр для дождливых дней.|Становится поэтом. Стихи короткие и точные.
Лечит настроение по видеосвязи. Запись на год вперёд.|Запускает фабрику хороших новостей.|Получает орден за улыбку. С улыбкой.
Придумывает сигнализацию для всего на свете. Она спасает город.|Строит самый надёжный бункер. С библиотекой и вареньем.|Выпускает справочник «А вдруг». Бестселлер.
Работает укротителем. Львы засыпают.|Ведёт самолёт сквозь бурю и спрашивает, кто будет чай.|Учит монахов спокойствию. Они записывают.
Чинит то, что сломали три великих изобретателя.|Строит мост. Он просто стоит. Все счастливы.|Разоблачает семь чудес света. Одно оставляет.
Придумывает планету. Туда уже продают билеты.|Снимает фильм, который никто не понял, но все пересматривают.|Патентует сон. С продолжением.
Становится судьёй на самых громких дебатах. Ничего не принимает близко.|Читает плохие отзывы вслух. Под музыку.|Переживает интернет-скандал, не узнав о нём.
Понимает язык собак. Собаки рады, коты против.|Пишет роман, в котором каждый узнаёт себя.|Угадывает мысли в прямом эфире. Ведущий краснеет.
`);
// почему уходит с острова
const ISL=both24(`
Построит плот. К следующему году.|Не успеет к раздаче кокосов ни разу.
Обежит остров, врежется в спасателей.|Уплывёт раньше, чем плот достроят.
Поругается с пальмой. Пальма победит.|Скажет правду про уху. Повара обидятся.
Отдаст всем свою еду и свою шляпу.|Уступит место в лодке. Трижды.
Уйдёт жить на другую сторону острова. Там лучше.|Помашет проходящему кораблю и уедет. Одним рюкзаком меньше.
Поплывёт искать того, кто выбыл вчера.|Откажется голосовать против своих и выбудет вместо них.
Не встанет на испытание. Песок тёплый.|Обменяет победу на гамак.
Сорвёт спину, доказывая, что пальму можно унести.|Бросит вызов акуле. Акула согласится.
Съест синюю ягоду, потому что она «хорошо смотрела».|Поменяет палатку на ракушку. Очень красивую.
Посчитает шансы и уедет заранее.|Составит договор с крабом. Краб найдёт лазейку.
Заговорит до сна всю съёмочную группу. Уедет с ней.|Не вынесет тишины на второй день.
Спрячется так хорошо, что не найдут.|Попросит отдельный остров. Дадут.
Потеряет палатку. Вместе с собой внутри.|Забудет, где лагерь. Найдёт отель.
Не простит, что ракушки лежат не по размеру.|Напишет устав. Против проголосуют все.
Не засмеётся над шуткой ведущего. Ведущий обидится.|Спросит, есть ли в этом смысл. Смысла не найдут.
Разыграет крик «Акула!». Два раза смешно, на третий нет.|Нарядится попугаем. Попугаи заберут к себе.
Увидит закат и решит, что лучше уже не будет.|Напишет на песке что-то такое, что все расплачутся.
Поверит, что змея просто хочет дружить.|Поблагодарит всех и уйдёт счастливым шагом.
Услышит шорох и окажется в другой стране.|Израсходует все сигнальные ракеты в первую ночь.
Проспит собственное изгнание.|Не заметит, что остров уже пустой.
Попросит инструкцию к кокосу.|Починит рацию, вызовет такси и уедет.
Уйдёт за говорящей черепахой.|Построит замок из песка и откажется выходить.
Пропустит намёк, что пора уходить. И прямую просьбу тоже.|Скажет «да ладно вам» человеку без сандалий.
Обидится на волну. Волна вернётся ещё раз.|Не выдержит грустных глаз краба.
`);
ISL[17][1]="Поблагодарит всех и уйдёт, пританцовывая.";ISL[4][1]="Помашет проходящему кораблю и уедет не попрощавшись.";
// ингредиенты рецепта: в родительном падеже
const ING=both24(`
неспешности|«сейчас приду»
реактивного топлива|нетерпения
колючей правды|острого перца
домашнего тепла|сладкой заботы
ветра в голове|свободы
верности|крепкого клея
спокойного «и так хорошо»|ленивого счастья
амбиций|здорового азарта
везения|чистого наития
здравого смысла|холодного расчёта
болтовни|шумного веселья
уютной тишины|загадочности
хаоса|потерянных ключей
порядка|списков и стикеров
серьёзности|вдумчивости
смеха|глупых шуток
красивой грусти|вечерних сумерек
солнца|оптимизма
тревоги|«а вдруг»
невозмутимости|ледяного спокойствия
твёрдой почвы|трезвого взгляда
безумных идей|фантазии
толстой брони|непробиваемости
чуткости|тонких чувств
`);
const COOK=both24(`
Томить на медленном огне. Не торопить, всё равно не выйдет.
Жарить быстро. Кто отвернулся, тот не попробовал.
Не подслащивать. Честный вкус многих удивит.
Подавать тёплым. Остывать не умеет.
Ингредиенты держать порознь, иначе разбегутся.
Перемешать один раз. Обратно не разделить.
Ничего не делать. Так даже вкуснее.
Довести до кипения и поставить рекорд.
Мерить на глаз. Чей глаз, решит жребий.
Взвесить до грамма, потом ещё раз.
Открыть крышку. Запах соберёт весь подъезд.
Накрыть крышкой и не беспокоить.
Рецепт потерян. Готовить по памяти, чужой.
Соблюдать порядок. Блюдо проверит.
Есть молча. Блюдо того заслуживает.
Осторожно: смешинка попадает в рот с первой ложки.
Подавать при свечах и под дождь.
Поставить на солнце. Дальше само.
Проверить духовку. Ещё раз. И ещё.
Если горит, спокойно назвать это корочкой.
Просто, сытно и без пены из шпината.
Добавить то, чего в рецепте нет. И в мире тоже.
Можно ронять. Не испортится.
Обращаться нежно: блюдо всё чувствует.
`);
// фильм: жанр и названия по общей черте
const FILM=both24(`
Медленное кино~Пока чай остывал|Три часа и один шаг|Скоро начнём
Погоня~Поехали, потом объясню|Быстрее навигатора|Две минуты до поезда
Судебная драма~Скажу как есть|Без анестезии|Неудобная правда
Семейное кино~Ты поел?|Суп на всех|Дом, где не запирают дверь
Роуд-муви~Не теряйте нас|Свои дороги|Где-то там
Сага о дружбе~Никто не выходит из чата|Свои|Мы ещё вернёмся
Комедия положений~И так сойдёт|Гамак раздора|Диван: начало
Спортивная драма~Выше, ещё выше|Второе место не предлагать|Кубок уборщицы
Приключения~Не в тот поезд|Монетка решила|Карта вверх ногами
Фильм об ограблении~План «Г»|Двенадцать таблиц|Всё посчитано
Музыкальная комедия~Гости уже в лифте|Тише там!|Ещё один человечек
Немое кино~Нас нет дома|Тсс|Комната для одного
Фильм-катастрофа~Где мои ключи?|Последний дедлайн|Кто взял билеты
Производственный роман~Ровно в девять|Папка на букву «П»|Дело о кривой полке
Серьёзное кино~Поговорим|Без шуток|То, что важно
Комедия~Это не смешно!|Опять мы|Смех в лифте
Нуар~Дождь не кончится|Фонарь и двое|Понедельник навсегда
Добрая сказка~Всё получится|Лето в кармане|Солнечная сторона
Триллер~А вдруг?|Утюг|Кто дышит в трубку
Боевик~Спокойно, это взрыв|Чай в эпицентре|Ноль паники
Документальный фильм~Как всё работает|Гвоздь и доска|Без сказок
Фантастика~Дверь в шкафу|Планета вторника|Дракон просит чаю
Вестерн~Толстая кожа|Не обидно|Пыль и пельмени
Мелодрама~Ты моргнул грустно|Точка в конце сообщения|Почти сказали
`).map(l=>{const [g,t]=l[0].split("~");return{g,t:[t,...l.slice(1)]}});
FILM[23].t[0]="Почему ты молчишь";
// роль в фильме
const CAST=both24(`
мудрец, который доходит до финала к титрам|дедушка-черепаха|человек, которого все ждут
водитель, которому нельзя доверять руль|гонец с плохими новостями|тот, кто открывает дверь ногой
злодей с добрым сердцем|следователь, который не верит никому|повар, который кидается правдой
человек, у которого всегда есть суп|доктор всех скорбей|хозяйка трактира
загадочный странник|пассажир без билета|шпион на полставки
верный оруженосец|хранитель старой фотографии|пёс, который ждёт у ворот
философ в гамаке|турист, который всем доволен|случайный прохожий с тремя репликами
капитан, который не отступает|тренер с голосом грома|наследник престола
везучий новичок|цыганский барон наугад|герой, который нажимает не ту кнопку
мозг операции|бухгалтер мафии|гений с картой
ведущий свадьбы|болтливый сосед|человек, который знает человека
смотритель маяка|голос за кадром|тень в углу
профессор без ботинка|вор, который забыл мешок|причина всех бед
начальник станции|дворецкий, который знает всё|архивариус
судья|человек в сером пальто|единственный взрослый
шут, который умнее короля|напарник главного героя|говорящий попугай
поэт под дождём|пианист в пустом баре|человек с прошлым
солнечный зайчик в роли солнечного зайчика|лучший друг, который доживает до конца|фея-стажёр
свидетель, который слышал шорох|профессор по катастрофам|тот, кто говорит «не ходи туда»
сапёр, который зевает|пилот сквозь бурю|человек, который ест во время взрыва
мастер с чемоданом инструментов|свидетель, который видел всё как было|плотник
изобретатель портала|сказочник|ребёнок, которому никто не верит
телохранитель|каменная статуя, которая ожила|человек, которого не проймёшь
тот, кто плачет первым|медиум|единственный, кто всё понял
`);
CAST[8][1]="предсказатель наугад";CAST[3][2]="душа трактира";CAST[23][2]="тот, кто понимает всё без слов";
const CRIT=lines(`Смотреть с едой.|Плакали, потом смеялись, потом искали выход.|Сюжета нет, но оторваться невозможно.|Лучшая роль у сквозняка.|После фильма хочется всем позвонить.|Слишком похоже на правду.|Ждём вторую часть. С опаской.|Зал аплодировал. Возможно, из вежливости.|Снято на телефон. На чей, не признались.|Финал разделит вашу семью.|Реалистично: никто не пришёл вовремя.|Дети в восторге. Взрослые записывали.`)[0];
// суд: [чья черта, обвинение, улика, улика]
const CASE=lines(`
O-|в систематической потере чужих зарядок|В кармане найдены три провода. Ни один не свой.|Свидетель видел, как зарядка махала рукой из рюкзака.
T-|в особо медленных сборах|С момента слова «выхожу» прошло сорок минут.|На носках обнаружена пыль ожидания.
H+|в шутке во время важного разговора|Запись смеха прилагается. Длина четыре минуты.|Потерпевшая серьёзность в реанимации.
S-|в приглашении «всего пары человек»|Пара человек насчитала девятнадцать.|Один гость до сих пор живёт на балконе.
B-|в исчезновении из чата на две недели|Последнее сообщение: «сейчас отвечу».|Был замечен онлайн. Трижды.
W-|в чрезмерной честности о стрижке|Слова «ну, отрастут» произнесены вслух.|Шапка куплена в тот же день.
F+|в анализе сообщения «ок»|Анализ занял шесть часов и двух друзей.|Найдена таблица «что он имел в виду».
C-|в раздувании паники из-за шороха|Шорох оказался пакетом.|Полиция просит больше не звонить.
R-|в покупке надувного фламинго|Чек на имя «один раз живём».|Фламинго отказывается давать показания.
A+|в превращении прогулки в соревнование|Победитель объявлен. Остальные просто шли.|Найдена медаль. Самодельная.
I+|в рассказе сна на сорок минут|Сон содержал три серии и рекламу.|Один слушатель уснул и видел продолжение.
O+|в перестановке чужих тарелок|Тарелки стоят по росту.|Свидетели слышали довольный вздох.
R+|в подсчёте, кто сколько съел|Обнаружена таблица. С графиком.|Салат разделён с точностью до листа.
M+|в пении до восьми утра|Соседи знают слова.|Птицы подали встречный иск.
T+|в поедании пиццы до приезда остальных|Коробка тёплая. Внутри одна оливка.|На подбородке соус и ни капли стыда.
S+|в уходе с вечеринки без прощания|Куртка исчезла в 21:04.|В такси, по словам водителя, царило счастье.
A-|в бездействии при виде мытья посуды|Обвиняемая сторона держала полотенце. Для вида.|Фраза «я потом» записана двенадцать раз.
B+|в отправке сорока сообщений «ты где»|Прошло девять минут.|Последнее содержало только точки.
F-|в пропуске новой причёски|Причёска зелёная.|Прошло три встречи.
W+|в насильственном кормлении гостей|Гости не могут встать.|Контейнеры с собой выданы без согласия.
M-|в порче праздника фразой «все мы стареем»|Торт в этот момент ещё несли.|Свечи погасли сами.
C+|в сне во время пожарной тревоги|Одеяло даже не помялось.|Пожарные ходили на цыпочках.
`);
CASE[4][3]="Статус «в сети» зафиксирован. Трижды.";CASE[6][3]="Найдена таблица «что бы это значило».";
const LAW=lines(`
W+|Прошу учесть: это всё от большой любви.|Посмотрите в эти глаза. Дело закрыто.
H+|Мой клиент не виноват. Виновата гравитация.|Предлагаю считать это перформансом.
R+|Статья есть, а состава нет. Проверено дважды.|По статистике, так делают все. Включая суд.
F+|Там внутри раненая душа. Маленькая, но громкая.|Обвинение не слышит, как это сердце стучит.
I+|А если всё это приснилось потерпевшим?|Есть версия про двойника из зеркала.
M+|Зато какой получился день!|Все живы. Все поели. Чего ещё?
W-|Да, было. И я бы так сделал.|Виноваты все. Просто тут попались.
S-|Я опросил весь двор. Двор за нас.|У меня сорок свидетелей. Они уже в коридоре.
`).map(l=>[l[0],l.slice(1)]);
LAW[6][1][0]="Да, было. И было за что.";LAW[7][1][0]="Весь двор за нас. Двор уже в коридоре.";
const GUILT=lines(`Мыть посуду три дня. С песней.|Угостить всех мороженым и выслушать мнение каждого.|Неделю отвечать на сообщения за пять минут.|Публично сказать «твоя правда». Громко и с чувством.|Следующую встречу организует осуждённая сторона.|Отдать пульт до воскресенья.|Говорить комплименты до полуночи. Без сарказма.|Прислать своё самое нелепое фото.|Один день соглашаться на всё. В рамках закона.|Нести чужой рюкзак до самого дома.`)[0];
const FREE=lines(`Отпустить под честное слово и пирожок.|Оправдать. Потерпевшим купить мороженое.|Дело закрыто: суд захотел есть.|Оправдать за обаяние. Второй раз не сработает.|Признать невиновность и всем обняться.|Отложить до выяснения, кто вообще это начал.`)[0];
// турнир: дисциплина и чья она
const CUPS=lines(`
O-|Скоростная потеря ключей
H+|Кто дольше не засмеётся (и проиграет красиво)
T-|Марафон «ещё пять минут»
S-|Разговор с незнакомцем на время
C+|Сидеть спокойно, когда рядом паникуют
C-|Придумать самое страшное объяснение шороху
R+|Найти скидку на то, на что её нет
I+|Объяснить, почему опоздал дракон
W+|Обнимашки на выносливость
W-|Комплимент, похожий на оскорбление
A+|Армрестлинг с судьбой
F+|Угадать обиду по одной букве
M+|Радоваться понедельнику
M-|Самая грустная песня в караоке
B+|Кто дольше ждёт ответа и не напишет сам
O+|Сложить простыню на резинке
R-|Покупка ненужного за минуту
S+|Уйти с вечеринки незаметно
F-|Не заметить намёк размером с дом
A-|Ничего не делать профессионально
B-|Исчезнуть и вернуться с магнитиком
T+|Собрать чемодан, пока играет гимн
`);
CUPS[1][1]="Рассмешить камень";CUPS[14]=["B-","Не отвечать в чате дольше всех"];
// конституция
const RULES=lines(`
O-|{A} не хранит общие билеты. Никогда. Даже если просит.
T-|{A} узнаёт о времени встречи с запасом в сорок минут.
S-|Гостей зовёт кто угодно, но {A} не больше пяти за раз.
S+|Когда {A} уходит молча, это не обида. Это батарейка.
C-|{A} имеет право один раз вернуться и проверить утюг.
R-|Общие деньги не держит {A}. Фламинго у нас уже есть.
H+|{A} не шутит первые три минуты серьёзного разговора. Потом можно.
W-|Перед фразой «я просто честно» {A} считает до десяти.
F+|Сообщение «ок» запрещено. {A} его расшифровывает до утра.
B-|Если {A} пропадает, начинаем волноваться на пятый день.
B+|Доехали домой, напишите. {A} не ложится, пока не ответят все.
A+|{A} не ведёт счёт в играх для удовольствия.
A-|{A} не обязан хотеть. Но встать с дивана придётся.
I+|Идеи после полуночи {A} записывает, а не воплощает.
O+|Вещи, которые {A} уже разложил по местам, не трогать.
R+|Если {A} говорит «не надо», значит, уже посчитано.
W+|{A} раз в неделю делает что-то для себя, а не для всех.
M+|«Всё будет хорошо» {A} говорит только после того, как выслушает.
M-|{A} имеет право на плохой день без вопросов.
C+|Спокойствие {A} не считается равнодушием.
T+|{A} ждёт остальных у светофора. Даже на зелёный.
F-|Намёки не работают. Говорите словами, особенно если рядом {A}.
I-|Если {A} спрашивает «зачем?», ответ должен существовать.
H-|{A} не смеётся не потому, что обижен человек, а потому, что думает.
`);
RULES[12][1]="{A} может ничего не хотеть. Но встать с дивана придётся.";RULES[14][1]="Если {A} наводит порядок, вещи потом не трогать.";RULES[23][1]="Если {A} не смеётся, это не обида. Это обработка шутки.";
const RULE0=lines(`Последний кусок делится или разыгрывается. Третьего не дано.|Что было сказано в три часа ночи, остаётся в трёх часах ночи.|Кто предложил, тот не обязательно платит. Но пусть приготовится.|Обиды старше года сгорают без компенсации.|Фото, на котором кто-то моргнул, удаляется по первому требованию.|Никто не едет домой голодным.|Кто первый сказал «давайте встретимся», тот выбирает день. Настоящий, с числом.|Спор без еды длится не больше десяти минут.`)[0];
// долги: за что
const DEBT=lines(`
O-|за потерянный зонт, который был чужим|за две зарядки и одну ручку
T-|за сорок минут у подъезда|за остывшую пиццу ожидания
S-|за трёх гостей без предупреждения|за голосовое на девять минут
W-|за комментарий о новой куртке|за правду, о которой не просили
F+|за ночной разбор одного смайлика|за час утешений
C-|за звонок «ты жив?» в пять утра|за возвращение к утюгу с полдороги
R-|за «я потом переведу»|за половину фламинго
H+|за сорванный серьёзный разговор|за сок, который пошёл носом
B-|за две недели молчания|за открытку без обратного адреса
A+|за проигрыш в игре, где нет победителей|за подъём в субботу в шесть
I+|за сон, рассказанный целиком|за идею, которую пришлось тушить
O+|за перестановку в чужом шкафу|за напоминание о напоминании
W+|за суп, от которого нельзя отказаться|за третий свитер в подарок
M+|за пение в машине|за «зато» в плохой день
C+|за «да забей» не вовремя|за сон в самый важный момент
S+|за побег с вечеринки|за выключенный телефон
T+|за съеденное раньше всех|за перебитую историю
R+|за «было же сказано»|за чек, разделённый до копейки
A-|за нетронутую посуду|за «давай без меня»
F-|за незамеченную стрижку|за пропущенный намёк
M-|за тост про вечность|за плейлист в дорогу
B+|за сорок «ты где»|за хранение неловких фото
I-|за вопрос «а смысл?»|за убитого дракона
H-|за анекдот, который пришлось объяснять|за каменное лицо на твоём стендапе
`).map(l=>[l[0],l.slice(1)]);
// чат компании: [чья черта, фразы]
const CHATS=[
["Куда идём в субботу",`
S-T+|Народ! Суббота! Собираемся!|СУББОТА. Кто живой, пишите плюс
T-O-|а какой сегодня день|только проснулся мир. что решили
O+R+|Предлагаю 18:00, центр. Составить голосование?|Могу в 18:15 или в 19:40. Таблицу прикрепляю
A-M+|мне норм всё|куда все, туда и я
R-I+|а давайте на крышу|или на поезд и куда привезёт
C-|а дождь? там дождь обещают. и ветер. и вообще|а если не будет мест? а если будут, но плохие?
H+|я за. за что, не знаю, но за|возьмите меня, я мало ем (ложь)
S+B-|посмотрим|я, может, подойду. может, нет
W+F+|Главное, чтобы всем было хорошо. Кто-нибудь голодный?|Если кто-то не в духе, скажите, перенесём
W-|мы это обсуждаем третий час|18:00. Центр. Кто опоздал, сам виноват`],
["Кто съел мой йогурт",`
F+C-|Мой йогурт. Он был с моим именем.|Я не злюсь. Просто хочу понять ЗАЧЕМ
H+|он ушёл сам, искать себя|йогурт просил передать, что ты его душишь
O-|а он был чей-то?|ой. он был вкусный
R+|В 14:20 был. В 15:05 нет. Выводы простые|Дома были двое: ты и я. Это не я
W+|Я куплю новый, не ссорьтесь|Возьми мой. Там, правда, половина
W-|подпиши крупнее|сутки драмы из-за сорока рублей
I+|а если в холодильнике портал|возможно, это ты из будущего. с ложкой
M-|всё исчезает. йогурты первые|так и дружба начинается с вишнёвого, а кончается пустой баночкой
O+|Завожу полки по именам|С завтрашнего дня реестр
T+|купил. стоит на полке. закрыли тему|уже бегу в магазин`],
["Сюрприз на день рождения",`
B+W+|Тсс. Делаем сюрприз. Никому ни слова|Я завожу тайный чат. Это он
S-H+|ОЙ. кажется, уже знает|я только намекнул. громко
O+R+|Бюджет, торт, шарики. Делю по людям|Список дел. Напротив каждого имя
R-|уже взял фейерверк|я купил ослика. напрокат
C-|а если испугается? а если сердце?|а торт с орехами? у кого аллергия?? срочно
A-|я могу прийти. это считается?|я по поеданию торта
I+|тема: подводный цирк|все в костюмах овощей. доверьтесь мне
T-|а когда?|это ведь не завтра? это завтра?
F+|Главное, чтобы стало тепло на душе. Я напишу письмо|Я уже плачу, а мы ещё ничего не сделали
W-|в прошлый раз сюрприз узнал кот раньше всех|просто купите нормальный подарок`],
["Едем на дачу",`
T+A+|Выезд в шесть! Утра!|Кто не в машине в 6:00, тот догоняет
T-|в шесть я только переворачиваюсь на другой бок|оставьте мне дверь машины приоткрытой
O+|Беру: спички, аптечку, посуду, запасную посуду|Проверьте список. Пункт 14 всё ещё пустой
O-|я беру настроение. остальное забуду|кто видел мой рюкзак? он был со мной
C-|там клещи|и связь пропадает. и лес. и вообще
C+|нормально всё будет|клещи тоже люди
S-|я позвал ещё соседа. и его брата|а можно плюс четыре?
S+|я в палатке отдельно. сильно отдельно|сколько там километров до ближайшего человека?
H+|беру гитару. никто не просил|шашлык я не умею, зато умею рядом стоять
W+|Возьму тёплые носки на всех|Кто мёрзнет, у меня три пледа`],
["Кто идёт к врачу с кем",`
C-|У меня болит. Я уже всё прочёл. Мне осталось мало|Интернет говорит, что это либо шея, либо конец
F+B+|Я еду. Где ты?|Держись, я в такси
R+|Это ты спал на пульте|Сначала поешь. Потом диагноз
H+|завещай мне приставку|можно я возьму твою комнату
W-|в прошлый раз ты умирал от комара|пей воду и не гугли
C+|пройдёт|у меня так с марта. живу
M+|Зато отдохнёшь!|Болеют только к лучшему
O+|Записываю тебя на 11:30. Паспорт, полис, носки без дыр|Врач, адрес, автобус. Всё прислано выше
S-|мой друг врач! ну, почти. он ветеринар|спросим в большом чате?
I+|а вдруг это крылья режутся|может, ты превращаешься. следи за полнолунием`],
["Делим счёт",`
R+|По 743. Я посчитал чаевые и скидку|Кто пил сок, тому плюс 120
R-|давайте я за всех, потом разберёмся|деньги это просто бумажки
O-|я переведу. вечером. напомните|у меня телефон сел. и карта. и я
W+|Возьмите с меня чуть больше, мне не сложно|За того, кто сегодня грустил, плачу я
W-|кто заказал второй десерт, пусть встанет|я ел суп. суп. 180
A-|а можно натурой? я мою посуду. нет, не мою|сколько скажете
H+|предлагаю бежать. на счёт три|я расплачусь обаянием
T+|всё, оплачено, пошли|пока вы пишете, мы уже на улице
F+|Никто же не обиделся? Точно?|Чувствую, что кто-то обиделся на десерт
O+|Чек в закреплённых. Срок до пятницы|Переводы подписывайте, пожалуйста`]
].map(([n,t])=>({n,L:lines(t).map(l=>[l[0],l.slice(1)])}));
// в чате тоже без рода
const fixC=(i,j,k,t)=>{CHATS[i].L[j][1][k]=t};
[[0,1,1,"глаза открылись минуту назад. что решили"],[1,9,0,"новый йогурт стоит на полке. закрыли тему"],[2,1,1,"это был намёк. просто громкий"],[2,3,0,"фейерверк уже в багажнике"],[2,3,1,"ослик оплачен. напрокат"],[3,6,0,"сосед тоже едет. и его брат"],[4,0,0,"У меня болит. Интернет изучен. Мне осталось мало"],[4,2,0,"Это потому что сон на пульте"],[4,4,0,"прошлое прощание было из-за комара"],[4,8,0,"есть знакомый врач! ну, почти. ветеринар"],[5,0,0,"По 743. Чаевые и скидка учтены"],[5,4,1,"у меня был суп. суп. 180"]].forEach(a=>fixC(...a));
// ——— досье на двоих: сценка подходит, только если у {A} и {B} именно такие характеры ———
// чья черта | чья черта | сценка. Одинаковые ключи значат, что это про обоих.
const dos=t=>lines(t).map(([a,b,x])=>({a,b,x,two:a===b}));
const DOSF=dos(`
T+|T-|Встреча в семь. {A} пишет «на месте» в 18:50. {B} отвечает «выхожу» из душа.
T+|T+|Вы однажды решили встретиться и через двадцать минут уже сидели вместе. Никто не помнит зачем.
T-|T-|Вы договариваетесь увидеться примерно с весны. Оба за. Оба не против и осени.
T+|C-|{A} уже нажимает «купить билеты». {B} в этот момент спрашивает, что будет, если отменят рейс.
T+|O+|{A} начинает собирать шкаф. {B} держит инструкцию и молча ждёт, когда позовут.
T-|A+|{B} составляет план на год. {A} всё ещё думает, что взять к чаю.
W+|W-|{B} говорит правду. {A} сразу добавляет: «Это из лучших чувств». И так каждый раз.
W+|W+|Вы пять минут уступали друг другу последний кусок. Он остыл.
W-|W-|Ваши комплименты звучат как «ну, бывало хуже». Посторонние думают, что вы в ссоре.
W+|F+|{B} пишет «всё нормально». {A} уже едет. С едой.
W+|S+|{A} зовёт {B} «просто посидеть со всеми». {B} придумывает причину, хотя хватило бы слова «нет».
W-|F+|{A} бросает фразу и через минуту о ней забывает. {B} помнит дату и погоду в тот день.
B+|B-|{A} пишет: «Ты где?» {B} отвечает через четыре дня: «О, привет, сообщение потерялось».
B+|B+|У вас есть фраза, которую понимаете только вы двое. Вы даже сейчас подумали одну и ту же.
B-|B-|Вы не общались два месяца и начали разговор с середины. Без «привет».
B+|M-|{A} хранит ваши старые фото. {B} листает их ночью и ставит грустную музыку.
B+|S+|{A} хочет видеться чаще. {B} тоже хочет. В теории.
A+|A-|{A} рассказывает о целях. {B} слушает с дивана и честно восхищается.
A+|A+|Вы играли «просто так, без счёта». Счёт помните оба.
A-|A-|Вы собирались куда-то пойти. Остались дома. Лучший вечер за месяц.
A+|W-|{A} хвастается. {B} находит ошибку в третьем слове.
A+|C-|{A} говорит «справимся». {B} спрашивает «а если нет?». Работает удивительно хорошо.
R+|R-|{B} покупает что-то смешное и ненужное. {A} знает, сколько это в обедах.
R+|R+|Вы выбирали чайник неделю. С таблицей. Чайник отличный.
R-|R-|Вы пошли за хлебом. Вернулись с гирляндой и без хлеба.
R+|F+|{B} рассказывает, что болит. {A} даёт три решения. Нужно было просто «ого, обидно».
R+|I+|{B} придумывает безумную идею. {A} считает, и вдруг получается, что можно.
S-|S+|{A} знакомится со всеми в комнате. {B} знакомится с хозяйским котом.
S-|S-|Вы зашли на полчаса и ушли последними. Хозяева уже стелили постель.
S+|S+|Вы сидели рядом молча, каждый в телефоне. И оба считаете, что отлично пообщались.
S-|F+|{A} рассказывает всем неловкую историю о вас двоих. {B} улыбается и запоминает.
O+|O-|{B} полчаса ищет то, что лежит на видном месте. {A} находит, даже не вставая.
O+|O+|У вас есть список. И список того, чего не хватает в списке.
O-|O-|Вы оба думали, что ключи у другого.
O+|H+|{A} объясняет план поездки. {B} на втором пункте изображает экскурсовода.
O-|R+|{B} спрашивает, куда делись деньги. {A} задаёт себе тот же вопрос.
H+|H-|{A} шутит. {B} отвечает по существу. Второе смешнее первого.
H+|H+|Вас однажды попросили выйти, потому что вы не могли перестать смеяться. Или попросят.
H-|H-|В два часа ночи вы обсуждали, есть ли смысл. Утром обоим было рано вставать.
H+|C-|{B} паникует. {A} комментирует панику голосом футбольного диктора. Помогает.
H+|F+|{A} шутит на грани. {B} смеётся, а через два дня спрашивает: «А ты серьёзно тогда?»
M+|M-|{A} говорит «зато». {B} закатывает глаза. На слове «зато» у вас уже условный рефлекс.
M+|M+|Дождь, автобус ушёл, телефон сел. Вы вспоминаете этот день как лучший.
M-|M-|У вас общий плейлист, под который можно только смотреть в окно.
M+|C-|{B} пишет сообщение на три экрана о том, что всё плохо. {A} отвечает котиком. Становится легче.
C+|C-|{B} звонит с чем-то ужасным. {A} жуёт и говорит: «Так, спокойно».
C-|C-|Вы оба проверили, закрыта ли дверь. Потом вернулись вдвоём.
C+|C+|Вокруг все бегали и кричали. Вы доедали.
C+|T+|{B} срывается с места и летит. {A} приходит следом пешком и успевает к тому же времени.
I+|I-|{A} пересказывает сон. {B} ждёт, когда появится смысл.
I+|I+|У вас есть бизнес-идея, страна и язык. Всё выдуманное, всё проработано.
I-|I-|Вы вместе повесили полку. Она висит. Вы ею гордитесь.
I+|O+|{A} говорит «а давай». {B} достаёт календарь. Так у вас и случаются хорошие дни.
F+|F-|{A} три дня намекает. {B} на четвёртый спрашивает: «А ты чего молчишь?»
F+|F+|Вы оба поняли, что что-то не так. И оба ответили «да нет, ничего».
F-|F-|Вы сказали друг другу такое, за что другие не разговаривают год. И пошли есть.
`);
// то же для пары
const DOSL=dos(`
T+|T-|{A} уже в обуви. {B} уже почти выбирает, что надеть. Такси уехало.
T+|T+|У вас всё было быстро. Друзья ещё спрашивали «вы что, вместе?», а вы уже выбирали шторы.
T-|T-|Вы оба полгода ждали, пока другой сделает шаг. Все вокруг видели. Кроме вас.
W+|W-|{A} говорит «люблю». {B} говорит «шапку надень». Это одно и то же.
W+|W+|Вы желаете друг другу спокойной ночи минут по сорок.
W-|W-|Ваша нежность звучит как лёгкая перепалка. Соседи не понимают. Вы понимаете.
B+|B-|{A} засыпает в обнимку. {B} через десять минут аккуратно забирает свою руку.
B+|B+|Вы ходите в магазин вдвоём. За одной пачкой масла.
B-|B-|У каждого свои планы, своя полка и своё одеяло. И вам хорошо.
B+|S+|{A} спрашивает «о чём думаешь?». {B} правда ни о чём не думает. Никто не верит.
B+|F-|{A} ждёт, что {B} заметит. {B} замечает. Через неделю. Случайно.
A+|A-|{A} строит будущее. {B} строит гнездо из пледов. Встречаетесь к ужину.
A+|A+|Вы соревнуетесь даже в том, кто больше устал.
A-|A-|Ваше идеальное свидание проходит в пижамах.
R+|R-|{B} дарит цветы без повода. {A} радуется и сразу думает, во что поставить и сколько это было.
R+|R+|У вас есть общая таблица. Она романтичнее, чем кажется.
R-|R-|Вы решили жить вместе где-то между супом и вторым.
S-|S+|{A} соглашается на вечеринку за двоих. {B} договаривается про «только на час».
S+|S+|Вы отменили гостей и посмотрели друг на друга с особенной нежностью.
S-|S-|Про ваши отношения всё знают друзья. Включая то, чего не знаете вы.
O+|O-|{A} знает, где лежат все носки. {B} не знает, что у носков есть место.
O+|O+|У вас спор только об одном: какой стороной вешать бумагу. Он не закончится.
O-|O-|Вы оба забыли про годовщину и оба обрадовались, что другой тоже.
H+|H-|{A} шутит в самый романтичный момент. {B} держится три секунды.
H+|H+|Вы не можете поссориться нормально: кто-то всегда начинает смеяться.
H-|H-|Вы говорите о чувствах словами из толковых книг. И это правда работает.
H+|F+|{A} отшучивается. {B} слышит, что за шуткой. Этого {A} и боится, и хочет.
M+|M-|{B} говорит, что всё пропало. {A} варит какао. Ничего не пропало.
M+|M+|Ваши общие фото можно продавать как лекарство.
M-|M-|Вам грустно вдвоём гораздо приятнее, чем весело порознь.
C+|C-|{B} репетирует разговор, которого не будет. {A} спит. Утром всё уже прошло.
C-|C-|Не ответил один, испугались оба.
C+|C+|Ваши ссоры выглядят так: «Ты не прав». «Возможно». Ужин.
I+|I-|{A} придумывает имена вашим будущим собакам. {B} узнаёт, сколько стоит корм.
I+|I+|У вас уже есть дом у моря, сад и лошадь. Осталось проснуться.
I-|I-|Вместо стихов вы дарите друг другу хорошие сковородки. И это любовь.
F+|F-|{A} обижается. {B} узнаёт об этом последним, зато искренне удивляется.
F+|F+|Вам хватает одного взгляда. Иногда из-за этого взгляда вы потом говорите до двух ночи.
F-|F-|Вы не гадаете, вы спрашиваете. Половина чужих драм вам просто неизвестна.
W+|C-|{B} волнуется, {A} обнимает. Со стороны кажется, что так и задумано.
T+|F+|{A} уже помирился внутри и пошёл дальше. {B} ещё в начале разговора.
R+|F+|{A} приводит аргументы. {B} хочет, чтобы просто обняли. Аргументы хорошие, но мимо.
A+|B+|{A} задерживается на работе. {B} греет ужин второй раз и делает вид, что первый.
O+|I+|{B} придумывает, как провести выходные. {A} следит, чтобы они состоялись.
`);
DOSL.find(d=>d.x.includes("помирился")).x="{A} уже десять минут не злится и зовёт пить чай. {B} ещё в начале разговора.";
DOSL.find(d=>d.x.includes("узнаёт об этом последним")).x="{A} обижается. {B} узнаёт об этом позже всех, зато искренне удивляется.";
DOSL.find(d=>d.x.startsWith("Не ответил")).x="Одно сообщение без ответа, и волнуетесь уже оба.";
DOSL.find(d=>d.x.includes("Ты не прав")).x="Ваши ссоры выглядят так: «Это из-за тебя». «Возможно». Ужин.";
DOSL.find(d=>d.x.includes("отменили гостей")).x="Гости отменились. Вы посмотрели друг на друга с особенной нежностью.";

// ——— окно для двоих, которые вместе ———
// как человек показывает любовь: ключ, название, как это выглядит, чего ждёт
const LANG=[
 ["W+F+","словами",["{A} скажет «скучаю» посреди рабочего дня.","{A} пишет длинные сообщения и перечитывает ответ."],"Любит слышать, а не догадываться. Говорите вслух."],
 ["B+S+","временем вдвоём",["{A} отменит всех ради вечера на двоих.","{A} хочет просто быть рядом. Даже если каждый занят своим."],"Нужен вечер без телефонов. Хотя бы один в неделю."],
 ["R-I+","сюрпризами",["{A} приносит что-то странное и говорит: «Увидел и вспомнил о тебе».","{A} помнит, что ты однажды хвалил на витрине."],"Радуйтесь подарку сразу. Даже если это камень."],
 ["O+W+","делами",["{A} чинит, заряжает, привозит. Это и есть «люблю».","{A} заправит машину и не скажет ни слова."],"Замечайте сделанное. Простое «спасибо, вижу» стоит дороже цветов."],
 ["B+W+","объятиями",["{A} подходит и обнимает без причины.","{A} держит за руку даже в очереди."],"Не отстраняйтесь на бегу. Десять секунд решают вечер."],
 ["H+M+","смехом",["{A} пойдёт на любую глупость, чтобы кто-то улыбнулся.","{A} шлёт сорок смешных видео. Это сорок признаний."],"Смейтесь в ответ. А когда нужно всерьёз, так и скажите."],
 ["C+R+","надёжностью",["{A} не говорит красиво. {A} просто всегда приходит.","{A} решает проблему раньше, чем о ней узнают."],"Не ждите фейерверков. Смотрите, кто рядом, когда плохо."],
 ["B-T+","свободой",["{A} не держит и не проверяет. Это доверие, а не холод.","{A} зовёт в приключение, а не на разговор."],"Не путайте тишину с равнодушием. Спросите прямо."]
];
LANG[2][2]=["{A} приносит что-то странное и говорит: «Это же вылитые мы».","{A} помнит, на что ты смотришь в витрине дольше трёх секунд."];
// как человек ссорится
const FIGHT=[
 ["T+C-","вспыхивает",["{A} начинает на полной громкости. Через десять минут всё прошло, но не у всех.","{A} хлопает дверью и возвращается за курткой."]],
 ["S+F+","молчит",["{A} уходит в тишину. Она громче любого крика.","{A} говорит «ничего» таким голосом, что это явно всё."]],
 ["R+W-","приводит факты",["{A} помнит, кто что сказал, и готов зачитать.","{A} выигрывает спор и проигрывает вечер."]],
 ["H+","шутит",["{A} шутит, чтобы не было больно. Иногда выходит наоборот.","{A} смеётся посреди ссоры. Дальше либо мир, либо война."]],
 ["W+B+","мирится",["{A} не выдерживает первые пятнадцать минут и идёт обниматься.","{A} извиняется даже за то, чего не было."]],
 ["C+","пережидает",["{A} ждёт, пока пройдёт. Пройдёт, но потом припомнят.","{A} отвечает так спокойно, что хочется кричать."]],
 ["B-","уходит проветриться",["{A} берёт куртку. Это не конец, это пауза.","{A} исчезает на два часа и приходит с пирожками."]]
];
FIGHT[2][2][0]="{A} помнит, кто что сказал, и может зачитать.";
const PEACE=lines(`Не решайте ничего голодными.|Сначала «тебе больно?», потом «кто виноват».|Пишите не «ты всегда», а «мне сейчас».|Один говорит две минуты, другой молчит. Потом наоборот.|Поссорились вечером, договорили утром. Половина не доживёт до завтрака.|Придумайте слово, после которого оба замолкают. Глупое работает лучше.|Извиняться можно едой. Проверено поколениями.|Обнимитесь на двадцать секунд, даже если злитесь. Злиться станет неудобно.`)[0];
// главы вашей истории: название, [[ключ {A}, текст]…] и общий вариант
const TALE=[
 ["Как всё началось",[["T+","{A} пишет первым сообщением что-то вроде «поехали?». {B} едет."],["H+","{A} шутит. {B} смеётся не там, где задумано. С этого и пошло."],["W+","{A} замечает, что {B} мёрзнет. Дальше была куртка и три часа разговора."],["S+","{A} молчит весь вечер, а потом говорит одну фразу. {B} её помнит."],["R+","{A} долго взвешивает. {B} успевает подумать, что это отказ."],["I+","{A} рассказывает что-то невозможное. {B} почему-то верит."]]],
 ["Первое свидание",[["O-","{A} путает место встречи. Вы находите друг друга через сорок минут и три кафе."],["O+","{A} бронирует столик, проверяет погоду и берёт запасной зонт."],["A+","{A} ведёт в лучшее место города. {B} хочет шаурму. Побеждает шаурма."],["C-","{A} репетирует перед зеркалом. {B} тоже. Оба говорят не то."],["B-","{A} предлагает просто идти. Вы доходите до другого конца города."],["M+","Идёт дождь. {A} говорит «зато романтично». И это правда."]]],
 ["Первая ссора",[["F+","{B} пишет «ок» с точкой. {A} замечает точку."],["T-","{A} собирается так долго, что фильм начался без вас."],["W-","{A} честно отвечает, идёт ли это пальто. Не идёт."],["S-","{A} приводит друзей на вечер, который {B} считает вечером на двоих."],["R-","{A} покупает кресло-мешок. Большое. Очень."],["R+","{A} говорит «логично же». Не надо было говорить «логично»."]]],
 ["Жизнь под одной крышей",[["O+","{A} раскладывает кружки по цвету. {B} живёт дальше, стараясь не дышать на полку."],["O-","{A} оставляет носок посреди комнаты. {B} уже дал носку имя."],["S+","{A} просит час тишины. {B} шёпотом спрашивает, прошёл ли час."],["H+","{A} озвучивает мысли кота. Кота у вас ещё нет."],["B+","{A} пишет из соседней комнаты: «Скучаю»."],["A-","{A} предлагает ничего не делать. {B} впервые в жизни соглашается."]]],
 ["Через десять лет",[["M+","{A} всё ещё радуется, когда хлопает входная дверь."],["B+","У вас коробка с билетами из кино. {A} её никому не даёт."],["A+","{A} покоряет очередную вершину. {B} держит термос. Без термоса не вышло бы."],["B-","Вы по-прежнему уезжаете порознь и возвращаетесь друг к другу."],["C+","За десять лет сломалось всё, кроме вас. {A} говорит, что так и планировалось."],["I+","{A} пишет о вас сказку. Дети просят убрать вас из неё: слишком похоже."]]]
];
TALE[0][1][0][1]="{A} сразу пишет «поехали?». {B} едет.";TALE[3][1][1][1]="{A} оставляет носок посреди комнаты. У носка уже есть имя, и придумать его пришлось {B}.";TALE[3][1][1][1]="{A} оставляет носок посреди комнаты. {B} здоровается с ним по утрам.";
// идеи свиданий: общая черта пары
const DATES=lines(`
S+|Кино дома, одеяло на двоих, телефоны в другой комнате.
S-|Пойти на чужую вечеринку и придумать себе новые имена.
T+|Сесть в первый автобус и выйти на последней остановке.
T-|Завтрак, который плавно станет ужином.
R-|Монетка решает всё: куда, что есть и когда домой.
R+|Каждый получает тысячу и час. Кто купит другому подарок лучше?
I+|Построить крепость из подушек. Взрослым туда нельзя.
I-|Вместе починить то, что сломано с прошлого года. Потом пицца.
A+|Научиться чему-то вдвоём за вечер. Проигравший моет посуду.
A-|Лежать на траве и выбирать, какое облако смешнее.
H+|Повторить первое свидание, но в самых нелепых нарядах.
H-|Прогулка без телефонов и один честный вопрос на каждой скамейке.
M+|Встретить рассвет. Да, встать. Да, оно того стоит.
M-|Ночной город, один плащ на двоих и грустный саксофон в наушниках.
O+|Приготовить блюдо с рецептом на две страницы. По граммам.
O-|Приготовить что-нибудь из того, что осталось. Название придумать потом.
W+|Приготовить ужин друг другу. Готовите одновременно, на одной кухне.
F+|Написать друг другу по письму и открыть через год.
C-|Вечер, на котором запрещено слово «а вдруг».
B+|Разобрать старые фото и рассказать, что было за кадром.
B-|Провести день порознь и вечером рассказать друг другу лучшее.
C+|Пойти на самые страшные горки. Кто первым крикнет, тот угощает.
`);
DATES[8][1]="Научиться чему-то вдвоём за вечер. Кто отстал, моет посуду.";DATES[21][1]="Пойти на самые страшные горки. Кто крикнет, тот угощает.";
// вопросы друг другу, каждый день три новых
const ASKL=lines(`Что я делаю, от чего тебе сразу спокойнее?|Какой наш день хочется прожить ещё раз?|О чём ты думаешь, что я не замечаю, а я замечаю?|Чего ты хочешь, но не просишь?|Какая моя привычка смешная, а какая уже нет?|Если бы завтра не надо было никуда, как прошёл бы день?|Когда тебе в последний раз было со мной очень легко?|Что в твоём детстве было таким, что хочется повторить у нас?|За что ты до сих пор немного обижаешься?|Что во мне оказалось не таким, как казалось сначала?|Как понять, что тебе плохо, если ты молчишь?|Какой подарок от меня самый любимый?|Чего ты боишься из того, о чём мы не говорили?|Где мы через пять лет?|Что тебе хочется делать вместе чаще?|А что лучше делать порознь?|Какую песню ты бы поставил нам в титры?|Что мы делаем лучше всех знакомых пар?|Когда ты мной гордишься?|Что я говорю, когда злюсь, и что тебе хочется услышать вместо этого?|Какой глупый спор у нас самый любимый?|Если бы мы открыли кафе, что было бы в меню?|О чём ты мечтаешь с десяти лет?|Что бы ты сказал нам в день знакомства?`)[0];
ASKL[16]="Какая песня играла бы у нас в титрах?";ASKL[23]="Какой совет дать нам в день знакомства?";
// ——— детектив: преступление и улики по чертам ———
const CRIME=lines(`Кто-то съел торт до начала праздника|Кто-то переименовал чат в «Клуб картошки»|Кто-то увёл надувного фламинго|Кто-то поставил на звонок крик чайки всем сразу|Кто-то заказал сорок пицц на чужой адрес|Кто-то научил попугая говорить «сам такой»|Кто-то покрасил забор в розовый|Кто-то спрятал пульт в холодильнике`)[0];
const CLUE=both24(`
Преступление длилось четыре часа. Никто никуда не спешил.|Рядом нашли недопитый чай. Второй. Третий.
Всё произошло за сорок секунд. Следы ещё дымятся.|Дверь открыта ногой, свет забыт включённым.
Осталась записка: «Так вам и надо».|На слова «зачем?» кто-то фыркнул за стеной.
Осталась записка: «Простите. В духовке пирог».|Перед побегом кто-то укрыл пострадавших пледом.
После преступления в чате тишина на пять дней.|Рюкзак исчез вместе с преступником. Телефон недоступен.
На месте найден браслет дружбы. Потёртый.|Через час кто-то написал пострадавшим: «Вы как?»
На полпути преступник прилёг. Отпечаток на диване тёплый.|Половина плана выполнена. На вторую стало лень.
На стене отметка: «Личный рекорд».|Преступление сфотографировано с лучшего ракурса.
Орудие выбрано наугад. Сработало.|На полу монетка. План решал орёл.
Найдена схема с тремя запасными выходами.|Чек на оборудование приложен. Со скидкой.
Соседи знают всё: преступник рассказал им сам.|По дороге преступник познакомился с охранником.
Свидетелей нет. Преступник ждал, пока все уйдут.|Камера сняла только капюшон и тишину.
На месте остались ключи, носок и паспорт. Чужой.|Преступник вернулся трижды: что-то забыл.
После кражи кто-то протёр полку.|Всё разложено по цвету. Даже улики.
Ни одной шутки на месте преступления. Подозрительно.|Преступник оставил пояснение на двух страницах.
На зеркале нарисованы усы.|Сигнализация теперь смеётся.
В проигрывателе грустная песня. На повторе.|На окне выведено пальцем: «Всё тлен».
На месте нашли конфетти.|Кто-то насвистывал. Весело. Очень весело.
Замок проверен восемь раз. Уже после побега.|Рядом валяется список «Что может пойти не так». Шесть страниц.
Сработала сирена. Преступник доел бутерброд.|Пульс на умных часах преступника: пятьдесят восемь.
Выбран самый простой способ. И самый надёжный.|Дверь снята с петель и аккуратно приставлена к стене.
Следы ведут в шкаф и там кончаются.|Свидетели говорят о человеке в плаще из занавески.
Преступнику кричали «стыдно!». Не подействовало.|На автоответчике сорок жалоб. Ни одна не прослушана.
На салфетке следы слёз. Преступника.|Преступник извинился перед фикусом.
`);
CLUE[15][1]="Сигнализация теперь хрюкает.";CRIME[5]="Кто-то научил попугая ругаться на гостей";
// ——— суперкоманда: сила и слабость ———
const POWER=lines(`
останавливает время. Своё точно|погибает от слова «быстрее»
перемещается раньше, чем подумает куда|не умеет стоять в очереди
говорит правду, от которой гаснут лампочки|обычное «спасибо» вызывает короткое замыкание
лечит супом на расстоянии|не может пройти мимо голодного голубя
становится невидимкой, когда зовут на семейный ужин|исчезает и тогда, когда нужно остаться
находит своих в любой точке мира|теряет силу, если не ответили на сообщение
не поддаётся ничьим приказам. Даже своим|подушка обнуляет все способности
поднимает любую гору. И выкладывает фото|второе место отнимает силы на неделю
всегда случайно нажимает верную кнопку|на слово «почему» ответа нет
видит будущее на семь ходов вперёд|зависает в отделе с йогуртами
подчиняет толпу одной историей|в тишине начинает мигать
растворяется в воздухе через час после начала вечеринки|звонок с незнакомого номера смертелен
создаёт хаос, в котором теряется любой враг|теряется там же
раскладывает врагов по алфавиту|криво висящая картина лишает воли
одним взглядом прекращает любой балаган|не распознаёт розыгрыши
обезвреживает злодеев смехом|смеётся в самый неподходящий момент
чувствует приближение понедельника за двое суток|солнечные выходные сбивают настройки
включает свет в людях|верит злодеям на слово
слышит опасность за три улицы|слышит её и там, где её нет
спит во время взрыва|просыпает и спасение мира
чинит вселенную изолентой|не видит драконов, даже когда они рядом
открывает двери в другие миры|забывает закрыть
отражает любые обиды|вместе с намёками
читает мысли по одной запятой|и потом думает о них до утра
`);
const SQN=lines(`Лига «Сейчас приду»|Отряд «Кто это съел»|Мстители за остывший чай|Бюро внезапных идей|Команда «Зато весело»|Спасатели в тапочках|Союз немного странных|Дежурная смена чудес`)[0];
const FOE=lines(`Доктор Понедельник|Капитан Обязательно Позвони|Граф Мелкий Шрифт|Королева Очередей|Барон Шумный Сосед|Тётя Когда Свадьба|Лорд Низкий Заряд|Профессор Мы Вам Перезвоним`)[0];
// ——— школа: предмет, чья черта, похвала, замечание ———
const CLASSES=lines(`
Физкультура|T+|бежит, даже когда не просили|сдаёт бег шагом. Мечтательным
Математика|R+|считает быстрее учителя|получает верный ответ, но не знает откуда
Литература|I+|дописывает финал, если старый скучный|просит издание с картинками. И покороче
Пение|M+|поёт громко, радостно и иногда в ноты|поёт только грустное. Класс плачет
Труды|O+|табуретка ровная, стружка подметена|табуретка вышла. Из окна
Поведение|C+|спит во время пожарной тревоги|вызывает пожарных из-за чайника
Дружба народов|S-|знает всех, включая завхоза|дружит с аквариумом
Доброта|W+|отдаёт булочку соседу по парте|отдаёт булочку в обмен на честный отзыв
Психология|F+|утешает учителя после контрольной|не замечает, что учитель плакал
Юмор|H+|выходит к доске, как на сцену|просит объяснить, что смешного
`).map(([n,k,g,b])=>({n,k,g,b}));
// ——— «Спроси о вас»: бот понимает вопрос и отвечает по характеру, а не наугад ———
// тема | начала слов (= слово целиком) | какие черты смотрим | d: дело, которое кому-то достаётся, поэтому по очереди; w: слабая подсказка
const LEX=`
посуда|посуд мыть моет помоет кружк тарелк раковин|O-T-|d
уборка|убер убор убира пылесос мусор вынос чист грязн мыл|O-T-|d
деньги|платит= платить= плати= заплат оплат счет чек скин|R-W+|d
траты|потрат трат спуст зарплат транжир разор скидк куп покуп накуп|R-T+
экономия|эконом жадн скуп копит накоп сэконом|R+W-
богатство|богат миллион заработ разбогат бизнес фирм стартап|A+R+
долг|долг= долги должен вернет= занял одолж|O+B+
готовка|готовит= готовить= готовк приготов сварит пожар испеч пирог борщ суп блин кухн|W+O+|d
еда|съест доест сожрет кусок кусоч обжор голод перекус котлет|A-O-
торт и вещи для всех|принес несет привез вещ торт|O+W+|d
магазин|магазин= магазине= продукт сбега сходит сгоня|T+W+|d
звонок|звон позвон трубк|S-C+|d
руль|руль= руля= рулем= рулит водит= водител поведет везет машину= довез подвез|C+O+|d
опоздание|опозд опазд проспит просп задерж|O-T-
пунктуальность|вовремя пунктуал заран|O+T+
сон|спит спат заснет уснет усн дрых храп ляжет|C+T-
подъём|разбуд будит будильник встанет подъем проснет|O+T+|d
потери|потеря теря посеет ключи|O-R-
забывчивость|забуд забыл забыв рассеян|O-F-
план|план организ соберет собира маршрут билет заброни брони|O+R+|d
ремонт|ремонт почин чинит полк собрать мебел молот гвозд|O+I-|d
собака|собак выгул песик щен|W+T+|d
музыка|музык песн плейлист включит колонк|S-I+
караоке|караоке поет споет петь пел|S-M+
танцы|танц спляш танцп дискотек|S-T+
пьянка|пить пьет выпива напива накат похмел|S-R-
вечеринка|вечерин тусов тусит тус клуб отрыв напьет пьян выпьет бухн|S-T+
тост|тост речь выступ сцен публик микрофон|S-C+
анекдот|анекдот шут смеш рассмеш юмор прикол угар ржет|H+S-
смех не вовремя|засме смеят смеет хохоч хихик|H+C-
слёзы|плач заплач расплач слез рыда ревет реве|F+C-
грусть|груст депресс тоск хандр нытик ноет ныть уны|M-F+
смена жизни|уволит уволен бали дауншифт|R-B-
срыв|кран стопкран|R-T+
радость|счастл радост позитив улыб весел оптимист|M+H+
злость|злит зол злой злая зла разозл бесит взбес сорвет= орет наор взорв|W-C-
драка|драк подерет дерет удар побьет ударит|W-T+
ссора|ссор ругат поруг руга скандал конфликт спор споре= поспор переспор|A+W-
мир|помир мирит успоко разним|W+C+
извинения|извин прощен прости простит|W+F+|d
обида|обид обиж дуется|F+B+
правда|правд честн прямо= прямоли|W-F-
враньё|врет врать соврет вра обман лжет ложь притвор|R+F-
секрет|секрет тайн разболт проболт сплет слух|S-F+
хранение секрета|сохранит доверит довер надежн положит|B+C+
помощь|помо выруч спас= спасет спасат поддерж|W+B+
забота|забот обнима обним добр ласков нежн|W+F+
грубость|груб хам язв токсич сарказм подкол|W-H+
лидер|главн лидер вожак командир команд босс начальн директор президент|A+T+
победа|побед выигр захват чемпион первое турнир соревн настолк|A+R+
карьера|карьер работ трудог проект успех успеш добьет|A+O+
лень|лен лентя лежит дива бездел прокраст отклад|A-T-
велосипед и самокат|велосип самокат скейт|T+R-
спорт|спорт бег= бегать пробеж трениров качал зал= турник марафон|A+T+
учёба|экзам учит= учится учеб диплом сдаст= списат контрольн отличник|O+R+
ум|умн гени мозг логик шахмат загад головолом умнее|R+I+
глупость|глуп туп дурак дура дурац тупи|R-T+
хитрость|хитр ограб преступ маф украд афер мошен|R+C+
тюрьма|тюрьм посад полиц арест закон|R-T+
интриги|манипул интриг месть= мстит отомст предаст преда подстав|R+W-
уговоры|уговорит убедит договорит очару|S-R+
наивность|повер наивн уговорят уговарив обмануть мошенникам|W+R-
нелепость|тапк носк грабл наступит вляп|O-R-
защита|защит заступ хулиган|W+C+
награда|нобел преми медал оскар|A+R+
истории|расскаж рассказ истори байк|S-I+
острая еда|острый острое перец|R-T+
блог|блог подкаст стрим|S-A+
вес|растолст потолст поправ|A-O-
языки|выуч китайск английск язык|O+R+
проигрыш|проигр слив|R-O-
вызов|вызов вызыв такси скорую|O+C+
крик|накрич крич заорет|W-C-
одиночество|один= одна= балкон монаст|S+B-
риск|риск рискн казин ставк спор= слаб= экстрем|R-T+
смелость|смел храбр прыг прыжок парашют скал|C+T+
страх|боит бояс испуг струс трус ужас страшн пауч визж|C-
паника|паник нерв волну пережив тревож стресс истер|C-F+
спокойствие|спокойн невозмут дзен хладнокр терпел терп|C+T-
выживание|выжив остров зомби апокалип лес= катастроф потоп|O+R+C+
смерть в фильме ужасов|умрет погиб помрет|R-C-
побег|сбеж убеж сбега побег свалит слин исчез пропад|B-S+
уход раньше всех|уйдет уходит ушел домой|S+T-
переезд|переед уед эмигр друг.. страну кочев|B-A+
приключение|приключ путешеств поход автостоп поездк путеш|T+I+
любовь|влюб любов любит роман страст|F+R-
бывшие|бывш экс=|R-B+
свидание|свидан флирт соблазн пикап познаком подкат|S-T+
свадьба|жен= женит замуж свадьб брак поженит предложение|B+W+
сердце|сердц|B-F-
жалоба|жалоб жалуется пожалу|W-A+
хвастовство|хваста похваст понты понтов|S-A+
розыгрыш|розыгр разыгр прикол|H+R+
клад|клад= сокровищ|I+T+
путаница|перепут напута пута|O-R-
поучения|научит поучает учит= нотац совет=|A+O+
новости|новост|M-F+
порча|испорт портит|O-T+
измена|измен изменщ налево разведет разведут развод|B-W-
верность|верн= верный верная верен предан однолюб|B+C+
ревность|ревн контролир следит проверяет|B+C-
дети|дет ребен нян родител мам= пап= отец отцом матер|W+C+
дружба|друг= друж подруг подруж приятел|B+W+
щедрость|щедр подар дарит отдаст|W+R-
жадность|жмот скряг жаб прижим зажмет зажим|R+W-
скромность|скромн стесн застен|S+H-
наглость|нагл борз дерз бесцерем|W-A+
сила воли|курит бросит= бросил диет худе похуде|A+O+
татуировка|тату набьет набить|R-T+
чемоданы|понесет чемодан сумк тяж тащ|W+A+|d
хлеб и пиво|хлеб пивом пойдет= сгон|T+W+|d
потеряться|заблуд потеряется застря навигатор|O-R-
пожар|сожж сожг сгори подожж взорвет|O-T+
холод|замерз мерз холодн отморо|C-S+
дорога|доедет доберет|O+R+
долгая жизнь|переживет долгожит|C+O+
капитуляция|сдастся сдается сдадут отступ|A-W+
животные|котов кошек котик питом хомяк попуга|W+S+
праздник|нарядит елк украс гирлянд поздрав|M+W+
остаться до конца|остан досид|S-T-
хранение|хран сберег|B+C+
отказ|откаж отказ|A-C-
вражда|враг врагов|W-R+
скука|скуч уныл занудн зануд душн|H-O+
болтовня|болт говор разговор трещ голосов кружоч спойлер|S-M+
молчание|молч промолч тих интроверт одиноч|S+C+
сообщения|ответит отвеч сообщен переписк чат= чате= игнор|B+S-
письмо|напишет|B+S-|w
идея|иде придум фантаз креатив изобрет|I+
творчество|рису картин стих книг музе худож творч|I+F+
странность|странн чудак безумн псих сумасш крыш|I+R-
мечты|мечт вообраз снит инопланет косм|I+S+
мистика|гороскоп гада таро примет призрак привид мист ведьм магия|I+R-
красота|красив стильн мод= модн одет одев наряд селфи инстаг|S-A+
слава|звезд знамен блогер популяр известн телевиз слав|S-A+
порядок|порядок поряд аккурат чистюл педант перфекц идеальн|O+A+
хаос|хаос бардак беспоряд ката сломает слома разобь разбил урон|O-T+
решительность|реша решит выбира выберет выбор|A+R+
нерешительность|сомнев колеб мнется долго дольше|T-C-
скорость|быстр первым первой первый скор|T+|w
медлительность|медлен последн позже|T-|w
упрямство|упрям уперт настоит настойч|A+W-
уступчивость|уступ соглас прогн подчин|W+A-
странные покупки|алиэкспр ненужн бесполез|R-I+
врач|болезн болеет заболе больн врач лечит симптом|C-F+
мудрость|мудр совет подскаж взросл разумн|C+R+
детство|инфантил капризн капризнича дурач|H+O-
понимание|пойм поним чувств замет почувств|F+
равнодушие|пофиг плева равнодуш безразл наплев|F-C+
соседство|ужив сосед квартир съед|O+W+
игры|игра= игры= геймер приставк комп|S+A+
интернет|мем= мемы= мемов= телефоне= тикток сериал залип скролл|A-S+
чай и кофе|чай кофе|W+T-|w
море|море пляж океан юг= загор|M+A-|w
горы|гор= горы горах поход палатк|A+T+|w
дом|дома домосед плед|S+T-|w
бар|бар= баре= паб пиво= пива= вино= вина= вином=|S-M+|w
кино|кино фильм театр|S+I+|w
музей|выстав галере экскурс|I+R+|w
концерт|концерт фестив|S-T+|w
баня|баня бане сауна шашлык дача даче|M+T-|w
лес|лес лесу природ озер рыбалк|S+C+|w
город|город центр|S-T+|w
пицца|пицц бургер шаурм фастфуд|M+T+|w
суши|суши ролл роллы сашими|I+O+|w
ресторан|ресторан кафе|S-W+|w
настольные игры|настол монопол карт|H+R+|w
кошка|кош кот= коты|S+W+|w
зима|зим снег лыж|S+C+|w
лето|лет= лето летом|M+S-|w
утро|утр рассвет|O+T+|w
ночь|ноч|I+S+|w
учитель|учител препод|W+O+|w
самолёт|самолет лет перелет|T+C+|w
поезд|поезд|T-S-|w
победитель спора|прав= права=|A+R+|w
`.trim().split("\n").map(l=>{const [n,s,k,f]=l.split("|");return{n,s:s.split(" ").filter(x=>!/\./.test(x)),k,d:f==="d",w:f==="w"}});

// чем называется каждый полюс черты: «Меряю скорость», «не хватило скорости»
const POLE={"T+":["скорость","скорости"],"T-":["неторопливость","неторопливости"],"W+":["доброту","доброты"],"W-":["прямоту","прямоты"],"B+":["привязанность","привязанности"],"B-":["независимость","независимости"],"A+":["напор","напора"],"A-":["умение лежать","умения лежать"],"R+":["расчёт","расчёта"],"R-":["безрассудство","безрассудства"],"S+":["любовь к тишине","любви к тишине"],"S-":["общительность","общительности"],"O+":["порядок","порядка"],"O-":["хаос","хаоса"],"H+":["чувство юмора","чувства юмора"],"H-":["серьёзность","серьёзности"],"M+":["солнечность","солнечности"],"M-":["мрачность","мрачности"],"C+":["спокойствие","спокойствия"],"C-":["тревожность","тревожности"],"I+":["фантазию","фантазии"],"I-":["трезвость взгляда","трезвости взгляда"],"F+":["чуткость","чуткости"],"F-":["толстую кожу","толстой кожи"]};
const EVID=lines2(`
T-|никуда не спешит и вам не советует|скажет «сейчас», и это надолго|сначала чай, потом всё остальное
T+|срывается с места раньше, чем вопрос закончен|уже в куртке|не умеет ждать, даже пока грузится страница
W-|жалеть никого не будет|скажет как есть, а салфетки ищите сами|тёплые слова выдаёт по праздникам
W+|не может пройти мимо, если кому-то нужно|отдаст последнее и спросит, не мало ли|накормит, укроет и спасёт, даже если не просили
B-|легко живёт без отчётов, где и с кем|исчезает без предупреждения|ни к чему не привязывается, даже к планам
B+|держится за своих двумя руками|помнит всё, что вас связывает|своих не бросает и не отпускает
A-|никому ничего не доказывает, особенно лёжа|уступит, лишь бы не вставать|в гонках не участвует принципиально
A+|не остановится, пока не выйдет по-своему|второе место не считает местом|жмёт до конца, даже когда все разошлись
R-|сначала делает, потом узнаёт зачем|решает сердцем, а считает потом|на вопрос «а подумать?» отвечает «зачем?»
R+|всё уже посчитано, включая вас|видит на три хода вперёд|проверит дважды и найдёт подвох
S-|заговорит даже со столбом, и столб ответит|без людей начинает вянуть|через пять минут знает всех вокруг
S+|люди хороши, но лучше по одному и недолго|батарейка на общение маленькая|тишину любит больше, чем новости
O-|вещи живут своей жизнью|ключи, носки и планы в вечном поиске|порядок видит только в кино
O+|всё лежит на месте, даже мысли|список уже готов, и там есть пункт про вас|помнит, что, где и во сколько
H-|шутки проверяет на достоверность|серьёзное лицо держит до последнего|спросит, что именно было смешно
H+|шутит раньше, чем думает|из любой беды сделает номер|смешно будет даже там, где нельзя
M-|заранее знает, что всё плохо|в хорошую погоду ждёт дождя|радуется осторожно и ненадолго
M+|хорошее настроение без видимых причин|найдёт плюс даже в потопе|светится, и это не лампа
C-|уже представляет пять худших вариантов|вздрагивает от уведомлений|спокойствие ушло и не вернулось
C+|пульс не меняется даже на пожаре|спокойствие можно разливать по бутылкам|сначала доест, потом будет паниковать
I-|верит только в то, что можно потрогать|драконов нет, вопрос закрыт|работает, и хорошо, фантазии ни к чему
I+|в голове три вселенные и кот|придумает то, чего не просили|видит драконов там, где другие видят шкаф
F-|намёков не замечает, обид тоже|чужие вздохи пролетают мимо|чтобы дошло, нужен плакат
F+|слышит даже то, о чём вы молчите|чувствует всё, иногда с запасом|по одной точке понимает настроение
`);
function lines2(t){return Object.fromEntries(t.trim().split("\n").map(l=>{const [k,...x]=l.split("|");return[k,x]}))}
// если бот не понял слово, он честно переспросит
const QMEAN=[["Смелость","C+T+"],["Доброта","W+F+"],["Порядок","O+"],["Хитрость","R+W-"],["Юмор","H+"],["Общительность","S-"],["Упрямство","A+"],["Лень","A-T-"],["Невезение","O-C-"],["Безумие","I+R-"]];

const qnorm=s=>String(s).toLowerCase().replace(/ё/g,"е").replace(/[^а-яa-z0-9 -]/g," ").replace(/\s+/g," ").trim(),flip=k=>k.replace(/[+-]/g,c=>c==="+"?"-":"+"),polesIn=k=>k.match(/../g)||[];
const LEXI=LEX.flatMap(e=>e.s.map(s=>s.endsWith("=")?{e,s:s.slice(0,-1),x:1}:{e,s})).map(o=>({...o,s:qnorm(o.s)}));
// все вопросы, которые мы написали сами: по ним бот узнаёт похожие
const KB=(()=>{let M=null;return()=>{if(M)return M;const L=[...DAILY.map(([k,q])=>({k,q})),...WHO.flat().map(([k,q])=>({k,q})),...TOPICS.map(t=>({k:t[3],q:t[1],t}))].map(o=>({...o,n:qnorm(o.q),w:stems(o.q)})),df={};L.forEach(o=>o.w.forEach(w=>df[w]=(df[w]||0)+1));return M={L,df}}})();
const STOP=new Set("кто кому кого кем чей из нас вас вам нам нами вами меня мне мной тебя тебе тобой ты я мы вы он она они что это как так и а но или на в во с со к ко от до для по за при без над под об о у бы же ли не ни уже еще все всех всем всего всегда самый самая первым скажет будет может даже потом если когда где пока чтобы".split(" "));
function stems(q){return[...new Set(qnorm(q).split(" ").filter(w=>w.length>2&&!STOP.has(w)).map(w=>w.slice(0,5)))]}
function alike(q,skip){
  const {L,df}=KB(),W=stems(q),v=w=>Math.log(1+L.length/((df[w]||0)+.5));if(!W.length)return null;let best=null,bs=0;const all=W.reduce((s,w)=>s+v(w),0);
  for(const o of L){if(o.n===skip)continue;const hit=o.w.filter(w=>W.includes(w));if(!hit.length)continue;const h=hit.reduce((s,w)=>s+v(w),0),s=h/Math.sqrt(all*o.w.reduce((s,w)=>s+v(w),0));if(s>bs){bs=s;best=o}}
  return bs>.62&&(best.w.length<2||best.w.filter(w=>W.includes(w)).length>1)?best:null;
}
// какие черты нужны для этих слов: {k:"O+W+", n:["еда"], d:дело?, src}
function senseOf(q,self){
  const n=qnorm(q).replace(/-/g," "),T=n.split(" ");
  const ex=!self&&KB().L.find(o=>o.n===qnorm(q));
  let H=[];T.forEach((w,i)=>{let b=null;for(const o of LEXI)if(o.x?w===o.s:w.startsWith(o.s))if(!b||o.s.length>b.o.s.length)b={o,i};if(b)H.push(b)});
  const strongH=H.filter(h=>!h.o.e.w),all=/(меньше|хуже|реже) всех|последн\S+ кто|никогда|ни разу|вряд ли/.test(n);if(strongH.length)H=strongH;
  const seen=new Set();H=H.filter(h=>!seen.has(h.o.e)&&seen.add(h.o.e)).slice(0,2);
  // «первым облысеет»: слово «первым» само по себе ничего не объясняет
  if(!strongH.length&&H.length&&/^(скорость|медл)/.test(H[0].o.e.n)&&stems(q).length>(STOP.has(T[H[0].i])?0:1)&&!ex&&!alike(q,self&&qnorm(q)))return null;
  const near=ex||(!H.length||H[0].o.e.w)&&alike(q,self&&qnorm(q));
  if(near)return{k:near.k,n:H.length?H.map(h=>h.o.e.n):[],d:!!(near.t&&!near.t[2])||H.some(h=>h.o.e.d)&&!!near.t,src:ex?"наш":"похож",as:ex?null:near.q,t:near.t&&ex?near.t:null,word:H[0]&&T[H[0].i]};
  if(!H.length)return null;
  const out=[],ax=new Set();for(const h of H.map(h=>h)){const neg=all||T.slice(Math.max(0,h.i-3),h.i).some((w,j,a)=>w==="не"||w==="без"||w==="нельзя"),k=neg?flip(h.o.e.k):h.o.e.k;for(const p of polesIn(k).slice(0,h===H[0]?3:1))if(!ax.has(p[0])&&out.length<3){ax.add(p[0]);out.push(p)}}
  return{k:out.join(""),n:H.map(h=>h.o.e.n),d:H[0].o.e.d&&!all,src:"слово",word:T[H[0].i]};
}
// ——— комната «Спроси о вас»: свой вопрос, разбор по характерам, ответы друзей ———
// жизнь компании: последнее известное показываем сразу, свежее подгружаем
const Play={
  // l вопросы, a ответы, m истории, h «помню», k наборы «насколько ты меня знаешь», v прошедшие вечера, e последний вечер
  PARTS:{l:100,a:100,m:100,h:100,k:10,v:30,e:1},
  get:id=>({l:{},a:{},...mem.get("aew_ask_"+id,{})}),
  async load(id,parts="lamhkve"){const x={};await Promise.all([...parts].map(async p=>x[p]=await Cloud.safe(()=>Cloud.part(id,p,Play.PARTS[p]))));const y={...Play.get(id),...x};mem.set("aew_ask_"+id,y);return y},
  log:(x,ms)=>Object.entries(x.l||{}).filter(([,r])=>r&&typeof r.q==="string"&&/^[wyop]$/.test(r.k)&&ms.some(m=>"s"+m.slot===r.b)&&(r.k!=="w"||byUid(ms,r.w))).map(([id,r])=>({...r,id})).sort((a,b)=>b.t-a.t),
  // кто как ответил: {from, v}
  votes:(x,k,ms)=>Object.entries(x.a&&x.a[k]||{}).map(([s,v])=>({from:ms.find(m=>"s"+m.slot===s),v})).filter(r=>r.from),
  asker:(r,ms)=>ms.find(m=>"s"+m.slot===r.b),
  // вопросы друзей, на которые человек ещё не ответил
  waiting(x,ms,mine){if(!mine)return[];const s="s"+mine.slot;return Play.log(x,ms).filter(r=>r.b!==s&&Date.now()-r.t<14*864e5&&!(x.a&&x.a[r.id]||{})[s])}
};
const NOM={"доброту":"доброта","прямоту":"прямота","фантазию":"фантазия","толстую кожу":"толстая кожа","трезвость взгляда":"трезвость"},poleN=p=>NOM[POLE[p][0]]||POLE[p][0];
const markOf=(m,p)=>lim(Math.round(50+m.z[AX.indexOf(p[0])]*(p[1]==="+"?26:-26)),2,98);
const WHOS=/^(кто|кого|кому|кем|ком|чей|чья|чье|чьи|чью)$/,OTHER=/^(что|чего|чему|чем|куда|где|откуда|когда|почему|зачем|как|какой|какая|какое|какие|какую|сколько)$/,MY=/^(я|мне|меня|мной|мой|моя|мое|мои|мою|моего|моей|моих)$/;
const named=(T,m)=>{const n=qnorm(m.name||"").split(" ")[0];if(n.length<2)return false;const c=n.replace(/[аяйьоеиыю]$/,"");return T.some(w=>w===n||c.length>1&&w.startsWith(c)&&w.length<=c.length+3&&/^(а|у|е|ы|и|я|ю|ой|ей|ом|ем|й|ь|о)?$/.test(w.slice(c.length)))};
const modeIn=n=>/влюб|люб|поцел|встреча|жен|замуж|свадь|роман|пара|парой|нрав|ребен|свидан/.test(n)?"love":/работ|бизнес|проект|фирм|стартап|дело/.test(n)?"work":/жить|ужив|сосед|квартир|съед|съех/.test(n)?"flat":"friend";
// что спросили: w кто, p про двоих, o одно из двух, y да или нет, ? не умеем
function readQ(raw,ms,me,x){
  const q=textOk(raw,80).replace(/[?!.\s]+$/,""),n=qnorm(q),T=n.split(/[ -]/),N0=ms.filter(m=>named(T,m)),my=me&&T.some(w=>MY.test(w)),s=x?{k:x,n:[],src:"сам"}:senseOf(q);
  if(q.length<3)return{t:"-",q};
  if(T.some(w=>WHOS.test(w))){
    let pool=N0.length>1&&T.some(w=>w==="из"||w==="или")?N0:ms.filter(m=>!N0.includes(m)&&!(my&&!N0.length&&m===me));if(pool.length<2)pool=ms.length>1&&pool.length?pool:ms;
    const to=N0.length===1?N0[0]:my?me:null;
    if(!x&&to&&(/нрав|подход|подой|влюб|любит|дружит|пара/.test(n)||T.includes("кем")))return{t:"w",q,pool:pool.filter(m=>m!==to),to,m:modeIn(n),s:s||{k:"",n:[]}};
    return s?{t:"w",q,pool,s}:{t:"w",q,pool,ask:1};
  }
  if(T.includes("или")){
    if(N0.length>1)return s?{t:"w",q,pool:N0,s}:{t:"w",q,pool:N0,ask:1};
    const P=q.split(/\s+или\s+|,/i).map(v=>v.trim()).filter(Boolean).slice(0,4),L=P.map((t,i)=>{const w=t.split(" ");return{t:cap1(i?w.slice(0,3).join(" "):w.slice(-Math.min(w.length,w.length>3?1:3)).join(" ")),s:senseOf(t)}});
    return L.filter(o=>o.s).length>1?{t:"o",q,L:L.filter(o=>o.s)}:{t:"?",q,why:"or"};
  }
  if(N0.length===2)return{t:"p",q,a:N0[0],b:N0[1],m:modeIn(n)};
  if(N0.length===1&&my&&N0[0]!==me)return{t:"p",q,a:me,b:N0[0],m:modeIn(n)};
  if(OTHER.test(T[0])||T[0].length<4&&OTHER.test(T[1]||""))return{t:"?",q,why:T.find(w=>OTHER.test(w))};
  const one=N0[0]||(T.includes("я")||T.includes("мне")?me:null);
  return s?{t:"y",q,one,s}:{t:"y",q,one,ask:1};
}
// сам расчёт: всё, что показываем, складывается из этих чисел
function solve(r,ms,L,t=Date.now()){
  if(r.t==="p"){const v=modePct(r.m,r.a,r.b);return{v,w:v>=50?1:2}}
  if(r.t==="o"){
    const R=ms.map(m=>{const v=r.L.map(o=>Math.round(mean(polesIn(o.s.k).map(p=>markOf(m,p)))));return{m,v,i:v.indexOf(Math.max(...v))}}),n=r.L.map((o,i)=>R.filter(q=>q.i===i).length),s=r.L.map((o,i)=>mean(R.map(q=>q.v[i])));
    return{R,n,w:1+[...n.keys()].sort((a,b)=>n[b]-n[a]||s[b]-s[a])[0]};
  }
  const P=polesIn(r.s.k),th=themeOf(r.s);
  // дела идут по очереди: кому уже досталось, у того шансы меньше
  const past=r.t==="w"&&r.s.d&&th?L.filter(e=>e.k==="w"&&e.t<t-288e5&&t-e.t<21*864e5&&themeOf(senseOf(e.q))===th).slice(0,2):[];
  const R=(r.t==="w"?r.pool:r.one?[r.one]:ms).map(m=>{const M=r.to?[{v:modePct(r.m,r.to,m)}]:P.map(p=>({p,v:markOf(m,p)})),raw=mean(M.map(o=>o.v)),pen=past.reduce((s,e,i)=>s+(e.w===m.uid?i?15:30:0),0);return{m,M,pen,raw,v:Math.max(1,Math.round(raw)-pen),x:raw-pen}}).sort((a,b)=>b.x-a.x||a.m.uid-b.m.uid);
  if(r.t==="w")return{R,w:R[0].m.uid,past:past.length};
  const v=Math.round(mean(R.map(q=>q.v)));return{R,v,w:v>=50?1:2};
}
const themeOf=s=>s?s.n[0]||s.as||s.t&&s.t[1]||"":"";
const evid=(m,p,k)=>EVID[p][mixOf(k+m.uid+p)%3];
const YES=[[72,"Да. Даже не сомневайтесь"],[56,"Скорее да"],[45,"Пятьдесят на пятьдесят"],[29,"Скорее нет"],[0,"Нет. Но смешно, что вы спросили"]],yesOf=v=>YES.find(y=>v>=y[0])[1];

// ——— ответ словами ———
function verdictOf(r,S,ms){
  const K=r.q,ctx={img:null,head:null,why:[],num:""};
  if(r.t==="w"){
    const [A,B]=S.R,Z=S.R[S.R.length-1],top=[...A.M].filter(o=>o.p).sort((a,b)=>b.v-a.v),T=r.s.t;
    ctx.img=A.m;ctx.num=A.v+"%";ctx.head=T?tell(T[4],A.m):[who(A.m)];
    if(r.to){ctx.why.push(`${who(A.m)} и ${who(r.to)}: ${A.v}% ${{love:"как пара",work:"как коллеги",flat:"как соседи",friend:"как друзья"}[r.m]}. Больше ни с кем столько нет.`);if(B)ctx.why.push(`Дальше ${who(B.m)}, ${B.v}%.${Z!==B?` Хуже всего ${who(Z.m)}, ${Z.v}%.`:""}`);return ctx}
    if(T)ctx.why.push(T[A.raw>=50?5:6][mixOf(K+A.m.uid)%T[A.raw>=50?5:6].length]);
    if(top[0].v>=50)ctx.why.push(cap1(evid(A.m,top[0].p,K))+"."+(top[1]&&top[1].v>=58&&!T?" "+cap1(evid(A.m,top[1].p,K))+".":""));else ctx.why.push("По характеру это никто из вас. Но остальные подходят ещё меньше.");
    if(A.pen)ctx.why.push("Уже досталось в прошлый раз, но остальные подходят ещё меньше.");
    if(B){const lack=[...B.M].map((o,i)=>[A.M[i].v-o.v,o.p]).sort((a,b)=>b[0]-a[0])[0];ctx.why.push(B.pen?`Могло достаться другому, но ${who(B.m)} отдыхает: в прошлый раз уже было.`:A.v-B.v<4?`${who(B.m)} дышит в спину: ${B.v}%.`:`Следом ${who(B.m)}, ${B.v}%: не хватило ${POLE[lack[1]][1]}.`)}
    if(Z!==B&&Z!==A&&!Z.pen){const lo=[...Z.M].sort((a,b)=>a.v-b.v)[0];if(lo.v<45)ctx.why.push(`Точно не ${who(Z.m)}: ${evid(Z.m,flip(lo.p),K)}.`)}
    return ctx;
  }
  if(r.t==="p"){ctx.pair=[r.a,r.b];ctx.num=S.v+"%";ctx.head=[yesOf(S.v)];ctx.why.push(`${who(r.a)} и ${who(r.b)}: ${S.v}% ${{love:"как пара",work:"как коллеги",flat:"как соседи",friend:"как друзья"}[r.m]}.`);return ctx}
  if(r.t==="o"){const n=S.n[S.w-1];ctx.head=[r.L[S.w-1].t];ctx.num=`${n} из ${ms.length}`;ctx.why.push(n===ms.length?"Все за одно. Запишите дату, такое бывает редко.":n*2>ms.length?"Большинство по характеру за это. Остальные поворчат и поедут.":"Голоса почти поровну. Спор будет красивым.");return ctx}
  ctx.num=S.v+"%";ctx.head=[yesOf(S.v)];const A=S.R[0],Z=S.R[S.R.length-1];
  if(r.one){ctx.img=r.one;const m=[...A.M].sort((a,b)=>Math.abs(b.v-50)-Math.abs(a.v-50))[0];ctx.why.push(`${who(r.one)}: ${evid(r.one,m.v>=50?m.p:flip(m.p),K)}.`);return ctx}
  const best=o=>[...o.M].sort((a,b)=>b.v-a.v)[0],worst=o=>[...o.M].sort((a,b)=>a.v-b.v)[0];
  if(A.v>=50)ctx.why.push(`Больше всех за: ${who(A.m)}, потому что ${evid(A.m,best(A).p,K)}.`);if(Z!==A&&Z.v<50)ctx.why.push(`Против: ${who(Z.m)}, потому что ${evid(Z.m,flip(worst(Z).p),K)}.`);if(!ctx.why.length)ctx.why.push("Никто не горит желанием, но и против никто не выступит.");
  return ctx;
}
const howBox=(r,S)=>{
  if(r.t==="p")return whyBox(r.m,r.a,r.b);
  const row=(m,t,v)=>el("div",{},pic(ent(m)),el("p",{},el("b",{},who(m)),el("small",{},t)),el("b",{},v)),mk=o=>o.M.map(q=>q.p?`${poleN(q.p)} ${q.v}`:`связь ${q.v}`).join(", ");
  return el("details",{className:"whyp how"},el("summary",{},"Как бот это посчитал"),el("div",{},
    el("p",{className:"note"},r.t==="o"?"У каждого варианта свои черты. Каждый человек выбирает то, что ближе его характеру.":r.to?"Бот взял ваши проценты для двоих и сравнил.":(themeOf(r.s)&&r.s.src!=="похож"?`Тема вопроса: ${r.s.n.join(", ")||"наш вопрос"}. `:r.s.as?`Это похоже на «${r.s.as}?». `:"")+`Черты: ${polesIn(r.s.k).map(poleN).join(", ")}. Итог это среднее по ним.`),
    el("div",{className:"hows"},r.t==="o"?S.R.map(q=>row(q.m,r.L.map((o,i)=>`${low(o.t)} ${q.v[i]}`).join(", "),r.L[q.i].t)):S.R.map(q=>row(q.m,mk(q)+(q.pen?`. Уже было: −${q.pen}`:""),q.v+"%")))));
};

// ——— сама комната ———
let askNext=null,racing=0;
const IDEA2=["Море или горы","Остаться дома или в бар","Пицца или суши","Кино или концерт","Дача или ресторан","Лес или город","Поезд или самолёт"],IDEA1=["{A} сохранит секрет","{A} придёт вовремя","{A} выживет на необитаемом острове","{A} сдастся в споре","{A} станет знаменитостью","{A} бросит всё и уедет"],IDEAP=["{A} и {B} уживутся в одной квартире","{A} и {B} откроют бизнес","{A} и {B} были бы парой"];
function ideas(ms){
  const R=L=>L[Math.random()*L.length|0],two=[...ms].sort(()=>Math.random()-.5),f=(t,a,b)=>t.replace("{A}",a.name||"").replace("{B}",b&&b.name||""),nm=two.filter(m=>m.name);
  return[R(TOPICS)[1],R(DAILY)[1],nm.length>1?f(R(IDEAP),nm[0],nm[1]):R(TOPICS)[1],R(DAILY)[1],R(IDEA2),nm.length?f(R(IDEA1),nm[nm.length-1]):R(DAILY)[1],R(DAILY)[1]].filter((x,i,a)=>a.indexOf(x)===i);
}
function roomPick(x){
  const {id,ms,mine}=x;let P=Play.get(id),busy=false,cur=null;const host=el("div",{"aria-live":"polite"}),hist=el("div",{}),out=el("p",{className:"ok mid"});
  const inp=el("input",{type:"text",maxLength:80,id:"ownq",placeholder:"Кто первым сбежит со свадьбы?",autocomplete:"off",enterKeyHint:"go"}),go=btn("btn main bigbtn","Узнать",()=>ask(inp.value)),chips=el("div",{className:"topics"}),more=btn("link","Другие идеи",()=>fill());
  inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"){inp.blur();ask(inp.value)}});
  const fill=()=>chips.replaceChildren(...ideas(ms).map(t=>el("button",{type:"button",onclick:()=>{if(racing)return;inp.value=t+"?";ask(t)}},t+"?")));
  const up=()=>{const t=host.getBoundingClientRect().top;if(t<60||t>innerHeight*.55)scrollTo({top:scrollY+t-84,behavior:RM?"auto":"smooth"})};
  const card=(...k)=>host.replaceChildren(el("div",{className:"qbox"},...k.filter(Boolean)));

  async function ask(raw,x0,redo){
    if(racing)return;const r=readQ(raw,ms,mine,x0);out.textContent="";
    if(r.t==="-"){out.textContent="Сначала напиши вопрос.";inp.focus();return}
    const L=Play.log(P,ms),was=L.find(e=>qnorm(e.q)===qnorm(r.q)&&(!(r.s&&r.s.d)||Date.now()-e.t<288e5));
    if(was&&!redo){toast("Это уже спрашивали. Характеры с тех пор не изменились.");return open(was)}
    if(r.t==="?"){card(el("p",{className:"qday"},r.q+"?"),el("p",{className:"big"},r.why==="or"?"Не понимаю, чем эти варианты отличаются. Попробуй проще: «море или горы», «дома или в бар».":`На «${r.why}» не отвечу: я знаю вас, а не всё на свете. Спроси «кто», «да или нет» или дай выбор через «или».`));return up()}
    if(r.ask||redo===1){
      card(el("p",{className:"qday"},r.q+"?"),el("p",{className:"big"},redo?"Понял, мимо. Подскажи, что здесь важнее всего?":"Такого слова я не знаю. Подскажи, что здесь важнее всего?"),el("div",{className:"topics wrap"},QMEAN.map(([t,k])=>el("button",{type:"button",onclick:()=>ask(raw,k,redo?2:0)},t)),el("button",{type:"button",onclick:()=>card(el("p",{className:"qday"},r.q+"?"),el("p",{className:"big"},"Тогда честно: не знаю. По характерам на это не ответить."))},"Это не про характер")));return up();
    }
    const S=solve(r,ms,L.filter(e=>e!==was));await show(r,S,null,true);
    if(mine){try{const k=await Cloud.note(id,{b:"s"+mine.slot,q:r.q,k:r.t,w:S.w,...(x0?{x:x0}:{})},was&&was.b==="s"+mine.slot?was.id:null);if(!was)Cloud.add(["c/asks"]).catch(()=>{});P=await Play.load(id,"la");cur=k;if(host.isConnected){past();const e=Play.log(P,ms).find(e=>e.id===k);if(e)foot(e)}}catch(e){if(host.isConnected)out.textContent="Друзья этот вопрос не увидят: нет связи. Ответ всё равно верный."}}
  }
  // показать разбор: сначала думает, потом бегут, потом вывод
  let footer=null;
  async function show(r,S,e,live){
    cur=e?e.id:null;const V=verdictOf(r,S,ms),think=el("ul",{className:"think"}),lanes=el("div",{className:"lanes racing"}),res=el("div",{});footer=el("div",{});
    card(el("p",{className:"qday"},r.q+"?"),live?think:null,live&&S.R&&r.t!=="o"?lanes:null,res,footer);
    if(live){
      racing=1;go.disabled=true;up();const on=()=>host.isConnected&&think.isConnected,say=async(t,ms1=750)=>{think.append(el("li",{},t));await wait(RM?60:ms1)};
      const rows=lanes.isConnected?ms.filter(m=>S.R.some(q=>q.m===m)).map(m=>{const c=ent(m),man=el("span",{className:"man"},el("span",{},pose(c))),t=el("small",{},""),b=el("div",{className:"lane",style:`--k:${c.col}`},el("em",{},el("b",{},who(m)),t),man);return{q:S.R.find(q=>q.m===m),m,b,man,t,x:0}}):[];lanes.replaceChildren(...rows.map(q=>q.b));
      try{
        await say(r.t==="p"?`Вопрос про двоих: ${who(r.a)} и ${who(r.b)}.`:r.t==="o"?`Варианты: ${r.L.map(o=>low(o.t)).join(" и ")}.`:r.to?`Смотрю, кто ближе всех: ${who(r.to)} и каждый из вас.`:r.s.src==="сам"?"Понятно, спасибо за подсказку.":r.s.as?`Похоже на «${r.s.as}?».`:`Тема: ${r.s.n.join(" и ")||"знакомая"}.`,900);
        const st=r.t==="w"||r.t==="y"?S.R[0].M.length:0,W=()=>rows[0].b.clientWidth-rows[0].man.offsetWidth-10,topRaw=Math.max(...rows.map(q=>q.q.raw),1);
        for(let i=0;i<st&&on();i++){
          const p=S.R[0].M[i].p;await say(p?`Меряю ${POLE[p][0]}.`:"Сверяю ваши проценты.",150);
          await Promise.all(rows.map(q=>{const v=q.q.M[i].v,x1=q.x+v/st/topRaw*W()*(r.t==="w"?.94:.9*topRaw/100);q.t.textContent=p?`${poleN(p)} ${v}`:`${v}%`;const a=q.x;q.x=x1;return run(q,a,x1,1150+Math.random()*250)}));
          await wait(RM?0:260);
        }
        if(S.past&&on()){await say("Вспоминаю, кому досталось в прошлый раз.",300);await Promise.all(rows.filter(q=>q.q.pen).map(q=>{const a=q.x;q.x=Math.max(0,a-q.q.pen/topRaw*W()*.94);q.t.textContent=`уже было: −${q.q.pen}`;return run(q,a,q.x,900)}));await wait(RM?0:350)}
        if(st&&on()){rows.forEach(q=>q.t.textContent=q.q.v+"%");if(r.t==="w"){const a=rows.find(q=>q.m.uid===S.w);await run(a,a.x,W(),420);a.b.classList.add("hit");if(!RM)a.man.firstChild.animate([{transform:"none"},{transform:"translateY(-16px)"},{transform:"none"}],{duration:300,iterations:2})}}
        else if(on()){await say(r.t==="o"?"Спрашиваю каждый характер, что ему ближе.":"Сверяю, где вы похожи, а где искрит.",900)}
      }finally{racing=0;go.disabled=false}
      if(!on())return;think.classList.add("done");lanes.classList.remove("racing");
    }
    res.replaceChildren(...[el("div",{className:"verdict"+(V.img||V.pair?"":" solo")},V.img?el("img",{src:`ents/big/${ent(V.img).id}.webp`,alt:""}):V.pair?el("div",{className:"vp"},V.pair.map(m=>pic(ent(m)))):null,el("div",{},el("b",{className:"num"},V.num),el("h3",{},...V.head),...V.why.map(t=>el("p",{},t)))),
      r.t==="o"?el("div",{className:"votes opts"},r.L.map((o,i)=>el("div",{style:`--k:${i===S.w-1?"var(--acid)":"var(--vio,#a58bff)"};--v:${S.n[i]/ms.length*100}%`},el("div",{},el("p",{},el("b",{},o.t),el("span",{},`${S.n[i]} из ${ms.length}`)),el("i",{}),el("small",{},S.R.filter(q=>q.i===i).map(q=>who(q.m)).join(", ")||"никто"))))):null,howBox(r,S)].filter(Boolean));
    if(live){const v=res.getBoundingClientRect();burst(v.left+v.width/2,Math.min(innerHeight-120,v.top+60));if(v.bottom>innerHeight)res.firstChild.scrollIntoView({block:"center",behavior:RM?"auto":"smooth"})}
    foot(e,r,S,V);
  }
  const run=(q,a,b,t)=>{const T=v=>`translate3d(${v.toFixed(1)}px,0,0)`;if(RM){q.man.style.transform=T(b);return Promise.resolve()}const hop=q.man.firstChild.animate([{transform:"none"},{transform:"translateY(-9px) rotate(7deg)"},{transform:"none"}],{duration:230+Math.random()*90,iterations:Infinity});return q.man.animate([{transform:T(a)},{transform:T(b)}],{duration:t,fill:"forwards",easing:"cubic-bezier(.3,.1,.4,1)"}).finished.catch(()=>{}).then(()=>hop.cancel())};
  let last=null;
  const vName=(r,v)=>r.t==="w"?(m=>m?who(m):"")(byUid(ms,v)):r.t==="o"?(r.L[v-1]||{}).t||"":v===1?"Да":"Нет";
  function foot(e,r,S,V){
    if(r)last={r,S,V};else({r,S,V}=last);if(!footer)return;const w=S.w,A=e?Play.votes(P,e.id,ms):[],C=new Map();A.forEach(a=>{const n=vName(r,a.v);if(n)C.set(n,[...(C.get(n)||[]),a.from])});
    const same=A.filter(a=>a.v===w).length,by=e&&Play.asker(e,ms);
    footer.replaceChildren(...[C.size?el("div",{className:"sec"},el("h3",{},"А что думаете вы"),el("div",{className:"votes"},[...C].sort((a,b)=>b[1].length-a[1].length).map(([n,L])=>{const m=r.t==="w"&&ms.find(q=>who(q)===n);return el("div",{className:m?"":"nopic",style:`--k:${m?ent(m).col:"var(--cyan)"};--v:${L.length/A.length*100}%`},m?pic(ent(m)):null,el("div",{},el("p",{},el("b",{},n),el("span",{},`${L.length} из ${A.length}`)),el("i",{}),el("small",{},"Так считает: "+L.map(m=>m===mine?"ты":who(m)).join(", "))))})),el("p",{className:"lead2"},same===A.length?"С ботом согласны все, кто ответил.":!same?"С ботом никто не согласен. Кто-то здесь ошибается, и это не бот.":`С ботом согласны ${same} из ${A.length}.`)):null,
      e&&mine&&by===mine&&A.length<ms.length-1?el("p",{className:"note mid"},A.length?"Остальные ответят, когда зайдут.":"Вопрос уже у друзей. Сначала они ответят сами, потом увидят, что решил бот."):null,
      r.s&&r.s.k&&r.s.src!=="наш"&&r.s.src!=="сам"&&!r.to&&(!e||mine&&by===mine)?el("div",{className:"mid"},btn("link","Не то? Я спрашиваю о другом",()=>{if(!racing)ask(r.q,null,1)})):null,
      el("div",{className:"row"},btn("btn main","Кинуть в чат",()=>share({title:r.q+"?",text:`«${r.q}?» Бот посмотрел на наши характеры и отвечает: ${r.t==="w"?who(byUid(ms,w)):r.t==="o"?r.L[w-1].t:V.head[0]}, ${V.num}. Согласны?`,url:Team.link(id)},out)),btn("btn","Новый вопрос",()=>{host.replaceChildren();cur=null;inp.value="";fill();scrollTo({top:0,behavior:RM?"auto":"smooth"});inp.focus({preventScroll:true})}))].filter(Boolean));
  }
  // вопрос из истории: чужой сначала спрашивает тебя
  function open(e){
    const r=readQ(e.q,ms,Play.asker(e,ms),e.x),a=P.a&&P.a[e.id]||{},me=mine&&"s"+mine.slot;cur=e.id;
    if(r.t!==e.k||r.ask){card(el("p",{className:"qday"},e.q+"?"),el("p",{className:"big"},"С тех пор компания изменилась, и разбор не сохранился."));return up()}
    const S=solve(r,ms,Play.log(P,ms).filter(q=>q.t<e.t),e.t);
    if(mine&&e.b!==me&&!a[me]){
      const opt=(v,kids,k)=>el("button",{type:"button",style:`--k:${k||"var(--cyan)"}`,onclick:async ev=>{if(busy)return;busy=true;const b=ev.currentTarget,q=b.getBoundingClientRect();b.classList.add("sel");
        try{await Cloud.answer(id,e.id,mine.slot,v);((P.a=P.a||{})[e.id]=P.a[e.id]||{})[me]=v;mem.set("aew_ask_"+id,P);burst(q.left+q.width/2,q.top+q.height/2);await wait(RM?0:420);if(!host.isConnected)return;await show(r,S,e,false);up();toast(v===S.w?"Ты думаешь так же, как бот.":"Бот с тобой не согласен.");past()}catch(er){b.classList.remove("sel");out.textContent=Cloud.trouble(er)}busy=false}},...kids);
      card(el("p",{className:"mid note"},`${who(Play.asker(e,ms))} спрашивает, ${ago(e.t)}`),el("p",{className:"qday"},e.q+"?"),el("div",{className:"picks"+(r.t==="w"?"":" two")},r.t==="w"?r.pool.map(m=>opt(m.uid,[pic(ent(m)),el("b",{},m===mine?who(m)+" (ты)":who(m))],ent(m).col)):(r.t==="o"?r.L.map(o=>o.t):["Да","Нет"]).map((t,i)=>opt(i+1,[el("b",{className:"bigw"},t)]))),el("p",{className:"note mid"},"Ответь сначала сам. Потом откроется разбор бота и ответы остальных."));return up();
    }
    show(r,S,e,false).then(up);
  }
  function past(){
    const L=Play.log(P,ms),W=new Set(Play.waiting(P,ms,mine).map(e=>e.id)),n=new Map();L.filter(e=>e.k==="w").forEach(e=>n.set(e.w,(n.get(e.w)||0)+1));const t=[...n].sort((a,b)=>b[1]-a[1])[0],ans=e=>{if(W.has(e.id))return"Ответь, и откроется разбор";const r=readQ(e.q,ms,Play.asker(e,ms),e.x);return e.k==="w"?who(byUid(ms,e.w)):r.t==="o"?(r.L[e.w-1]||{}).t:e.w===1?"Да":"Нет"};
    hist.replaceChildren(...(L.length?[el("div",{className:"sec"},el("h3",{},"Вопросы компании"),t&&t[1]>1?el("p",{className:"note"},`Чаще всего выпадает ${who(byUid(ms,t[0]))}: ${t[1]} ${plural(t[1],"раз","раза","раз")}.`):null,el("div",{className:"qlist"},L.slice(0,12).map(e=>el("button",{type:"button",className:W.has(e.id)?"hot":"",onclick:()=>{if(!racing)open(e)}},pic(ent(Play.asker(e,ms))),el("span",{},el("b",{},e.q+"?"),el("small",{},`${ans(e)}. ${e.b===(mine&&"s"+mine.slot)?"Твой вопрос":"Спрашивает "+who(Play.asker(e,ms))}, ${ago(e.t)}`))))))]:[]));
  }
  fill();past();const go0=askNext;askNext=null;
  const first=()=>{const e=go0&&Play.log(P,ms).find(e=>e.id===go0);if(e)open(e)};if(go0)requestAnimationFrame(first);
  const sig=()=>JSON.stringify(P),tick=async()=>{try{const s=sig(),n=await Play.load(id,"la");if(host.isConnected&&!busy&&!racing){P=n;if(s!==sig()){past();const e=cur&&Play.log(P,ms).find(e=>e.id===cur);if(e&&footer&&footer.isConnected)foot(e);else if(go0&&!host.firstChild)first()}}}catch(e){}if(host.isConnected)setTimeout(tick,9e3+Math.random()*2e3)};setTimeout(tick,60);
  return[el("div",{className:"join askin"},el("label",{htmlFor:"ownq"},"Твой вопрос"),inp),el("div",{className:"row"},go,out),chips,el("div",{className:"mid"},more),host,hist];
}

// ——— что нового: только то, что сделали друзья ———
// снимок компании с прошлого визита; новое держится, пока человек не уйдёт хотя бы на двадцать минут
const Snap={
  key:id=>"aew_snap_"+id,
  read(id,ms,P,D){const s=mem.get(Snap.key(id),null),now={t:Date.now(),h:Object.fromEntries(ms.map(m=>[m.uid,m.h])),a:Object.fromEntries(Object.entries(P.a||{}).map(([k,v])=>[k,Object.keys(v).length])),d:D?Object.fromEntries(D.L.map(r=>[r.f.uid,Drift.pts(r.fx[0].d)])):{}};
    if(!s){mem.set(Snap.key(id),{old:now,cur:now});return null}
    if(Date.now()-s.cur.t>12e5)s.old=s.cur;mem.set(Snap.key(id),{old:s.old,cur:now});return s.old}
};
function newsOf(x,P){
  const {id,ms,mine}=x;if(!mine)return[];const D=Drift.of(mine,P,ms),o=Snap.read(id,ms,P,D),me="s"+mine.slot,L=Play.log(P,ms),R=[],W=Know.web(P,ms),go=k=>()=>openRoom(id,k),add=(n,r)=>R.push({n,...r}),by=s=>ms.find(m=>"s"+m.slot===s);
  const see=k=>()=>{askNext=k;openRoom(id,"pick")},cut=t=>t.length>54?t.slice(0,52).trim()+"…":t;
  // ждёт тебя
  const l=Eve.live(P);if(l)add(9,{hot:1,i:"eve",t:l.e.b===me?"Твой вечер ждёт":`${who(by(l.e.b)||ms[0])} зовёт на вечер`,s:l.e.p?"Игра уже идёт":`Уже там: ${Object.keys(l.e.j||{}).map(by).filter(Boolean).map(who).join(", ")||"пока никого"}`,on:go("eve")});
  Play.waiting(P,ms,mine).slice(0,2).forEach((e,i)=>{const a=Play.asker(e,ms);add(8-i,{hot:1,m:[a],t:`${who(a)} спрашивает: «${e.q}?»`,s:"Ответь, потом увидишь остальных",on:see(e.id)})});
  W.S.filter(r=>r.m!==mine&&r.q&&!Know.mineOf(r.q)).slice(0,1).forEach(r=>add(6,{hot:1,m:[r.m],t:`${who(r.m)} проверяет, знаешь ли ты ответы`,s:"Десять вопросов, две минуты",on:()=>guessView(r.id,id)}));
  if(!o)return R.sort((a,b)=>b.n-a.n).slice(0,3);
  // сделали друзья
  W.E.filter(e=>e.b===mine&&e.t>o.t).sort((a,b)=>b.t-a.t).slice(0,1).forEach(e=>add(5.5,{m:[e.a],t:`${who(e.a)} знает тебя на ${e.p}%`,s:knownOf(e.p)[1],on:()=>openKnow(id)}));
  L.filter(e=>e.b===me).forEach(e=>{const V=Play.votes(P,e.id,ms).filter(v=>v.from!==mine);if(V.length>(o.a[e.id]||0)){const k=V.filter(v=>v.v===e.w).length;add(5,{m:V.slice(0,2).map(v=>v.from),t:`${V.map(v=>who(v.from)).slice(0,3).join(", ")}: есть ответ`,s:`«${e.q}?» С ботом согласны ${k} из ${V.length}`,on:see(e.id)})}});
  const T=talesOf(P,ms);T.filter(r=>r.m===mine).forEach(r=>{const q=r.more.filter(q=>q.m!==mine&&q.t>o.t).pop();if(q)add(5.2,{m:[q.m],t:`${who(q.m)} дописывает твою историю`,s:cut(q.x),on:go("mem")})});
  T.filter(r=>r.m!==mine&&r.t>o.t).sort((a,b)=>b.t-a.t).slice(0,1).forEach(r=>add(4.5,{m:[r.m],t:`${who(r.m)} вспоминает`,s:cut(r.x),on:go("mem")}));
  const dr=D.L.map(r=>({r,n:Drift.pts(r.fx[0].d)-((o.d||{})[r.f.uid]||0)})).filter(q=>q.n>0).sort((a,b)=>b.n-a.n)[0];if(dr)add(4,{m:[dr.r.f],t:`${who(dr.r.f)} меняет тебя: ${Drift.say(dr.r.fx[0])}`,s:Drift.why(dr.r.fx[0]),on:go("drift")});
  ms.filter(m=>m!==mine&&!(m.uid in o.h)).slice(0,1).forEach(m=>{const p=[...x.fit.pairs].filter(p=>p.a===m||p.b===m).sort((a,b)=>a.total-b.total),q=mixOf(id+m.uid)%2?p[0]:p[p.length-1],b=q.a===m?q.b:q.a;add(7,{m:[m],t:`${who(m)} теперь с вами`,s:`Самое интересное: ${b===mine?"с тобой":who(b)+" и "+who(m)}, ${q.total}%`,on:()=>x.box.pair(q)})});
  ms.filter(m=>m!==mine&&m.uid in o.h&&o.h[m.uid]!==m.h&&CHARS[o.h[m.uid]]).slice(0,1).forEach(m=>add(3.5,{m:[m],t:`${who(m)}: новая сущность`,s:`Было: ${CHARS[o.h[m.uid]].n}. Стало: ${ent(m).n}`,on:go("who")}));
  const lv=LEVELS.filter(l=>ms.length>=l[0]&&Object.keys(o.h).length<l[0]).pop();if(lv&&lv[0]>2)add(3,{i:"hero",t:`Вас уже ${ms.length}, открылось новое`,s:[...winsOf(id,ms.length).on.slice(winsOf(id,Object.keys(o.h).length).on.length).map(k=>WINS[k].t),lv[2]].filter(Boolean).join(", "),on:go("more")});
  return R.sort((a,b)=>b.n-a.n).slice(0,3);
}
const newsBox=(x,P)=>{const L=newsOf(x,P);return x.mine&&L.length?[el("h3",{className:"doorh"},"Что нового"),...L.map(r=>el("button",{type:"button",className:"news"+(r.hot?" hot":""),onclick:r.on},r.m?el("span",{className:"npic"},r.m.map(m=>pic(ent(m)))):ico(r.i),el("span",{},el("b",{},r.t),el("small",{},r.s))))]:[]};
// ——— комнаты компании: двор и шесть дверей, за каждой одно дело ———
const roomOf=()=>new URLSearchParams(location.search).get("go"),openRoom=(id,k)=>{nav(`?t=${id}&go=${k}`);group(id)};
const TI={ask:'<path d="M4 5h24v17H15l-7 6v-6H4z"/><path d="M12.500 11.500a3.500 3 0 1 1 4.500 3c-1 .4-1 1-1 1.800M16 19v.4"/>',pick:'<path d="M5 27V5M5 6h20l-5 5 5 5H5"/><path d="M11 27h16"/>',sky:'<circle cx="12" cy="12" r="5"/><path d="M12 2.500v2M2.500 12h2M5.300 5.300l1.500 1.500M18.700 5.300l-1.500 1.500"/><path d="M11 27h13a5 5 0 0 0 .6-10A7 7 0 0 0 12 19a4 4 0 0 0-1 8z"/>',ties:'<circle cx="7" cy="8" r="4"/><circle cx="25" cy="10" r="4"/><circle cx="15" cy="25" r="4"/><path d="M11 8.500l10 1M9 11.500l4.500 10M23 13.500l-5.500 8.500"/>',scen:'<path d="M4 12h24v15H4zM4 12l22-7 1.500 4.500L12 12M10 10.300l3-4.300M17 8.200l3-4.300"/>',eye:'<path d="M3 16c4-7 8.500-10 13-10s9 3 13 10c-4 7-8.500 10-13 10S7 23 3 16z"/><circle cx="16" cy="16" r="4.500"/>',who:'<path d="M9 4h14v8a7 7 0 0 1-14 0zM9 6H4c0 5 2 7 5.500 7.500M23 6h5c0 5-2 7-5.500 7.500M16 19v5M10 28h12"/>'};
const ico=k=>{const s=el("i",{className:"ti"});s.innerHTML=`<svg viewBox="0 0 32 32" aria-hidden="true">${TI[k]}</svg>`;return s};
const byUid=(ms,u)=>ms.find(m=>m.uid===u),textOk=(s,n=60)=>String(s||"").replace(/[<>{}\u0000-\u001f\u202a-\u202e]/g,"").replace(/\s+/g," ").trim().slice(0,n);

// короткий салют из звёзд и осколков
function burst(x,y,n=16){
  if(RM)return;const C=["#d7ff3e","#ff4c9a","#56e4ff","#ffd23e"];
  for(let i=0;i<n;i++){const p=el("i",{className:"bit",style:`left:${x}px;top:${y}px;background:${C[i%4]}`}),a=i/n*6.283+Math.random()*.4,r=70+Math.random()*130;document.body.append(p);
    p.animate([{transform:"translate(-50%,-50%) scale(.2)",opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-40}px) rotate(${r*3}deg) scale(1)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.15}px,${Math.sin(a)*r+90}px) rotate(${r*5}deg) scale(.6)`,opacity:0}],{duration:900+Math.random()*500,easing:"cubic-bezier(.15,.7,.4,1)"}).finished.catch(()=>{}).then(()=>p.remove())}
}
const pose=(c,f=0)=>el("i",{className:"pose",style:`background-image:url(ents/pose/${c.id}.webp);background-position:${f*50}% 0`});

function roomView(x,r){
  if(r.bare)return r.go(x).flat();
  const back=btn("link back","Назад во двор",()=>openGroup(x.id));
  return[back,el("h2",{className:"rh"},r.t),r.s?el("p",{className:"rs"},r.s):null,...r.go(x).flat(),el("div",{className:"foot",style:"margin-top:26px"},btn("link","Во двор",()=>openGroup(x.id)),x.mine?btn("link","Мои компании",companies):null)];
}

// ——— прогноз ———
function roomSky(x){
  const {id,ms,fit,box}=x,F=forecast(id,ms,fit),N1=forecast(id,ms,fit,today()+1),out=el("p",{className:"ok mid","aria-live":"polite"});
  const card=(k,t,body,kids,on)=>el(on?"button":"div",{type:"button",className:"fc",style:`--k:${k}`,onclick:on||null},el("div",{className:"fp"},kids),el("div",{},el("small",{},t),el("p",{},body)));
  return[el("div",{className:"skyh"},ico("sky"),el("div",{},el("h3",{},F.sky[0]),el("p",{},F.sky[1]))),
    el("div",{className:"fcs"},
      card("#ff5a4a","Где заискрит",[...tell(F.rift.t,F.rift.A,F.rift.B),el("em",{},F.rift.calm)],[pic(ent(F.rift.A)),pic(ent(F.rift.B))],()=>box.pair(F.rift.p)),
      card("var(--acid)","Герой дня",tell(F.hero.t,F.hero.A),[pic(ent(F.hero.A))]),
      card("var(--cyan)","Идея для двоих",tell(F.dare.t,F.dare.A,F.dare.B),[pic(ent(F.dare.A)),pic(ent(F.dare.B))])),
    el("div",{className:"row"},btn("btn main","Кинуть прогноз в чат",()=>{const t=(s,a,b)=>s.replaceAll("{A}",who(a)).replaceAll("{B}",b?who(b):"");share({title:"Прогноз на день",text:`${F.sky[0]}. ${t(F.rift.t,F.rift.A,F.rift.B)} ${t(F.hero.t,F.hero.A)} Идея: ${t(F.dare.t,F.dare.A,F.dare.B)}`,url:Team.link(id)},out)}),out),
    el("p",{className:"note mid",style:"margin-top:12px"},`Завтра обещают: ${low(N1.sky[0])}.`)];
}
const ROOMS={
  pick:{t:"Спроси о вас",s:"Бот смотрит на характеры, а не бросает монетку.",go:roomPick},
  sky:{t:"Прогноз на день",go:roomSky},
  ties:{t:"Кто с кем",s:"50% значит обычная пара. Выше бывает редко, ниже бывает весело.",go:x=>x.ms.length>2?[el("p",{className:"lead2"},"Связь всей компании ",el("b",{},x.fit.total+"%"),`: это среднее ваших пар, всего их ${x.fit.pairs.length}.`),...x.box.ties()]:[pairView(x.ms[0],x.ms[1],x.fit.pairs[0])]},
  scen:{t:"Если вместе",s:"Каков шанс, что всё закончится хорошо? В понедельник будут новые истории.",go:x=>x.box.scen()},
  who:{t:"Кто есть кто",go:x=>x.box.who()}
};
// ——— вторая часть: окна для двоих и особые окна, свои у каждой компании ———
// округляем так, чтобы сумма точно сошлась
const toSum=(a,S)=>{const f=a.map(Math.floor);let d=Math.round(S-f.reduce((x,y)=>x+y,0));a.map((x,i)=>[x-f[i],i]).sort((x,y)=>y[0]-x[0]).forEach(([,i])=>{if(d>0){f[i]++;d--}});return f};
const hundred=C=>toSum(C.map(x=>x*100),100);
// каждому своя яркая черта: сначала те, которых в этом окне ещё не было
const polesFor=(ms,k)=>{const n=new Map(),out=new Map();ordM(ms,k).forEach(m=>{const L=strong(m.z).slice(0,6).map((i,q)=>{const p=2*i+(m.z[i]>0?1:0);return[(n.get(p)||0)*3+(Math.abs(m.z[i])<.35?4:0)+q*.5+(mixOf(k+m.uid+i)%100)/80,p]}).sort((a,b)=>a[0]-b[0]);n.set(L[0][1],(n.get(L[0][1])||0)+1);out.set(m,L[0][1])});return out};
const wk=()=>"w"+weekNo();
const sendRow=(x,title,text,label="Показать друзьям")=>{const out=el("p",{className:"ok mid","aria-live":"polite"});return el("div",{className:"row"},btn("btn main",label,()=>share({title,text:typeof text==="function"?text():text,url:x.id?Team.link(x.id):BASE},out)),out)};
const said=(t,a,b)=>t.replaceAll("{A}",who(a)).replaceAll("{B}",b?who(b):"");
const face=(m,s)=>el("div",{className:"facep",style:`--k:${ent(m).col}`},pic(ent(m)),el("b",{},who(m)),s?el("small",{},s):null);

// ——— откуда взялся процент ———
const AXN=["Скорость","Нежность","Близость","Цели","Расчёт","Гости или тишина","Порядок","Шутки","Настроение","Нервы","Фантазия","Чуткость"];
function partsOf(k,a,b){
  if(k!=="friend")return MODES[k].p.map(p=>({t:p[0]==="boss"?"Кто главный":AXN[p[1]],v:p[2]*partV(p,a,b),k:p[0]}));
  const d=Math.sqrt(HEART.reduce((s,i)=>s+(a.z[i]-b.z[i])**2,0)/6)||.01;
  return[...HEART.map(i=>({t:AXN[i],v:-2.2*(a.z[i]-b.z[i])**2/d,k:"near"})),...WORK.map(i=>({t:AXN[i],v:6.6*lim((Math.max(a.z[i],b.z[i])+1)/2.3,0,1),k:"top"}))];
}
const PWORD={near:["похожи","разные"],both:["хватает обоим","маловато у обоих"],top:["есть на кого опереться","опереться не на кого"],boss:["спорить не о чем","командиров двое"]};
// начинаем с 50, как у обычной пары, и прибавляем по пунктам: в сумме выходит ровно процент
function whyPct(k,a,b){
  const v=modePct(k,a,b),M=PARTM[k],P=partsOf(k,a,b),c=P.map((p,j)=>p.v-M.m[j]),S=c.reduce((x,y)=>x+y,0),need=v-50,s=Math.min(Math.abs(S)>1e-6?lim(need/S,M.k*.3,M.k*1.6):M.k,34/Math.max(...c.map(Math.abs),1e-6)),r=need-s*S,W=M.w.reduce((x,y)=>x+y,0),q=toSum(c.map((x,j)=>x*s+r*M.w[j]/W),need);
  const G=new Map();P.forEach((p,j)=>{const g=G.get(p.t);if(g)g.n+=q[j];else G.set(p.t,{t:p.t,n:q[j],k:p.k})});
  return{v,rows:[...G.values()].map(g=>({...g,w:PWORD[g.k][g.n>=0?0:1]})).sort((x,y)=>Math.abs(y.n)-Math.abs(x.n))};
}
function whyBox(k,a,b){
  const {v,rows}=whyPct(k,a,b),top=rows.slice(0,6).filter(r=>r.n),rest=v-50-top.reduce((s,r)=>s+r.n,0),sg=n=>n>0?"+"+n:"−"+Math.abs(n),row=(n,t,w,c="")=>el("div",{className:c},el("b",{},n),el("span",{},t,w?el("small",{},w):null));
  return el("details",{className:"whyp"},el("summary",{},`Откуда ${v}%`),el("div",{className:"sums"},row("50","Обычная пара","с этого начинают все"),top.map(r=>row(sg(r.n),r.t,r.w,r.n<0?"neg":"")),rest?row(sg(rest),"Остальное","по мелочи",rest<0?"neg":""):null,row(v+"%","Итого","","tot")));
}

// ——— выбор двоих ———
function duoPick(x,on,key){
  const L=x.ms,far=x.fit.pairs,first=()=>{const s=mem.get("aew_duo",{})[x.id],a=s&&byUid(L,s[0]),b=s&&byUid(L,s[1]);if(a&&b)return[a,b];if(x.mine){const p=far.find(p=>p.a===x.mine||p.b===x.mine);return[x.mine,p.a===x.mine?p.b:p.a]}return[far[0].a,far[0].b]};
  let sel=first();const row=el("div",{className:"duop",role:"group","aria-label":"Выбери двоих"});
  const draw=()=>{row.replaceChildren(...L.map(m=>el("button",{type:"button","aria-pressed":sel.includes(m),style:`--k:${ent(m).col}`,onclick:()=>{if(sel.includes(m))return;sel=[sel[1],m];if(x.mine&&sel[1]!==x.mine&&!sel.includes(x.mine)&&L.length>2&&key==="me")sel=[x.mine,m];mem.set("aew_duo",{...mem.get("aew_duo",{}),[x.id]:sel.map(q=>q.uid)});draw()}},pic(ent(m)),el("span",{},who(m)))));on(...sel)};
  return[L.length>2?el("p",{className:"note"},"Нажми на двоих, про кого хочешь узнать."):null,L.length>2?row:null,draw].filter(Boolean);
}
const duoHead=(a,b,mid)=>el("div",{className:"vs duo",style:`--a:${ent(a).col};--b:${ent(b).col}`},el("div",{className:"mid"},el("img",{src:`ents/big/${ent(a).id}.webp`,alt:""}),el("b",{},who(a))),mid,el("div",{className:"mid"},el("img",{src:`ents/big/${ent(b).id}.webp`,alt:""}),el("b",{},who(b))));

// ——— досье: сценки, которые подходят именно этим двоим ———
function dosOf(L,a,b,key){
  const K=(view.group||"")+pk({a,b})+key,SN=mem.get("aew_dseen",{}),me1=view.group||"-";
  const R=L.map(d=>{const s=Math.min(sc(a,d.a),sc(b,d.b)),t=d.two?s:Math.min(sc(b,d.a),sc(a,d.b));const o=SN[mixOf(d.x)%99991];return{d,g:Math.max(s,t),s:Math.max(s,t)+(mixOf(K+d.x)%100)/200-(o&&o!==me1?.75:0),A:s>=t?a:b,B:s>=t?b:a}}).sort((x,y)=>y.s-x.s);
  // одна черта не больше двух раз подряд в шестёрке
  const out=[],rest=[...R];while(rest.length){const w=out.slice(-(out.length%6)||out.length),n=new Map();if(out.length%6)w.forEach(r=>new Set([r.d.a[0],r.d.b[0]]).forEach(q=>n.set(q,(n.get(q)||0)+1)));let i=rest.findIndex(r=>(n.get(r.d.a[0])||0)<2&&(n.get(r.d.b[0])||0)<2);if(i<0)i=0;out.push(rest.splice(i,1)[0])}
  return out;
}
const HITS=[["Бот за вами подглядывает","Проверьте шторы."],["Почти всё в точку","Откуда он это знает, лучше не думать."],["Половина правды","Вторая половина ещё случится."],["Вы загадка","Даже для бота. Это тоже талант."]];
function dosBox(L,a,b,key,x){
  const R=dosOf(L,a,b,key),good=R.filter(r=>r.g>.12),N0=Math.max(6,Math.min(18,good.length-good.length%6)),box=el("div",{className:"dos"});let at=0,hit=[];
  const step=()=>{
    const i=at%6,r=R[at],no=el("div",{className:"hdots"},[...Array(6)].map((_,q)=>el("i",{className:q<i?"on":""})));
    const ans=y=>{const S=mem.get("aew_dseen",{}),h=mixOf(r.d.x)%99991;if(!S[h]){S[h]=view.group||"-";mem.set("aew_dseen",S)}if(y)hit.push(r);at++;if(y){const q=card.getBoundingClientRect();burst(q.left+q.width/2,q.top+q.height/2,10)}if(at%6)step();else end()};
    const card=el("div",{className:"doscard"},el("small",{},`Улика ${i+1} из 6`),el("p",{},tell(r.d.x,r.A,r.B)));
    box.replaceChildren(no,card,el("div",{className:"yn"},btn("btn main","Было!",()=>ans(1)),btn("btn","Мимо",()=>ans(0))));
  };
  const end=()=>{
    const H=hit.filter(r=>R.indexOf(r)>=at-6),n=H.length,h=HITS[n>5?0:n>3?1:n>1?2:3];mem.set("aew_dos",{...mem.get("aew_dos",{}),[key+pk({a,b})]:n});
    box.replaceChildren(...[el("div",{className:"doscard done"},el("b",{className:"num"},`${n} из 6`),el("h3",{},h[0]),el("p",{},h[1])),
      n?el("ul",{className:"wins"},H.map(r=>el("li",{},tell(r.d.x,r.A,r.B)))):null,
      sendRow(x,"Досье на двоих",()=>`Бот угадал про нас ${n} из 6. ${n?`Например: «${said(H[0].d.x,H[0].A,H[0].B)}»`:"Мы загадка."} Проверь, что он знает о тебе:`,"Показать другу"),
      at<N0?el("div",{className:"mid"},btn("link","Ещё шесть улик",step)):null].filter(Boolean));
  };
  step();return box;
}
function roomDos(x){const h=el("div",{}),P=duoPick(x,(a,b)=>h.replaceChildren(duoHead(a,b,el("b",{className:"plus2"},"+")),dosBox(DOSF,a,b,"f",x)),"me"),go=P.pop();go();return[...P,h]}

// ——— окно для пары ———
const bestKey=(L,m,k)=>{const R=L.map(l=>[sc(m,l[0]),l]).sort((x,y)=>y[0]-x[0]);return near2(R.slice(0,2),-9,k+m.uid)[1]};
function tabs2(items){
  const hold=el("div",{className:"tab"}),b=el("div",{className:"filters"},items.map(([t],i)=>el("button",{type:"button","aria-pressed":false,onclick:()=>go(i)},t)));
  const go=i=>{[...b.children].forEach((q,j)=>q.setAttribute("aria-pressed",j===i));const t=b.children[i];if(b.isConnected)b.scrollTo({left:t.offsetLeft-b.offsetLeft-b.clientWidth/2+t.offsetWidth/2,behavior:RM?"auto":"smooth"});hold.replaceChildren(...[items[i][1]()].flat().filter(Boolean))};
  go(0);return[b,hold];
}
function coupleBox(a,b,x={}){
  const K="cp"+pk({a,b}),card=(k,t,...p)=>el("div",{style:`--k:${k}`},el("b",{},t),p.map(q=>el("p",{},q)));
  const tale=()=>{return[el("ol",{className:"tl love"},TALE.map(([t,V],i)=>{const R=V.flatMap(([k,s])=>[[sc(a,k),s,a,b],[sc(b,k),s,b,a]]).sort((p,q)=>q[0]-p[0]).slice(0,3),r=R[mixOf((view.group||"")+K+i)%R.length];return el("li",{},el("time",{},t),el("p",{},...tell(r[1],r[2],r[3])))})),el("p",{className:"note"},"Всё выдумано из ваших характеров. Если что-то уже случилось, это не мы.")]};
  const love=()=>{const A=bestKey(LANG,a,K),B=bestKey(LANG,b,K);return[el("div",{className:"facts"},[[a,A],[b,B]].map(([m,l])=>card(ent(m).col,`${who(m)} показывает любовь ${l[1]}`,tell(vr(l[2],K+m.uid),m),l[3]))),el("p",{className:"lead2"},A===B?"Вы говорите о любви на одном языке. Осталось не забывать говорить.":"Языки у вас разные. Любовь есть, но её легко не заметить: смотрите, как другой её показывает.")]};
  const war=()=>{const A=bestKey(FIGHT,a,K),B=bestKey(FIGHT,b,K);return[el("div",{className:"facts"},[[a,A],[b,B]].map(([m,l])=>card(ent(m).col,`${who(m)} ${l[1]}`,tell(vr(l[2],K+m.uid),m))),card("var(--acid)","Как помириться",vr(PEACE,K)))]};
  const date=()=>{const S=DATES.map(d=>[Math.min(sc(a,d[0]),sc(b,d[0]))+(mixOf((view.group||"")+K+d[1])%100)/250,d[1]]).sort((p,q)=>q[0]-p[0]).slice(0,8);let i=0;const p=el("p",{className:"qday"}),set=()=>p.textContent=S[i%8][1],Q=some(ASKL,ASKL.length,K+Math.floor(today()/8)),q=Q.slice(today()%8*3,today()%8*3+3);set();return[p,el("div",{className:"mid"},btn("link","Другое свидание",()=>{i++;set()})),el("h3",{className:"tugh"},"Спросите друг друга сегодня"),el("ol",{className:"asks"},q.map(t=>el("li",{},t))),el("p",{className:"note"},"Завтра будут другие три вопроса.")]};
  return el("div",{className:"couple"},...tabs2([["Ваша история",tale],["Это про вас?",()=>dosBox(DOSL,a,b,"l",x)],["Язык любви",love],["Как ссоритесь",war],["Свидание",date]]));
}
function roomLove(x){
  const h=el("div",{}),P=duoPick(x,(a,b)=>{const v=modePct("love",a,b),F=modeFacts("love",a,b),K=pk({a,b})+"love",n=el("div",{className:"score"},v+"%");n.classList.toggle("bad",v<40);countUp(n,v);
    h.replaceChildren(duoHead(a,b,n),el("p",{className:"bond"},vr(bond(v,"love"),K)),el("p",{className:"mid note"},rare(v)),whyBox("love",a,b),coupleBox(a,b,x),el("div",{className:"facts"},[["var(--acid)","На чём держится",F.hold,1],["var(--pink)","Обо что сломается",F.crack,2],["var(--cyan)","Правило для двоих",F.rule,3]].map(([k,t,s,i])=>el("div",{style:`--k:${k}`},el("b",{},t),el("p",{},vr(s,K+i))))),
      sendRow(x,"Если бы мы были парой",()=>`${who(a)} и ${who(b)} как пара: ${v}%. ${vr(bond(v,"love"),K)}. А вы?`))},"me"),go=P.pop();go();return[...P,h];
}

// ——— особые окна ———
const ordM=(ms,k)=>[...ms].sort((a,b)=>mixOf(k+a.uid)-mixOf(k+b.uid));
// тексты без повторов внутри одного окна
const uniq=()=>{const S=new Set();return(L,k)=>{let i=mixOf(k)%L.length;for(let q=0;q<L.length&&S.has(L[i]);q++)i=(i+1)%L.length;S.add(L[i]);return L[i]}};
function winLie(x){
  const h=el("div",{}),K=x.id+wk()+"lie",M=ordM(x.ms.filter(m=>m!==x.mine),K);let i=0,ok=0;
  const step=()=>{const m=M[i],st=strong(m.z),pick=[0,1,2].map(q=>st[q]),li=mixOf(K+m.uid)%3,F=pick.map((a,q)=>{const r=m.z[a]>0?1:0,L=FACT[2*a+(q===li?1-r:r)];return{t:L[mixOf(K+m.uid+a)%L.length],lie:q===li}}),say=el("p",{className:"ok mid","aria-live":"polite"}),nx=el("div",{className:"row"});let done=false;
    const O=F.map(f=>el("button",{type:"button",className:"opt",onclick:e=>{if(done)return;done=true;if(f.lie){ok++;const r=e.currentTarget.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,12)}O.forEach((b,q)=>b.classList.add(F[q].lie?"yes":"no"));say.textContent=f.lie?"Враньё поймано!":"А это правда. По крайней мере, по характеру.";nx.append(btn("btn main",i<M.length-1?"Следующий человек":"Итог",()=>{i++;i<M.length?step():end()}))}},f.t));
    h.replaceChildren(el("div",{className:"mid knowp"},pic(ent(m)),el("h3",{},who(m))),el("p",{className:"mid"},"Что из этого враньё?"),el("div",{className:"two2"},O),say,nx)};
  const end=()=>h.replaceChildren(el("div",{className:"doscard done"},el("b",{className:"num"},`${ok} из ${M.length}`),el("h3",{},ok===M.length?"Вас не проведёшь":ok*2>=M.length?"Детектор почти исправен":"Вам можно продать мост")),sendRow(x,"Два факта и враньё",()=>`Я ловлю враньё ${ok} из ${M.length}. А ты?`),el("div",{className:"mid"},btn("link","Сначала",()=>{i=ok=0;step()})));
  step();return[h];
}
function winFut(x){
  const u=uniq(),K=x.id+wk()+"fut",Z=polesFor(x.ms,K),T=x.ms.map(m=>[m,u(FUT[Z.get(m)],K+m.uid)]);
  return[el("div",{className:"flips"},T.map(([m,t])=>{const p=el("p",{},"Нажми, чтобы увидеть"),b=el("button",{type:"button",className:"flip",style:`--k:${ent(m).col}`,onclick:()=>{if(b.classList.contains("on"))return;b.classList.add("on");p.textContent=t;const r=b.getBoundingClientRect();burst(r.left+40,r.top+r.height/2,8)}},pic(ent(m)),el("span",{},el("b",{},who(m)),p));return b})),
    sendRow(x,"Через десять лет",()=>{const [m,t]=T[mixOf(K)%T.length];return`Через десять лет ${who(m)}: ${low(t)} А ты?`})];
}
function winIsl(x){
  const K=x.id+wk()+"isl",u=uniq(),Z=polesFor(x.ms,K),R=[...x.ms].map(m=>[sc(m,"C+R+O+")*.7+(mixOf(K+m.uid)%1000)/500,m]).sort((a,b)=>a[0]-b[0]).map(r=>r[1]),out=[],log=el("ol",{className:"tl"}),row=el("div",{className:"islr"}),b=btn("btn main bigbtn","Прошёл первый день",()=>next()),fin=el("div",{});let day=1;
  const draw=()=>row.replaceChildren(...x.ms.map(m=>el("span",{className:out.includes(m)?"gone":""},pic(ent(m)),el("small",{},who(m)))));
  const next=()=>{const m=R[out.length];out.push(m);day+=1+mixOf(K+out.length)%6;log.append(el("li",{},el("time",{},`День ${day}`),el("p",{},el("b",{},who(m)),": ",low(u(ISL[Z.get(m)],K+m.uid)))));draw();
    const left=R.length-out.length;b.firstChild.data=left===2?"Финал":"Что дальше?";if(left===1){const w=R[R.length-1];b.remove();const L=[["C+","Просто спит, пока остальные паникуют."],["R+","Всё это время лодка стояла за кустом."],["O+","Построен дом, баня и расписание чаек."],["W+","Акулы приносят завтрак. Они теперь друзья."],["T+","Остров обежали столько раз, что он сдался."],["I+","Кокосы избрали нового короля."],["H+","Обезьяны смеются до сих пор и не отпускают."],["F+","Остров всё чувствует и отвечает взаимностью."]].sort((p,q)=>sc(w,q[0])-sc(w,p[0]))[0];
      fin.append(el("div",{className:"verdict"},el("img",{src:`ents/big/${ent(w).id}.webp`,alt:""}),el("div",{},el("h3",{},who(w)+" остаётся на острове"),el("p",{},L[1]))),sendRow(x,"Остров",()=>`Сущности попали на остров. Дольше всех там ${who(w)}. Первым рейсом домой: ${who(R[0])}.`));const r=fin.getBoundingClientRect();burst(innerWidth/2,Math.min(innerHeight-120,r.top+60));fin.scrollIntoView({block:"nearest",behavior:RM?"auto":"smooth"})}};
  draw();return[row,log,el("div",{className:"row"},b),fin];
}
const polesOf=ms=>[...Array(2*N).keys()].map(p=>{const i=p>>1,s=p%2?1:-1;return[mean(ms.map(m=>Math.max(0,m.z[i]*s))),p,[...ms].sort((a,b)=>(b.z[i]-a.z[i])*s)[0]]}).sort((a,b)=>b[0]-a[0]);
function winRec(x){
  const K=x.id+wk()+"rec",P=[];for(const p of polesOf(x.ms))if(P.length<5&&!P.some(q=>q[1]>>1===p[1]>>1))P.push(p);const S=P.reduce((s,p)=>s+p[0],0),pc=hundred(P.map(p=>p[0]/S)),nm=p=>ING[p[1]][mixOf(K+p[1])%2];
  return[el("div",{className:"recp"},P.map((p,i)=>el("div",{style:`--k:${ent(p[2]).col};--v:${pc[i]/pc[0]*100}%`},el("b",{},pc[i]+"%"),el("div",{},el("p",{},nm(p)),el("i",{}),el("small",{},`Главный поставщик: ${who(p[2])}`))))),el("div",{className:"sec"},el("h3",{},"Как готовить"),el("ol",{className:"asks"},[...new Set([0,1,3].map(i=>COOK[P[i][1]][0]))].map(t=>el("li",{},t)))),
    sendRow(x,"Рецепт компании",()=>`Рецепт нашей компании: ${P.map((p,i)=>`${pc[i]}% ${nm(p)}`).join(", ")}.`)];
}
function winFilm(x){
  const K=x.id+wk()+"film",u=uniq(),Z=polesFor(x.ms,K),T=polesOf(x.ms).slice(0,4),p=T[mixOf(K)%T.length][1],F=FILM[p],t=F.t[mixOf(K+"t")%F.t.length],C=x.ms.map(m=>[m,u(CAST[Z.get(m)],K+m.uid)]),R=[...CRIT].sort((a,b)=>mixOf(K+a)-mixOf(K+b)).slice(0,3),v=(x.fit.total/10).toFixed(1).replace(".",",");
  return[el("div",{className:"poster"},el("small",{},F.g),el("h3",{},t),el("div",{className:"pcast"},C.slice(0,6).map(([m])=>el("i",{className:"pose",style:`background-image:url(ents/pose/${ent(m).id}.webp)`}))),el("b",{},v+" из 10")),
    el("p",{className:"note"},`Оценка та же, что связь компании: ${x.fit.total}%.`),el("div",{className:"sec"},el("h3",{},"В ролях"),el("div",{className:"chips"},C.map(([m,r])=>el("div",{className:"who"},pic(ent(m)),el("span",{},who(m),el("small",{},r)))))),el("div",{className:"sec"},el("h3",{},"Пишет критика"),R.map(r=>el("p",{className:"quote"},`«${r}»`))),
    sendRow(x,"Фильм про нас",()=>`Про нас сняли фильм «${t}». Жанр: ${low(F.g)}, оценка ${v} из 10. Твоя роль уже внутри.`)];
}
function winCourt(x){
  const K=x.id+wk()+"court",h=el("div",{}),used=new Map(),L=[];
  CASE.map(c=>{const T=ladder(x.ms,c[0]);return{c,m:T[0].m,v:T[0].v+(mixOf(K+c[1])%100)/120}}).sort((a,b)=>b.v-a.v).forEach(r=>{const n=used.get(r.m)||0;if(L.length<6&&n<Math.ceil(6/x.ms.length)){used.set(r.m,n+1);L.push(r)}});let i=0;
  const step=()=>{const {c,m}=L[i],law=x.ms.filter(q=>q!==m).flatMap(q=>LAW.map(l=>[sc(q,l[0])+(mixOf(K+i+l[0]+q.uid)%100)/120,q,l])).sort((a,b)=>b[0]-a[0])[0],res=el("div",{}),yn=el("div",{className:"yn"},btn("btn main","Виновность доказана",()=>end(1)),btn("btn","Оправдать",()=>end(0)));
    const end=g=>{const S=(g?GUILT:FREE)[mixOf(K+i+g)%(g?GUILT:FREE).length];yn.remove();res.append(el("div",{className:"doscard done"},el("h3",{},g?"Приговор":"Свобода"),el("p",{},S)),sendRow(x,"Суд",()=>`Обвиняется ${who(m)}, ${c[1]}. ${g?"Приговор":"Решение"}: ${low(S)}`),el("div",{className:"mid"},btn("link",i<L.length-1?"Следующее дело":"Дела закончились, сначала",()=>{i=(i+1)%L.length;step()})));const r=res.getBoundingClientRect();burst(innerWidth/2,Math.min(innerHeight-100,r.top+40),g?14:20)};
    h.replaceChildren(el("div",{className:"mid knowp"},el("small",{},`Дело ${i+1} из ${L.length}`),pic(ent(m)),el("h3",{},"Обвиняется ",who(m))),el("p",{className:"mid big"},c[1]),el("ul",{className:"wins"},el("li",{},el("b",{},"Улика. "),c[2]),el("li",{},el("b",{},"Ещё улика. "),c[3])),el("p",{className:"lead2"},"Защищает ",el("b",{},who(law[1])),`: «${law[2][1][mixOf(K+i)%2]}»`),yn,res)};
  step();return[h];
}
function winCup(x){
  const h=el("div",{});let g=0;
  const start=()=>{const K=x.id+wk()+"cup"+g,C=CUPS[mixOf(x.id+wk()+"cup")%CUPS.length+0]&&CUPS[(mixOf(x.id+wk()+"cup")+g*7)%CUPS.length];let L=ordM(x.ms,K),no=1;const host=el("div",{className:"cup"}),row=el("div",{className:"row"});h.replaceChildren(el("p",{className:"qday"},C[1]),host,row);
    const round=()=>{const M=[],by=L.length%2?L[L.length-1]:null;for(let i=0;i+1<L.length;i+=2)M.push([L[i],L[i+1]]);const name=L.length===2?"Финал":L.length<=4?"Полуфинал":"Раунд "+no,box=el("div",{className:"rnd"},el("h3",{},name));host.append(box);
      const B=M.map(([a,b])=>{const p=lim(Math.round(100/(1+Math.exp(-(sc(a,C[0])-sc(b,C[0]))*1.1))),5,95),w=mixOf(K+no+a.uid+b.uid)%100<p?a:b,s=(m,v)=>el("span",{},pic(ent(m)),el("b",{},who(m)),el("small",{},v+"%")),e=el("div",{className:"match"},s(a,p),el("em",{},"против"),s(b,100-p));box.append(e);return{a,b,w,e,p}});
      if(by)box.append(el("p",{className:"note"},who(by)+" проходит дальше без боя."));
      row.replaceChildren(btn("btn main bigbtn",M.length>1?"Начать бои":"Начать бой",async()=>{row.replaceChildren();for(const m of B){m.e.classList.add("now");await wait(RM?0:650);if(!h.isConnected)return;m.e.classList.remove("now");m.e.children[m.w===m.a?0:2].classList.add("win");m.e.children[m.w===m.a?2:0].classList.add("lose")}L=[...(by?[by]:[]),...B.map(m=>m.w)];no++;if(L.length>1)round();else win(B[0])}));if(no>1)box.scrollIntoView({block:"nearest",behavior:RM?"auto":"smooth"})};
    const win=f=>{const w=L[0],sh=f.w===f.a?f.p:100-f.p;row.replaceChildren(el("div",{className:"verdict"},el("img",{src:`ents/big/${ent(w).id}.webp`,alt:""}),el("div",{},el("h3",{},who(w)+" берёт кубок"),el("p",{},sh<50?"Вопреки всем ставкам.":"Всё как и ожидалось. Скучно, но честно."))),sendRow(x,"Кубок",()=>`Дисциплина: ${low(C[1])}. Кубок берёт ${who(w)}. Кто против?`),el("div",{className:"mid"},btn("link","Другая дисциплина",()=>{g++;start()})));const r=row.getBoundingClientRect();burst(innerWidth/2,Math.min(innerHeight-120,r.top+60),26);row.scrollIntoView({block:"nearest",behavior:RM?"auto":"smooth"})};
    round()};
  start();return[h];
}
function winLaw(x){
  const K=x.id+wk()+"law",R=RULES.map(r=>{const T=ladder(x.ms,r[0]);return[T[0].v+(mixOf(K+r[1])%100)/120,T[0].m,r[1]]}).sort((a,b)=>b[0]-a[0]),n=new Map(),L=[],cap=Math.ceil(6/x.ms.length);R.forEach(r=>{if(L.length<6&&(n.get(r[1])||0)<cap){n.set(r[1],(n.get(r[1])||0)+1);L.push(r)}});
  const Z=[...RULE0].sort((a,b)=>mixOf(K+a)-mixOf(K+b)),all=[[0,null,Z[0]],...L,[0,null,Z[1]]],st=el("div",{className:"stamp",hidden:true},"Принято единогласно"),b=btn("btn main bigbtn","Принять",()=>{b.parentNode.remove();st.hidden=false;const r=st.getBoundingClientRect();burst(r.left+r.width/2,r.top+20,24)});
  return[el("ol",{className:"laws"},all.map(r=>el("li",{},r[1]?tell(r[2],r[1]):r[2]))),el("div",{className:"row"},b),st,sendRow(x,"Наши правила",()=>{const r=L[mixOf(K)%L.length];return`У нас теперь есть свои законы. Например: «${said(r[2],r[1])}» Остальное внутри.`})];
}
function winDebt(x){
  const K=x.id+wk()+"debt",u=uniq(),A=[];DEBT.forEach(([k,T])=>{x.ms.forEach(a=>x.ms.forEach(b=>{if(a!==b)A.push([sc(a,k)-sc(b,k)*.5+(mixOf(K+k+a.uid+b.uid)%100)/90,a,b,k,T])}))});A.sort((p,q)=>q[0]-p[0]);
  const L=[],P=new Set(),D=new Set(),n=Math.min(8,x.ms.length+2),own=new Map();for(const r of A){const pr=[r[1].uid,r[2].uid].sort().join();if(L.length>=n)break;if(P.has(pr+(x.ms.length>2?"":r[3]))||D.has(r[3])||(own.get(r[1])||0)>1&&x.ms.length>2)continue;P.add(pr+(x.ms.length>2?"":r[3]));D.add(r[3]);own.set(r[1],(own.get(r[1])||0)+1);L.push({a:r[1],b:r[2],n:1+mixOf(K+pr+r[3])%3,t:u(r[4],K+pr)})}
  const S=x.ms.map(m=>[m,L.reduce((s,d)=>s+(d.b===m?d.n:0)-(d.a===m?d.n:0),0)]).sort((p,q)=>q[1]-p[1]),all=L.reduce((s,d)=>s+d.n,0);
  return[el("div",{className:"chips"},L.map(d=>el("div",{className:"who"},el("span",{className:"twop"},pic(ent(d.a)),pic(ent(d.b))),el("span",{},`${who(d.a)} → ${who(d.b)}: ${d.n} кофе`,el("small",{},d.t))))),
    el("div",{className:"sec"},el("h3",{},"Кто в плюсе"),el("div",{className:"sums"},S.map(([m,v])=>el("div",{className:v<0?"neg":""},el("b",{},v>0?"+"+v:v<0?"−"+-v:"0"),el("span",{},who(m),el("small",{},v>0?"ждёт кофе":v<0?"варит кофе":"чистая совесть"))))),el("p",{className:"note"},`Всего ${all} кофе. Плюсы и минусы сходятся, проверено.`)),
    sendRow(x,"Долги",()=>{const d=L[0];return`Бухгалтерия дружбы: ${who(d.a)} → ${who(d.b)}, ${d.n} кофе ${d.t}. Полный список внутри.`})];
}
function winChat(x){
  const h=el("div",{className:"chatw"}),row=el("div",{className:"row"});let g=0,run=0;
  const start=()=>{const my=++run,C=CHATS[(mixOf(x.id+wk()+"chat")+g)%CHATS.length],K=x.id+g+"chat",n=new Map(),L=[];
    C.L.forEach(([k,T],i)=>{const m=[...x.ms].map(q=>[sc(q,k)-(n.get(q)||0)*.8-(L.length&&L[L.length-1].m===q?1.2:0),q]).sort((a,b)=>b[0]-a[0])[0];if(i&&m[0]<-1.1&&L.length>3)return;n.set(m[1],(n.get(m[1])||0)+1);L.push({m:m[1],t:T[mixOf(K+i)%T.length]})});
    const box=el("div",{className:"chat"});h.replaceChildren(el("p",{className:"qday"},C.n),box);let fast=RM;const again=()=>row.replaceChildren(sendRow(x,"Наш чат",()=>`Бот написал наш чат «${C.n}». ${who(L[1].m)}: «${L[1].t}» Похоже?`),el("div",{className:"mid"},btn("link","Другой чат",()=>{g++;start()})));
    row.replaceChildren(el("div",{className:"mid"},btn("link","Показать сразу",()=>{fast=true})));
    (async()=>{for(const l of L){const me=l.m===x.mine,p=el("p",{},"…"),b=el("div",{className:"msg"+(me?" me":""),style:`--k:${ent(l.m).col}`},pic(ent(l.m)),el("div",{},el("b",{},who(l.m)),p));box.append(b);if(!fast)await wait(500);if(!h.isConnected||my!==run)return;p.textContent=l.t;if(!fast){const r=b.getBoundingClientRect();if(r.bottom>innerHeight-70)scrollBy({top:r.bottom-innerHeight+110,behavior:"smooth"});await wait(Math.min(1700,500+l.t.length*22))}if(!h.isConnected||my!==run)return}again()})()};
  start();return[h,row];
}
// улики складываются в характер: виноват тот, кто подходит под все три
function winCrime(x){
  const h=el("div",{}),K0=x.id+wk()+"crime";let g=0,run=0;
  const start=()=>{const my=++run,K=K0+g,A=ordM(x.ms,K)[0],rest=x.ms.filter(m=>m!==A),dist=i=>{const s=A.z[i]>0?1:-1;return Math.min(...rest.map(m=>(A.z[i]-m.z[i])*s))+Math.abs(A.z[i])*.35},I=[...Array(N).keys()].filter(i=>Math.abs(A.z[i])>.35).sort((a,b)=>dist(b)-dist(a)),ax=(I.length>2?I:strong(A.z)).slice(0,3),CL=ax.map(i=>{const L=CLUE[2*i+(A.z[i]>0?1:0)];return L[mixOf(K+i)%L.length]}),off=new Set(),say=el("p",{className:"ok mid","aria-live":"polite"}),list=el("ul",{className:"wins"}),P=el("div",{className:"picks"}),row=el("div",{className:"mid"});let n=1,done=false;
    const clues=()=>list.replaceChildren(...CL.slice(0,n).map((t,i)=>el("li",{},el("b",{},`Улика ${i+1}. `),t)));
    const ask=btn("btn","Ещё улика",()=>{n++;clues();ask.hidden=n>2});
    const draw=()=>P.replaceChildren(...x.ms.map(m=>el("button",{type:"button",className:off.has(m)?"gone":"",style:`--k:${ent(m).col}`,onclick:e=>{if(done||off.has(m))return;if(m!==A){off.add(m);say.textContent=`${who(m)} тут ни при чём. Извинитесь.`;if(n<3){n++;clues();ask.hidden=n>2}return draw()}
      done=true;const q=e.currentTarget.getBoundingClientRect();burst(q.left+q.width/2,q.top+q.height/2,20);const v=off.size;say.textContent="";row.replaceChildren(el("div",{className:"doscard done"},el("h3",{},"Это ",who(A)),el("p",{},v===0?n===1?"С первой улики. Вам в полицию.":"Без единой ошибки. Чистая работа.":v===1?"Одна ошибка. Бывает и у лучших.":"Нашли, когда почти никого не осталось.")),sendRow(x,"Детектив",()=>`${CRIME[(mixOf(K0)+g)%CRIME.length]}. Преступник уже найден: ${who(A)}. Проверь улики.`),btn("link","Новое дело",()=>{g++;start()}))}},pic(ent(m)),el("b",{},who(m)))));
    clues();draw();h.replaceChildren(el("p",{className:"qday"},CRIME[(mixOf(K0)+g)%CRIME.length]+"."),list,el("div",{className:"cent"},ask),el("p",{className:"mid big"},"Кто это сделал?"),P,say,row)};
  start();return[h];
}
function winDuel(x){
  const h=el("div",{}),D=orderQ(x.id+"duel");let g=0;
  const start=()=>{const K=x.id+wk()+"duel"+g,Q=[];let i=0,ok=0;for(const q of D.slice((weekNo()*20+g*20)%(D.length-60))){if(Q.length>6)break;const T=ladder(x.ms,q[0]),a=ordM(x.ms,K+q[1])[0],R=T.filter(t=>t.m!==a).map(t=>[Math.abs(t.v-sc(a,q[0])),t.m]).sort((p,q)=>q[0]-p[0]);if(R[0][0]<.35)continue;const b=R[mixOf(K+q[1])%Math.max(1,Math.ceil(R.length/2))][1];if(Math.abs(sc(a,q[0])-sc(b,q[0]))<.3)continue;Q.push([q[1],a,b,sc(a,q[0])>sc(b,q[0])?a:b])}
    if(!Q.length)return h.replaceChildren(el("p",{className:"big mid"},"Вы слишком похожи, спорить не о чем. Позовите ещё кого-нибудь."));
    const step=()=>{const [t,a,b,w]=Q[i];let done=false;const say=el("p",{className:"ok mid","aria-live":"polite"}),B=[a,b].map(m=>el("button",{type:"button",style:`--k:${ent(m).col}`,onclick:async e=>{if(done)return;done=true;const y=m===w;if(y){ok++;const r=e.currentTarget.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,10)}B.forEach((c,j)=>c.classList.add([a,b][j]===w?"sel":"gone"));say.textContent=y?"Да!":"Нет, "+who(w)+".";await wait(900);if(!h.isConnected)return;i++;i<Q.length?step():end()}},pic(ent(m)),el("b",{},who(m))));
      h.replaceChildren(el("div",{className:"hdots"},Q.map((_,q)=>el("i",{className:q<i?"on":""}))),el("p",{className:"qday"},t+"?"),el("div",{className:"picks two"},B),say)};
    const end=()=>h.replaceChildren(el("div",{className:"doscard done"},el("b",{className:"num"},`${ok} из ${Q.length}`),el("h3",{},ok===Q.length?"Ты видишь их насквозь":ok*2>=Q.length?"Своих ты знаешь":"Они тебя ещё удивят")),sendRow(x,"Кто скорее?",()=>`Я угадываю ${ok} из ${Q.length} про нашу компанию. Побьёшь?`,"Бросить вызов"),el("div",{className:"mid"},btn("link","Ещё раунд",()=>{g++;start()})));
    step()};
  start();return[h];
}
function winHero(x){
  const K=x.id+wk()+"hero",Z=polesFor(x.ms,K),T=x.ms.map(m=>[m,POWER[Z.get(m)]]),nm=SQN[mixOf(K)%SQN.length],foe=FOE[mixOf(K+"f")%FOE.length],v=lim(Math.round(mean(WORK.map(i=>lim((Math.max(...x.ms.map(m=>m.z[i]))+.6)/2.2,0,1)))*100),7,97),bst=ladder(x.ms,"A+C+")[0].m,wst=ladder(x.ms,"O-R-")[0].m;
  return[el("p",{className:"qday"},nm),el("div",{className:"facts"},T.map(([m,p])=>el("div",{style:`--k:${ent(m).col}`},el("b",{},who(m)),el("p",{},cap1(p[0])+"."),el("p",{className:"note"},"Слабость: "+p[1]+".")))),
    el("div",{className:"doscard done"},el("small",{},"Главный злодей: "+foe),el("b",{className:"num"},v+"%"),el("p",{},`Столько шансов победить. ${who(bst)} летит впереди. ${who(wst)} забывает, где вы припарковали самолёт.`)),el("p",{className:"note"},"Не хватает суперсилы? Позовите того, у кого она есть."),
    sendRow(x,"Суперкоманда",()=>{const [m,p]=T[mixOf(K)%T.length];return`Мы теперь «${nm}». ${who(m)}: ${p[0]}. А какая сила у тебя?`})];
}
function winSchool(x){
  const K=x.id+wk()+"sch",C=[...CLASSES].sort((a,b)=>mixOf(K+a.n)-mixOf(K+b.n)).slice(0,6),gr=(m,c)=>{const v=sc(m,c.k);return v>.75?5:v>.05?4:v>-.8?3:2},R=x.ms.map(m=>{const G=C.map(c=>gr(m,c)),S=C.map((c,i)=>[sc(m,c.k),c]).sort((a,b)=>b[0]-a[0]);return{m,G,a:mean(G),up:S[0][1],dn:S[S.length-1][1]}}).sort((a,b)=>b.a-a.a),f=v=>v.toFixed(1).replace(".",","),t=el("div",{className:"flips"});
  t.append(...R.map((r,i)=>el("details",{style:`--k:${ent(r.m).col}`,open:i===0},el("summary",{},pic(ent(r.m)),el("span",{},who(r.m),el("small",{},`средний балл ${f(r.a)}`))),el("div",{},el("div",{className:"marks"},C.map((c,j)=>el("p",{className:"g"+r.G[j]},el("span",{},c.n),el("b",{},String(r.G[j]))))),el("p",{className:"quote"},`${r.up.n}: ${r.up.g}.`),r.dn!==r.up?el("p",{className:"quote"},`${r.dn.n}: ${r.dn.b}.`):null))));
  return[el("p",{className:"lead2"},"Средний балл класса: ",el("b",{},f(mean(R.map(r=>r.a)))),". Родителей вызывают: ",el("b",{},who(R[R.length-1].m)),"."),t,sendRow(x,"Школа",()=>`Средний балл нашего класса ${f(mean(R.map(r=>r.a)))}. Лучший дневник: ${who(R[0].m)}. Родителей вызывают: ${who(R[R.length-1].m)}.`)];
}
const cap1=t=>t[0].toUpperCase()+t.slice(1);
const WINS={
  crime:{t:"Детектив",d:"Кто-то из вас это сделал. Найди по уликам",go:winCrime},
  duel:{t:"Кто скорее?",d:"Семь быстрых выборов. Угадай всех",go:winDuel},
  hero:{t:"Супер\u00adкоманда",d:"Силы, слабости и главный злодей",go:winHero},
  sch:{t:"Школа",d:"Дневники, оценки и вызов родителей",go:winSchool},
  lie:{t:"Два факта и враньё",d:"Про каждого. Поймай, где бот врёт",go:winLie},
  fut:{t:"Через десять лет",d:"Кем вы все станете",go:winFut},
  isl:{t:"Остров",d:"Кто останется, а кто уплывёт первым",go:winIsl},
  rec:{t:"Рецепт компании",d:"Из чего вы состоите, до процента",go:winRec},
  film:{t:"Фильм про вас",d:"Жанр, роли и злые критики",go:winFilm},
  court:{t:"Суд",d:"Шесть дел. Приговор за тобой",go:winCourt},
  cup:{t:"Кубок компании",d:"Турнир в очень странном спорте",go:winCup},
  law:{t:"Ваши законы",d:"Правила, которые давно пора принять",go:winLaw},
  debt:{t:"Кто кому должен",d:"Бухгалтерия дружбы в чашках кофе",go:winDebt},
  chat:{t:"Ваш чат",d:"Что вы напишете друг другу",go:winChat}
};
// у компании свой порядок окон; каждую неделю окна сдвигаются, а с людьми их становится больше
// сколько людей и что из-за них открывается: число окон и добавка к ним
const LEVELS=[[2,3,"двор, досье на двоих и окно для пар"],[4,4,""],[6,5,"афиша со всеми вами"],[8,6,""],[10,8,"салют во дворе"]];
function winsOf(id,n){
  const K=Object.keys(WINS).sort((a,b)=>mixOf(id+"~win~"+a)-mixOf(id+"~win~"+b)),o=weekNo()*3,at=c=>K[(o+c)%K.length],have=LEVELS.filter(l=>n>=l[0]).reduce((s,l)=>l[1],0),up=LEVELS.find(l=>n<l[0]);
  return{on:[...Array(have)].map((_,i)=>at(i)),next:up&&{n:up[0],w:[...Array(up[1]-have)].map((_,i)=>at(have+i)),plus:up[2]}};
}
// карточка внизу окон: что откроется, когда придёт ещё кто-то
function levelCard(id,n,call){
  const X=winsOf(id,n).next,k=X&&X.n-n,pips=el("ol",{className:"pips","aria-hidden":"true"},LEVELS.map(l=>el("li",{className:n>=l[0]?"on":X&&X.n===l[0]?"up":""},String(l[0]))));
  if(!X)return el("div",{className:"door wide lockd"},ico("hero"),el("span",{},el("b",{},"Открыто всё"),el("small",{},"Вас десять. Больше окон уже ни у кого нет.")),pips);
  const w=X.w.length>2?"три окна":X.w.map(q=>`«${WINS[q].t}»`).join(" и ");
  return el("button",{type:"button",className:"door wide lockd",onclick:call},ico("lock"),el("span",{},el("b",{},`Откроется, когда вас будет ${X.n}`),el("small",{},`${w[0].toUpperCase()+w.slice(1)}${X.plus?", а ещё "+X.plus:""}. ${n<2?"Пока здесь только ты.":`Сейчас вас ${n}, ${plural(k,"нужен","нужно","нужно")} ещё ${k}.`} Позвать?`)),pips);
}
Object.entries(WINS).forEach(([k,w])=>ROOMS["w-"+k]={t:w.t,s:w.d+".",go:x=>{mem.set("aew_wins",{...mem.get("aew_wins",{}),[k]:1});return w.go(x)}});
Object.assign(ROOMS,{dos:{t:"Досье на двоих",s:"Бот рассказывает, что между вами уже было. Проверь, угадал ли.",go:roomDos},love:{t:"Если это любовь",s:"Для настоящих пар и для тех, кому просто интересно.",go:roomLove},know:{t:"Кто кого знает",go:roomKnow},mem:{t:"Память компании",go:roomMem},drift:{t:"Кто кого меняет",go:roomDrift},eve:{bare:1,go:roomEve},more:{t:"Ещё о вас",go:roomMore}});
Object.assign(TI,{love:'<path d="M16 27S4 19.500 4 11.500A6 6 0 0 1 16 9a6 6 0 0 1 12 2.500C28 19.500 16 27 16 27z"/>',dos:'<path d="M4 7h9l3 3h12v16H4z"/><circle cx="15" cy="17" r="3.500"/><path d="M17.600 19.600L21 23"/>',know:'<circle cx="16" cy="11" r="6"/><path d="M5 28a11 9 0 0 1 22 0M14 10.500a2 2 0 1 1 2 2"/>',
  lie:'<path d="M5 6h22v13H15l-6 6v-6H5z"/><path d="M12 9.500l8 6M20 9.500l-8 6"/>',fut:'<circle cx="16" cy="13" r="9"/><path d="M9 26h14M12 22l-3 4M20 22l3 4M12.500 12a4 4 0 0 1 4-3.500"/>',isl:'<path d="M4 26c4-5 20-5 24 0zM16 22c0-6 1-9 3-12M19 10c-4-3-8-2-9 1M19 10c1-4 5-5 8-3M19 10c4 0 6 2 6 5"/>',rec:'<path d="M5 13h22v5a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9zM11 9c0-2 2-2 2-4M18 9c0-2 2-2 2-4"/>',film:'<path d="M4 8h24v17H4zM4 13h24M10 8l-2 5M17 8l-2 5M24 8l-2 5"/>',court:'<path d="M16 5v21M9 27h14M6 9h20M6 9l-3 9h6zM26 9l-3 9h6z"/>',cup:'<path d="M9 5h14v8a7 7 0 0 1-14 0zM16 20v5M10 27h12M9 8H4c0 4 2 6 5.500 6.500M23 8h5c0 4-2 6-5.500 6.500"/>',law:'<path d="M8 4h16v24H8zM12 10h8M12 15h8M12 20h5"/>',debt:'<path d="M6 10h16v9a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM22 12h3a3 3 0 0 1 0 7h-3M11 3v3M16 3v3"/>',chat:'<path d="M3 5h17v12H10l-4 4v-4H3zM23 11h6v12h-3v4l-4-4h-9v-3"/>',crime:'<circle cx="14" cy="14" r="9"/><path d="M21 21l7 7M10.500 13a4 4 0 0 1 4-3"/>',duel:'<path d="M17 3L7 18h8l-1 11 11-16h-8z"/>',hero:'<path d="M16 4l11 4v8c0 7-5 11-11 13C10 27 5 23 5 16V8z"/><path d="M16 10l1.800 4h4.200l-3.300 2.700 1.200 4.300-3.900-2.500-3.900 2.500 1.200-4.300L10 14h4.200z"/>',sch:'<path d="M2 12l14-7 14 7-14 7zM8 15v7c4 4 12 4 16 0v-7M28 13v9"/>',
  mem:'<path d="M6 5h16a4 4 0 0 1 4 4v18H10a4 4 0 0 1-4-4zM6 23a4 4 0 0 1 4-4h16M12 11h8"/>',drift:'<circle cx="10" cy="16" r="6"/><circle cx="22" cy="16" r="6"/><path d="M16 11v10M4 6h7M8 3l3 3-3 3M28 26h-7M24 23l-3 3 3 3"/>',eve:'<path d="M5 27h22M8 27V13l8-7 8 7v14M13 27v-7h6v7"/><path d="M25 4v5M22.500 6.500h5"/>',more:'<circle cx="7" cy="16" r="2.500"/><circle cx="16" cy="16" r="2.500"/><circle cx="25" cy="16" r="2.500"/>',
  lock:'<path d="M7 14h18v13H7zM11 14v-4a5 5 0 0 1 10 0v4M16 19v3"/>'});

// ——— двери компании: пять главных дел, остальное за дверью «Ещё» ———
const doorTo=(id,k,t,s,cls="",mark,ic=k)=>el("button",{type:"button",className:"door "+cls,onclick:()=>openRoom(id,k)},ico(ic),el("span",{},el("b",{},t),el("small",{},s)),mark?el("em",{},mark):null);
const oddWide=L=>{if(L.length%2)L[L.length-1].classList.add("wide");return L};
function hub(x){
  const {id,ms,mine}=x,bar=el("div",{className:"newsl"}),fire=el("div",{}),grid=el("div",{className:"doors"}),n=ms.length,ex=ideas(ms)[1];
  const draw=P=>{
    const S=Know.sets(P,ms).filter(r=>r.m!==mine),todo=S.filter(r=>{const q=Know.cached(r.id);return q&&!Know.mineOf(q)}),given=mine&&Know.sets(P,ms).some(r=>r.m===mine),l=Eve.live(P),D=mine&&Drift.of(mine,P,ms),t=D&&D.L[0];
    bar.replaceChildren(...newsBox(x,P));fire.replaceChildren(Fire.strip(id,Fire.of(P,ms)));
    grid.replaceChildren(
      doorTo(id,"know","Кто кого знает",todo.length?`${who(todo[0].m)} ждёт: угадаешь ответы?`:given?"Таблица: кто из вас внимательный друг":"Ответь о себе, а друзья угадают","wide main2 cyan",todo.length?"Угадать":given?"":"Начать"),
      doorTo(id,"pick","Спроси о вас",`«${ex}?»`,"acid",null,"ask"),
      Mood.door(),
      doorTo(id,"ties",n>2?"Кто с кем":"Вы вдвоём",n>2?"Кто кого бесит, а кто не разлей вода":"Друзья, пара, соседи или работа","vio"),
      doorTo(id,"drift","Кто кого меняет",t?`${who(t.f)} добавляет тебе ${Drift.say(t.fx[0])}`:"Сущности растут, когда вы вместе","pink"),
      doorTo(id,"more","Ещё о вас",n>1?"Досье, прогноз, суд, остров и всё остальное":"","wide slim"));
  };
  draw(Play.get(id));Play.load(id).then(async P=>{await Know.loadAll(P,ms);if(grid.isConnected)draw(P)}).catch(()=>{});
  // пока страница открыта, следим, не начал ли кто-то вечер и нет ли новостей
  const tick=async()=>{if(!grid.isConnected)return;if(!document.hidden&&!document.querySelector(".modal,.v3"))try{const s=JSON.stringify(Play.get(id)),P=await Play.load(id);if(grid.isConnected&&JSON.stringify(P)!==s){await Know.loadAll(P,ms);draw(P)}}catch(e){}setTimeout(tick,12e3+Math.random()*3e3)};if(mine)setTimeout(tick,12e3);
  return[bar,fire,grid];
}
// всё, что раньше стояло на странице компании, теперь здесь
function roomMore(x){
  const {id,ms,mine}=x,n=ms.length,W=winsOf(id,n),seen=mem.get("aew_wins",{}),h=(t,s)=>el("h3",{className:"doorh"},t,s?el("small",{},s):null),act=(cls,ic,t,s,on)=>el("button",{type:"button",className:"door "+cls,onclick:on},ico(ic),el("span",{},el("b",{},t),el("small",{},s)));
  return[el("div",{className:"doors"},
    h("Только у вас","В других компаниях окна другие. В понедельник сменятся."),
    ...oddWide(W.on.map((k,i)=>doorTo(id,"w-"+k,WINS[k].t,WINS[k].d,"spec "+["gold","pink","cyan","vio"][i%4],seen[k]?null:"Впервые",k))),
    n<x.size||n>9?levelCard(id,n,n<x.size?x.call:undefined):null,
    h("На двоих"),doorTo(id,"dos","Досье","Что между вами было. Бот уже знает","acid"),doorTo(id,"love","Если это любовь","История, ссоры, свидания","pink"),
    h("Про всех"),...oddWide([doorTo(id,"sky","Прогноз на день","Кто поругается, кто всех спасёт","cyan"),doorTo(id,"scen","Если вместе",`${x.box.best.S.n}: ${x.box.best.p}%`,"gold"),doorTo(id,"who","Кто есть кто","Кто проспит, а кто платит","vio"),n>5?act("pink","film","Афиша","Все вы на одной картинке",()=>picSheet("Афиша компании",()=>posterBlob(id,ms,x.fit),"nasha-kompaniya.jpg","Все сущности компании на одной картинке")):null,mine?act("cyan","eye","Каким тебя видят","Друг опишет тебя за минуту",openMirror):null].filter(Boolean))),x.out];
}
// ——— кто ты в разных компаниях ———
function meEverywhere(){
  const used=new Set(),L=Team.list().map(id=>{const ms=Team.cached(id),me=ms.find(m=>m.uid===Team.me(id));if(!me||ms.length<2)return null;const g=view.group;view.group=id;const f=groupFit(ms),Q=whoCards(ms).flat().filter(q=>q.m===me).sort((a,b)=>b.gap-a.gap);view.group=g;const w=Q.find(q=>!used.has(q.q))||Q[0];if(w)used.add(w.q);const mine=f.pairs.filter(p=>p.a===me||p.b===me),ot=p=>who(p.a===me?p.b:p.a),r=f.roles.find(r=>r[1]===me);return{id,w,r:r[0],up:mine[0],dn:mine[mine.length-1],ot,avg:Math.round(mean(mine.map(p=>p.total)))}}).filter(Boolean);
  if(L.length<2)return null;const best=[...L].sort((a,b)=>b.avg-a.avg)[0];
  return el("div",{className:"sec"},el("h3",{},"Кто ты в каждой"),el("div",{className:"facts"},L.map(c=>el("div",{style:`--k:${c===best?"var(--acid)":"var(--cyan)"}`},el("b",{},`${Team.label(c.id)}: ${low(c.r[0])}`),c.w?el("p",{},el("b",{},`«${c.w.q}?»`)," Здесь это ты."):null,el("p",{},`Тебе с ними в среднем ${c.avg}%. Ближе всех ${c.ot(c.up)}, ${c.up.total}%.${c.dn!==c.up?` Труднее всего: ${c.ot(c.dn)}, ${c.dn.total}%.`:""}`)))),el("p",{className:"lead2"},"Легче всего тебе здесь: ",el("b",{},Team.label(best.id)),`. Сущность одна, но рядом с другими людьми в тебе заметно другое. Собери ещё компанию и проверь.`));
}
// ——— гайд: восемь картинок и по одной мысли на каждой ———
const sil=i=>el("i",{className:"sil",style:`background-position:${i%7/6*100}% ${(i/7|0)/5*100}%`});
const GUIDE=[
 ["Ответь на 20 ситуаций","Обычная жизнь, около четырёх минут. Вопрос не про тебя? Поменяй его.",()=>[el("div",{className:"gegg2"},eggSvg()),el("div",{className:"gq"},"Друг опоздал на час. Ты…"),el("div",{className:"ga a1"},"Злишься молча"),el("div",{className:"ga a2"},"Уже ешь один")]],
 ["Из яйца появится твоя сущность","Их 42, и одна очень похожа на тебя. Её можно крутить в 3D.",()=>[el("div",{className:"gbig"},sil(9)),el("div",{className:"gray"}),el("b",{className:"gpct"},"91%")]],
 ["Сравни себя с другом","Как друзья, пара, соседи и коллеги. Бот скажет честно, даже если всё плохо.",()=>[el("div",{className:"gtwo"},sil(3),el("b",{},"34%"),sil(23)),el("div",{className:"gmodes"},["Друзья","Пара","Соседи","Работа"].map(t=>el("span",{},t)))]],
 ["Проверь, кто тебя знает","Ответь на десять вопросов о себе. Друзья угадывают без теста, а ты видишь таблицу.",()=>[el("div",{className:"gsee"},sil(11)),el("div",{className:"gq"},"Последний кусок пиццы?"),el("div",{className:"ga a1"},"Беру"),el("div",{className:"ga a2"},"Жду, пока отвернутся")]],
 ["Собери компанию до десяти человек","Одна карточка в чат, и сущности заживут в одном дворе. Чем больше вас, тем больше окон.",()=>[el("div",{className:"gyard"},[1,12,18,30].map(sil),el("i",{className:"plus"},"+"))]],
 ["Спроси что угодно о вас","Кто моет посуду? Кто сбежит со свадьбы? Сначала ответят друзья, потом бот.",()=>[el("div",{className:"grace"},[5,16,27].map(i=>el("div",{},sil(i)))),el("b",{className:"gsay"},"Посуду моет…")]],
 ["Сыграйте вечер","Все рядом или в звонке, каждый со своего телефона. Десять раундов, семь минут, один победитель.",()=>[el("div",{className:"gwin gphones"},[7,21,33].map(i=>el("i",{},sil(i)))),el("b",{className:"gsay"},"«Кот-начальник»")]],
 ["Друзья тебя меняют","Чем больше вы делаете вместе, тем сильнее сдвигаются черты. Основа остаётся твоей.",()=>[el("div",{className:"gbig still"},sil(9)),el("div",{className:"gorb"},[3,23,30].map(i=>el("span",{},sil(i)))),el("b",{className:"gsay"},"+6 чувства юмора")]]
];
function openGuide(at=0){
  let i=typeof at==="number"?at:0;const art=el("div",{className:"gart"}),h=el("h3",{}),p=el("p",{}),dots=el("div",{className:"gdots"},GUIDE.map((g,k)=>el("button",{type:"button","aria-label":`Шаг ${k+1}: ${g[0]}`,onclick:()=>{i=k;draw()}}))),prev=btn("btn","Назад",()=>{i--;draw()}),next=btn("btn main","Дальше",()=>{if(i<GUIDE.length-1){i++;draw()}else fin()});
  const w=sheet("Что тут можно делать",el("div",{className:"guide"},art,dots,h,p,el("div",{className:"gnav"},prev,next),el("div",{className:"mid"},btn("link","Как считает тест",()=>{w.close();openHow()}))));if(!w)return;
  const fin=()=>{w.close();Run.leave();Crew.play()};
  function draw(){const g=GUIDE[i];art.replaceChildren(...g[2]());art.dataset.n=i;h.textContent=g[0];p.textContent=g[1];prev.disabled=!i;next.textContent=i<GUIDE.length-1?"Дальше":"Играть с друзьями";[...dots.children].forEach((d,k)=>d.setAttribute("aria-current",k===i))}
  let sx=null;art.addEventListener("pointerdown",e=>sx=e.clientX);art.addEventListener("pointerup",e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;if(Math.abs(d)>36){i=lim(i+(d<0?1:-1),0,GUIDE.length-1);draw()}else if(i<GUIDE.length-1){i++;draw()}});
  draw();next.focus({preventScroll:true});
}
// сразу после теста: что нажать дальше
function nextBox(c,p,z,out){
  const step=(n,t,s,cls,on)=>el("button",{type:"button",className:"next "+cls,onclick:on},el("i",{},n),el("span",{},el("b",{},t),el("small",{},s)));
  return el("div",{className:"nexts"},el("h3",{className:"mid"},"Самое весёлое впереди. Что дальше?"),
    step("1","Проверь, кто тебя знает","Десять вопросов о себе, а друзья угадывают","acid",()=>openKnow(null)),
    step("2","Собери компанию","Одна карточка в чат, и сущности друзей заживут в твоём дворе","pink",()=>{$("joinsec").scrollIntoView({behavior:RM?"auto":"smooth",block:"center"});setTimeout(()=>$("nick").focus({preventScroll:true}),RM?0:450)}),
    step("3","Сравнись с одним человеком","Друзья, пара, соседи или работа: кто вы друг другу","cyan",()=>shareMe(c,p,z,out)));
}

// ——— каким тебя видят друзья: друг описывает тебя двенадцатью парами, бот сравнивает это с тестом ———
const LOOK=[["Сначала думает","Сразу делает"],["Режет правду","Говорит мягко"],["Живёт своей жизнью","Всегда со своими"],["Хватает того, что есть","Всегда хочет большего"],["Решает сердцем","Решает головой"],["Оживает в компании","Отдыхает в тишине"],["В делах весёлый хаос","Всё по полочкам"],["Говорит всерьёз","Шутит без остановки"],["Часто бывает грустно","Почти всегда в хорошем настроении"],["Волнуется заранее","Спокойствие в любой буре"],["Твёрдо стоит на земле","Витает в облаках"],["Слова отскакивают","Чувствует каждую мелочь"]];
const SEEN=[["Тебе кажется, что ты медлишь, а друзья видят ракету.","Тебе кажется, что ты летишь, а друзья видят, как ты сначала думаешь."],
 ["Друзья считают тебя мягче, чем ты о себе думаешь.","Твоя прямота слышна громче, чем тебе кажется."],
 ["Друзья чувствуют, что ты рядом, даже когда тебе кажется, что ты далеко.","Друзьям кажется, что ты держишься дальше, чем есть на самом деле. Напиши им."],
 ["Друзья видят в тебе больше амбиций, чем ты признаёшь.","Друзья не догадываются, как много ты хочешь."],
 ["Снаружи кажется, что у тебя всё просчитано. Ты знаешь, что нет.","Друзья думают, что ты решаешь сердцем. Расчёт ты прячешь хорошо."],
 ["Друзья заметили, что тишина тебе нужнее, чем ты говоришь.","Для друзей ты душа компании. Как ты потом отдыхаешь, они не видят."],
 ["Со стороны у тебя порядок. Где лежит хаос, знаешь только ты.","Тебе кажется, что всё под контролем. Друзья видели твой стол."],
 ["Друзья запоминают твои шутки лучше, чем ты.","Ты шутишь чаще, чем до них доходит. Или шутишь про себя."],
 ["Друзья видят тебя светлее, чем бывает внутри. Может, стоит рассказать об этом кому-то одному.","Друзьям кажется, что тебе грустнее, чем на самом деле. Возможно, у тебя просто такое лицо."],
 ["Снаружи ты само спокойствие. Как внутри трясёт, знаешь только ты.","Друзья замечают твоё волнение раньше, чем ты."],
 ["Друзья считают, что ты чаще в облаках, чем на земле.","О твоих внутренних мирах друзья пока не знают."],
 ["Друзья видят, как много ты замечаешь, даже когда молчишь.","Друзья думают, что тебя трудно задеть. Они ошибаются."]];
const Mirror=(()=>{
  const MAX=12,key=id=>"aew_mir_"+id,cached=id=>mem.get(key(id),[]),{safe}=Cloud;
  const own=()=>{const m=mem.get("aew_mirror",null);return m&&Team.okId(m.id)?m.id:null};
  const myId=()=>{let id=own();if(!id){id=Team.newId();mem.set("aew_mirror",{id,ts:Date.now()})}return id};
  const slots=async id=>{const o=await safe(()=>Cloud.looks(id));return[...Array(MAX)].map((_,i)=>o["s"+(i+1)]||null)};
  async function read(id){const L=(await slots(id)).filter(Boolean).map(Team.unT);mem.set(key(id),L);return L}
  // место в списке: его номер или 0, если все двенадцать заняты
  async function send(id,z){
    const v=Team.hexT(z);
    for(let a=0;a<MAX;a++){const L=await slots(id),s=L.indexOf(null)+1;if(!s)return 0;if(await safe(()=>Cloud.look(id,s,v)))return s}
    return 0;
  }
  return{MAX,own,myId,cached,read,send,link:(id,l,n)=>`${BASE}w.html?w=${id}&e=${l.id}&k=${hexZ(l.z)}${n?"#n="+encodeURIComponent(n):""}`};
})();
const apart=(a,b)=>{const u=unit(a),v=unit(b);return{u,v,d:u.map((x,i)=>v[i]-x),p:pctOf(dot(u,v)),ord:[...Array(N).keys()].sort((i,j)=>Math.abs(v[j]-u[j])-Math.abs(v[i]-u[i]))}};
// фраза о расхождении: взгляды противоположны, друзья видят больше или друзья не замечают
const gapSay=(i,u,v)=>{const pole=x=>TRAITS[i][x>0?2:1];return u*v<0&&Math.abs(u)>=.12&&Math.abs(v)>=.12?SEEN[i][v>u?0:1]:Math.abs(v)>Math.abs(u)?`Друзья видят: ${pole(v)}. ${Math.abs(u)<.12?"Ты этого в себе почти не замечаешь.":"Сильнее, чем кажется тебе."}`:`Ты знаешь за собой: ${pole(u)}. Друзьям это почти не видно.`};
const faceOff=(a,la,b,lb,same)=>el("div",{className:"versus face",style:`--k:${a.col}`},...[[a,la],[b,lb]].map(([c,t])=>el("button",{type:"button",className:"side",style:`--k:${c.col}`,onclick:()=>open3D(c,a===b?[a]:[a,b])},el("small",{},t),el("img",{src:`ents/big/${c.id}.webp`,alt:"",width:720,height:720}),el("b",{},c.n))),el("i",{"aria-hidden":"true"},same?"=":"≠"));
const twoRows=(m,ix)=>el("div",{className:"traits"},ix.map(i=>traitRow(i,pos(m.u[i]*78),pos(m.v[i]*78),"")));

// страница владельца: собираем ответы и показываем взгляд со стороны
function openMirror(){
  const l=myLast();if(!l){toast("Сначала твоя сущность, потом взгляд друзей.");return startQuiz(true)}
  Run.clear();session={got:[]};const id=Mirror.myId(),me=byId(l.id);nav("?w="+id);view={mirror:id};root.style.setProperty("--c",me.col);
  const host=el("div",{className:"page"});show("page",host);Scene.to(.3);
  const alive=()=>host.isConnected&&view.mirror===id;
  const draw=rs=>{
    const n=rs.length,out=el("p",{className:"ok mid","aria-live":"polite"});
    const ask=()=>askNick("Друг откроет ссылку и увидит: «Имя хочет увидеть себя со стороны».",nm=>share({title:"Каким ты меня видишь?",text:"Опиши меня за минуту: двенадцать пар, просто выбирай, что ближе. А бот покажет, кого ты во мне видишь.",url:Mirror.link(id,l,nm)},out));
    const row=el("div",{className:"row"},btn("btn main",n?"Спросить ещё друзей":"Спросить друзей",ask)),foot=el("div",{className:"foot",style:"margin-top:26px"},btn("link","Моя сущность",mineView),btn("link","На главную",home));
    if(!n)return host.replaceChildren(panel(el("h1",{className:"mid ask"},"Каким тебя видят друзья"),
      el("div",{className:"versus",style:`--k:${me.col}`},el("div",{className:"side"},el("img",{src:`ents/big/${me.id}.webp`,alt:"",width:720,height:720}),el("b",{},me.n),el("small",{},"Ты о себе")),el("i",{"aria-hidden":"true"},"?"),el("div",{className:"side you"},el("span",{className:"egg-in"},eggSvg()),el("b",{},"?"),el("small",{},"Друзья о тебе"))),
      el("p",{className:"mid big"},"Отправь другу вопросы. Он за минуту опишет тебя, и ты увидишь, кого он в тебе видит."),row,out,
      el("p",{className:"note mid gapt"},"Ответы приходят без имён, но если ответит один человек, догадаться нетрудно. Страница обновится сама."),foot));
    const avg=l.z.map((_,i)=>rs.reduce((s,r)=>s+r[i],0)/n),seen=rankOf(avg)[0].c,m=apart(l.z,avg),same=seen===me,votes=new Map();
    rs.forEach(r=>{const c=rankOf(r)[0].c;votes.set(c,(votes.get(c)||0)+1)});
    const gap=m.ord.filter(i=>Math.abs(m.d[i])>.14).slice(0,3),near=[...Array(N).keys()].filter(i=>m.u[i]*m.v[i]>.03&&!gap.includes(i)).sort((a,b)=>m.u[b]*m.v[b]-m.u[a]*m.v[a]).slice(0,2);
    const split=n>1?[...Array(N).keys()].map(i=>[Math.min(rs.filter(r=>r[i]>.5).length,rs.filter(r=>r[i]<-.5).length),i]).sort((a,b)=>b[0]-a[0])[0]:[0];
    host.replaceChildren(panel(el("p",{className:"mid note"},`Тебя описали: ${n} ${plural(n,"человек","человека","человек")}`),
      el("h1",{className:"mid ask"},same?"Друзья видят тебя так же":"Друзья видят тебя иначе"),faceOff(me,"Ты о себе",seen,"Друзья о тебе",same),
      el("p",{className:"mid big"},`Взгляды совпали на ${m.p}%.`,same?" Ты и правда такой человек, каким себя знаешь.":""),el("p",{className:"mid"},seen.d),row,out,
      gap.length?el("div",{className:"sec"},el("h3",{},"Где вы видите разное"),el("div",{className:"seen"},gap.map(i=>el("p",{},el("b",{},TRAITS[i][0]+". "),gapSay(i,m.u[i],m.v[i])))),legend("ты о себе","друзья"),twoRows(m,gap)):null,
      near.length?el("div",{className:"sec"},el("h3",{},"В чём все согласны"),el("p",{},near.map(i=>`${TRAITS[i][0]}: ${TRAITS[i][m.u[i]>0?2:1]}`).join(". ")+".")):null,
      n>1?el("div",{className:"sec"},el("h3",{},"Кого в тебе видят"),el("div",{className:"chips"},[...votes].sort((a,b)=>b[1]-a[1]).map(([c,k])=>el("button",{type:"button",className:"who",onclick:()=>open3D(c,[...votes.keys()])},pic(c),el("span",{},c.n,el("small",{},`${k} ${plural(k,"голос","голоса","голосов")}`))))),split[0]?el("p",{style:"margin-top:14px"},el("b",{},"О чём спорят. "),`Одни видят «${low(LOOK[split[1]][0])}», другие «${low(LOOK[split[1]][1])}».`):null):null,
      el("p",{className:"note",style:"margin-top:22px"},n<3?"Чем больше ответов, тем точнее взгляд со стороны. Трёх уже хватает.":n>=Mirror.MAX?"Собрано двенадцать ответов, больше ссылка не принимает.":"Ответы приходят без имён."),foot));
  };
  let have=Mirror.cached(id);draw(have);
  const poll=async first=>{
    if(!first)await wait(11e3+Math.random()*3e3);if(!alive())return;
    if(first||!document.hidden&&!document.querySelector(".v3,.modal"))try{const rs=await Mirror.read(id);if(!alive())return;if(rs.length>have.length){const y=scrollY,had=have.length;have=rs;draw(rs);scrollTo(0,had?y:0);if(!first)toast("Пришёл новый ответ о тебе.")}}catch(e){}
    if(have.length<Mirror.MAX)poll();
  };
  poll(true);
}

// страница друга: двенадцать пар и самое заметное
function lookView(id,c,z,name){
  const who=name||"Твой друг",was=mem.get("aew_looked",{})[id];view={};root.style.setProperty("--c",c?c.col:"#ff4c9a");
  if(was)return lookDone(id,c,z,name,was);
  const host=el("div",{className:"page look"}),a=Array(N).fill(null);show("page",host);Scene.to(.12,true);
  const put=(...k)=>{host.replaceChildren(panel(...k));scrollTo(0,0)};
  const intro=()=>put(el("h1",{className:"mid ask"},`${who} хочет увидеть себя со стороны`),el("div",{className:"eggwrap"},eggSvg()),el("p",{className:"mid big"},"Двенадцать пар. В каждой выбери, что ближе к этому человеку. Это меньше минуты."),
    el("div",{className:"row"},btn("btn main","Начать",()=>step(0))),el("p",{className:"note mid gapt"},"Ответы придут без твоего имени. В конце увидишь, кого ты описываешь."));
  const step=k=>{
    if(k>=N)return most();let busy=false;
    const pick=v=>e=>{if(busy)return;busy=true;a[k]=v;e.currentTarget.classList.add("picked");setTimeout(()=>{if(host.isConnected)step(k+1)},RM?0:210)},o=(t,v)=>el("button",{type:"button",className:"opt"+(a[k]===v?" was":""),onclick:pick(v)},t);
    put(el("div",{className:"lookbar",role:"img","aria-label":`${k+1} из ${N}`},LOOK.map((_,i)=>el("i",{className:i<k?"was":i===k?"now":""}))),el("h2",{className:"mid"},`${who}: что ближе?`),
      el("div",{className:"duel"},o(LOOK[k][0],-1),el("i",{},"или"),o(LOOK[k][1],1)),o("И так, и так",0),el("div",{className:"mid"},btn("link","Назад",()=>k?step(k-1):intro())));
  };
  const most=()=>{
    const ix=a.map((v,i)=>v?i:-1).filter(i=>i>=0),top=new Set();
    if(ix.length<3)return put(el("h2",{className:"mid"},"Портрет вышел слишком ровным"),el("p",{className:"mid big"},"Почти везде «и так, и так». Выбери хотя бы три пары точнее, и человек проявится."),el("div",{className:"row"},btn("btn main","Попробовать ещё раз",()=>step(0))));
    const out=el("p",{className:"ok mid","aria-live":"polite"}),go=btn("btn main","Готово",async()=>{
      if(go.disabled)return;go.disabled=true;out.textContent="Отправляем…";const v=a.map((x,i)=>x*(top.has(i)?3:1.6));
      try{const s=await Mirror.send(id,v);mem.set("aew_looked",{...mem.get("aew_looked",{}),[id]:v});if(host.isConnected)lookDone(id,c,z,name,v,s?"":"Ответов уже двенадцать, поэтому твой не добавился. Но увидеть, кого ты описываешь, можно.")}
      catch(e){go.disabled=false;out.textContent="Нет связи. Ответы на месте, нажми ещё раз через несколько секунд."}
    });go.disabled=true;
    put(el("h2",{className:"mid"},"Что заметнее всего?"),el("p",{className:"mid"},"Выбери от одного до трёх."),el("div",{className:"most"},ix.map(i=>el("button",{type:"button",className:"tagb","aria-pressed":"false",onclick:e=>{const b=e.currentTarget;if(top.has(i))top.delete(i);else if(top.size<3)top.add(i);else return toast("Можно не больше трёх.");b.setAttribute("aria-pressed",top.has(i));go.disabled=!top.size}},LOOK[i][a[i]>0?1:0]))),
      el("div",{className:"row"},go),out,el("div",{className:"mid gapt"},btn("link","Назад",()=>step(N-1))));
  };
  intro();
}
function lookDone(id,c,z,name,v,say){
  const seen=rankOf(v)[0].c,who=name||"Твой друг",my=myLast(),vs=c&&z?{id:c.id,p:pctOf(dot(unit(z),c.z)),z,name}:null,m=vs&&apart(v,z),same=seen===c,gap=m?m.ord.filter(i=>Math.abs(m.d[i])>.14).slice(0,3):[];
  root.style.setProperty("--c",seen.col);
  show("page",el("div",{className:"page"},panel(el("h1",{className:"mid ask"},vs?same?"Ты видишь этого человека насквозь":"Ты видишь другого человека":`Ты описываешь: ${seen.n}`),
    vs?faceOff(seen,"Ты видишь",c,`${who} о себе`,same):stage(seen),say?el("p",{className:"note mid"},say):null,
    m?el("p",{className:"mid big"},`Взгляды совпали на ${m.p}%.`):null,el("p",{className:"mid"},seen.d),
    el("div",{className:"row"},btn("btn main",my?"Пусть теперь опишут меня":"А кто живёт во мне?",my?openMirror:()=>{setUrl();session={got:[],versus:vs};startQuiz(true)}),my&&vs?btn("btn","Насколько мы подходим друг другу",()=>duel(my,vs)):null),
    my?null:el("p",{className:"mid note",style:"margin-top:10px"},vs?`${LEN} вопросов. После них увидишь и то, насколько вы подходите друг другу.`:`${LEN} вопросов, около четырёх минут`),
    gap.length?el("div",{className:"sec"},el("h3",{},"Где вы видите разное"),legend("видишь ты",`${who} о себе`),twoRows(m,gap)):null,
    el("div",{className:"foot",style:"margin-top:26px"},btn("link","На главную",()=>{setUrl();home()})))));Scene.to(.12,true);
}
const seenBy=()=>Mirror.own()?Mirror.cached(Mirror.own()).length:0;
const mirrorBtn=()=>{const n=seenBy();return el("div",{className:"wineglow"},btn("btn wine",n?`Каким тебя видят: ${n} ${plural(n,"ответ","ответа","ответов")}`:"Каким тебя видят друзья",openMirror))};
const mirrorBox=()=>el("div",{className:"sec"},el("h3",{},"Каким тебя видят друзья"),el("p",{},seenBy()?"Посмотри, совпало ли с тестом.":"Отправь вопросы, и друг за минуту опишет тебя. Увидишь, совпадает ли его взгляд с тестом."),el("div",{className:"row"},mirrorBtn()));
// ——— вопросы, на которые человек отвечает о себе, а друзья угадывают; и задания для вечера ———
// порядок строк менять нельзя: в сохранённых наборах лежат номера. Новые дописываем в конец
const KQ=lines(`
Будильник не сработал, до выхода пять минут|Выхожу через четыре. Без носков|Пишу «уже еду» из-под одеяла|Раз опаздываю, то хотя бы с кофе|Не бывает: будильников у меня семь
Последний кусок пиццы. Все на него смотрят|Беру. Кто успел, тот и сыт|Предлагаю каждому по три раза|Режу на всех линейкой|Жду, пока отвернутся
Звонит незнакомый номер|Беру и болтаю даже со спамом|Смотрю, как он звонит|Сначала ищу номер в интернете|Сбрасываю и пишу: «Кто это?»
В общем чате 400 новых сообщений|Читаю все, с самого начала|«Перескажите коротко»|Ставлю смайлик и исчезаю|Двести из них мои
На карту упали лишние деньги|К вечеру их уже нет|Откладываю и никому не говорю|Угощаю всех|Открываю корзину, которая ждёт с марта
Гости придут через десять минут, дома бардак|Всё в шкаф, дверь подпереть|«Проходите, это творческий порядок»|Бардака у меня не бывает|Встречаю на улице: «Пойдём гулять!»
Все включили фильм ужасов|Смотрю между пальцев|Смеюсь в самых страшных местах|Подсказываю героям, куда бежать|Сплю с десятой минуты
Тебе рассказывают историю в третий раз|Слушаю и киваю|Подсказываю концовку|Рассказываю её лучше|«Это уже было. Дважды»
Вы заблудились в чужом городе|Спрашиваю прохожих, через час они наши друзья|Уверенно веду. Не туда|Карта скачана ещё дома|Зато нашли отличное кафе
Поссорились из-за ерунды|Отправляю котика. Это значит мир|Молчу. Рекорд: неделя|Обсуждаем всё до трёх ночи|Через час не помню, о чём был спор
Подарили ужасный свитер|Надеваю на встречи с дарителем|Передарю. Главное, не тому же|«А чек остался?»|Он прекрасен, вы не понимаете
Караоке, микрофон свободен|Уже не свободен|Пою, но только хором|Снимаю остальных на видео|Мне срочно в туалет. Часа на два
Ночь. Холодильник. Тишина|Ем стоя, при его свете|Просто постою, посмотрю|Готовлю полноценный ужин|Ночью я сплю, а вы?
Пришло голосовое на семь минут|Слушаю на двойной скорости|Отвечаю таким же|«Напиши текстом»|Делаю вид, что его нет
Огромная лужа и новые кроссовки|Прыгаю. Не допрыгиваю|Обхожу за три квартала|Разуваюсь|Кроссовки и так не новые
Попутчик в поезде хочет поговорить|К утру знаю, как зовут его детей|Наушники. Даже без музыки|Сплю с первой минуты|Кормлю его курицей
Завтра очень важный день|Готовность была неделю назад|Ночь впереди, успею|Ложусь спать: будь что будет|Паникую. Красиво, с чаем
На улице сидит бездомный кот|Он уже у меня дома|Глажу и ухожу с тяжёлым сердцем|Разговариваю с ним минут двадцать|Обхожу. Он что-то задумал
Официант принёс не то|Ем молча|Вежливо прошу поменять|О, так даже вкуснее|Ищу, кому досталось моё
Зовут в поход с палатками|Рюкзак собран с прошлого раза|Еду. Страдаю. Потом хвастаюсь|Только если рядом гостиница|Отвечаю за костёр и страшилки
Соседи шумят в час ночи|Иду к ним знакомиться|Стучу по батарее|Терплю и придумываю месть|Это шумлю я
В руках чужой открытый телефон|Отдаю не глядя|Делаю на него сто селфи|Ставлю на обои жабу|Вижу лишнее и молчу до пенсии
Спор, в котором правда за тобой|Спорю до победы|«Ладно, пусть будет по-твоему»|Присылаю ссылку с доказательством|Спорю, даже если правда не за мной
Свободный день без планов|Сплю, пока не заболит спина|К обеду планов уже шесть|Убираю квартиру и горжусь|Сериал, плед, до свидания
Пора уходить из гостей|Исчезаю. Заметят утром|Прощаюсь в прихожей ещё час|Остаюсь мыть посуду|Остаюсь ночевать
Весы показывают плюс два|Весы сломались|С понедельника новая жизнь|Отмечаю это тортом|Весов дома нет. Так спокойнее
Первое утро отпуска|Подъём в семь, всё посмотреть|Встаю к обеду, это же отдых|Лежу, где положили|Ищу приключения, теряю кошелёк
Надо позвонить и записаться к врачу|Репетирую разговор вслух|Звоню сразу, что такого|Прошу кого-нибудь позвонить|Само пройдёт
Первый день на новой работе|К обеду знаю все сплетни|Сижу тихо, запоминаю, где выход|Предлагаю всё переделать|Прихожу с пирогом
Дома отвалилась полка|Чиню. Теперь чинить надо и стену|Вызываю мастера|Пусть лежит. Так задумано|Час, и висит идеально ровно
Рядом кто-то плачет|Обнимаю сразу|Шучу, пока не засмеётся|Приношу чай и сижу рядом|Начинаю плакать тоже
Проигрываем в настолку|Это просто игра. ЕЩЁ РАЗ|Мне всё равно, я тут ради еды|Нечаянно задеваю доску локтем|Читаю вслух правила
Нашли клад|Делим поровну|Сдаю государству. Наверное|Никому ни слова|Покупаю остров и зову всех
Спросили «как дела?»|«Нормально»|Отчёт на полчаса|Отвечаю мемом|«А у тебя?» И тема закрыта
Зомби стучат в дверь|Открываю: вдруг договоримся|План готов с две тысячи двенадцатого|Моя роль кончится в первой серии|Беру сковородку и иду вперёд
Тебе дали включать музыку в машине|Одна песня. По кругу|Список на все случаи давно готов|Песни из детства, все поют|Включаю странное и слежу за лицами
Просят честно оценить новую стрижку|Говорю правду|«Тебе идёт!» Всегда|Долгая пауза, и всё понятно|«Ничего, отрастёт»
За соседним столиком ссорятся|Перестаю жевать, чтобы лучше слышать|Отсаживаюсь|Мысленно выбираю, за кого я|Вечером пересказываю в лицах
Надо срочно продать одну вещь|Тренажёр. Он всё равно вешалка|Не могу, всё дорого как память|Что угодно, кроме кота|Чужую. Шучу. Почти
Тебя внезапно снимают на видео|Танцую|Закрываюсь рукой|Замираю, как на паспорт|Не замечаю, но живот втягиваю
Дождь, а зонта нет|Иду и пою|Пережидаю в ближайшем кафе|Зонт у меня есть всегда|Бегу, будто это поможет
Вечеринка, где все чужие|Через час знаю всех|Дружу с хозяйской собакой|Стою у еды и не отхожу|Двадцать минут, и я дома
Выбираем кино на вечер|Час смотрю трейлеры, потом пора спать|Любое, лишь бы с едой|Выбираю я, обсуждать нечего|То самое. В сотый раз
Что бесит сильнее всего|Когда чавкают|Когда опаздывают|Когда не отвечают|НИЧЕГО МЕНЯ НЕ БЕСИТ
Если бы можно было не спать|Успею наконец всё|Сидим до утра, болтаем|Всё равно лежу|Сериалы закончатся за месяц
Сон, который снится чаще всего|Экзамен, а я без штанов|Летаю|Убегаю, но ноги ватные|Снов не помню
Друг переезжает и просит помочь|Еду и таскаю|«Ой, спина»|Командую, куда что ставить|Привожу пиццу и слова поддержки
В магазин за хлебом|Возвращаюсь с хлебом|Возвращаюсь без хлеба, но с пледом|По дороге забываю, зачем иду|Беру всё, что со скидкой
Тревога! Из дома можно схватить одну вещь|Телефон|Кота. Или еду его искать|Папку с документами, она у двери|Еду из холодильника
Лучший день рождения|Много людей и громко|Чтобы никто не вспомнил|Трое своих и торт|Сюрприз. Но знать о нём заранее
Лифт застрял|Рассказываю всем истории|Дышу и считаю|Жму все кнопки сразу|Ложусь на пол, отдыхаю
Человек из прошлого пишет: «Привет, как ты?»|Отвечаю через секунду|Созываю друзей на совещание|Удаляю|Отвечаю через неделю: «Норм»
Дома появился робот-помощник|Имя у него уже есть|Пусть моет посуду, и мы поладим|Мы теперь лучшие друзья|Выключаю: он много знает
Сколько вкладок открыто в телефоне|Две. Я их закрываю|Девяносто девять|Страшно проверять|Каких ещё вкладок?
Твоё отражение в витрине|Поправляю причёску|Строю рожу|Отвожу глаза|Подмигиваю
Ребёнок в автобусе корчит рожи|Моя страшнее|Улыбаюсь|Срочно смотрю в окно|Соревнуемся до конечной
Самолёт трясёт|Держу соседа за руку|Сплю|Читаю инструкцию|Шучу. Всем становится хуже
Готовите ужин вместе|Режу, что скажут|Главный повар здесь я|Съедаю половину до ужина|Отвечаю за музыку
Что у тебя в карманах|Салфетки, пластырь, порядок|Чеки за прошлый год|Ключи. Надеюсь|Еда на чёрный день
Начальник пишет в воскресенье|Отвечаю сразу|Увижу в понедельник|Пишу, стираю, пишу, стираю|Телефон случайно упал в суп
Гадалка обещает плохую неделю|Не верю. Но плюю через плечо|Смеюсь ей в лицо|Иду ко второй гадалке|Теперь мне можно лежать всю неделю
Надо извиниться|Говорю прямо|Приношу что-нибудь вкусное|Веду себя как ни в чём не бывало|Пишу длинное письмо. Не отправляю
Утро до первого кофе|Лучше не подходить|Пою|Меня ещё нет|К этому часу всё сделано
Тебе доверили секрет|Могила|Могила с форточкой: знает ещё один|Хожу с загадочным лицом, пока не спросят|Какой секрет? Уже не помню
Мёртвая петля в парке аттракционов|Первый ряд, руки вверх|Подержу ваши вещи|Сяду и сразу пожалею|Ещё раз! И ещё!
Свадьба друзей|Танцую до закрытия|Плачу в салфетку|Говорю тост на двадцать минут|Сижу с бабушками, там лучшие истории
Подозрительная банка в холодильнике|Нюхаю. Ем|Выбрасываю вместе с банкой|Прошу кого-нибудь попробовать|У меня там всё подписано
Кто-то лезет без очереди|Говорю вслух|Сверлю взглядом|Пропускаю, вдруг спешит|Собираю очередь на митинг
Поездка мечты, но вылет завтра|Паспорт в кармане, поехали|Мне нужен месяц на сборы|Еду, если едете вы|А кто покормит кота?
За столом повисла тишина|Мне хорошо, молчим|Заполняю любой ерундой|Достаю телефон|Спрашиваю что-то слишком личное
Большая новость. Кому первому?|Маме|Лучшему другу|Всем сразу, с картинкой|Никому, пока не спросят
Твоя бытовая суперсила|Сплю где угодно|Нахожу чужие потерянные вещи|Чую еду за километр|Угадываю, чем кончится фильм
`).map(([q,...o])=>({q,o}));

// за какой процент какие слова
const KNOWN=[[100,"Вы точно не один человек?","Все ответы верные. Это уже немного пугает."],[80,"Чтение мыслей","Подарок этому человеку можно выбирать не спрашивая."],[60,"Хорошо знакомы","Но пара тайн от тебя ещё есть."],[40,"Знакомы, но на «вы»","Самое время сходить куда-нибудь вдвоём."],[20,"Вы точно друзья?","Зато впереди столько открытий."],[0,"Приятно познакомиться","Начните с имени."]];
const knownOf=p=>KNOWN.find(k=>p>=k[0]);
const RIGHT=["Да!","Точно.","В яблочко.","Именно так.","Вот это память.","Подглядываешь?","Знаешь, с кем связался мир.","Сто процентов."],WRONG=["А вот и нет.","Мимо.","Все так думают.","Сюрприз.","Не угадать.","Ох.","Было бы логично. Но нет.","Записывай на будущее."];

// выбор из двух для вечера
// что дописать. {A} это кто-то из вас
// строчки между раундами: кто из вас, угадай, или-или, допиши
const ELINE={
  who:["Народ решил.","Отпираться бесполезно.","Все всё видели.","Можно спорить, но поздно.","Протокол подписан.","Кто бы сомневался."],
  whoAll:["Единогласно! Даже неловко.","Ни одного голоса против. Подумай об этом."],
  whoTie:["Голоса разделились. Делите славу.","Ничья. Оба хороши."],
  guess:["Теперь вы знаете чуть больше.","С этим придётся жить.","Запомните, пригодится."],
  guess0:["Не угадал никто. Кто этот человек?","Ноль из всех. Вот это тайна."],
  guess1:["Угадали все. Открытая книга.","Слишком легко. Следующий!"],
  or:["Меньшинство может пересесть.","Вот так и рушатся компании.","Запишите, кто что выбрал."],
  orAll:["Все как один. Подозрительно.","Полное согласие. Запишите дату."],
  say:["Автор, поклонись.","Это в рамочку.","Такое не придумаешь. А нет, придумали."]};
// ——— «Насколько ты меня знаешь?»: человек отвечает о себе, друзья угадывают его ответы ———
const Know=(()=>{
  const LEN=10,{safe}=Cloud,own=()=>{const q=mem.get("aew_quiz",null);return q&&Team.okId(q.id)?q:null},key=id=>"aew_kq_"+id;
  const pack=L=>JSON.stringify(L.map(r=>r.own?[r.q,r.o,r.a]:[r.i,r.a]));
  function open(x){try{
    const L=JSON.parse(x).map(r=>typeof r[0]==="number"?KQ[r[0]]&&{i:r[0],q:KQ[r[0]].q,o:KQ[r[0]].o,a:r[1]}:{own:1,q:textOk(r[0],80),o:r[1].slice(0,4).map(t=>textOk(t,46)),a:r[2]});
    return L.length>2&&L.length<13&&L.every(r=>r&&r.q&&r.o.length>1&&r.o[r.a])?L:null}catch(e){return null}}
  const hit=(L,v)=>L.map((r,i)=>v[i]===r.a);
  function shape(id,d){
    const q=d&&d.q,L=q&&open(q.x);if(!L)return null;
    const G=Object.entries(d.g||{}).map(([o,g])=>{const v=[...String(g.v||"")].map(Number);if(v.length!==L.length)return null;return{o,n:nameOk(g.n)||"Кто-то",v,t:g.t||0,p:Math.round(hit(L,v).filter(Boolean).length/L.length*100)}}).filter(Boolean).sort((a,b)=>b.p-a.p||a.t-b.t);
    return{id,o:q.o,n:nameOk(q.n),c:CHARS[q.h]||null,z:/^[0-9a-f]{24}$/.test(q.z||"")?Team.unT(q.z):null,L,G,t:q.t||0};
  }
  const cached=id=>shape(id,mem.get(key(id),null));
  async function load(id){const d=await safe(()=>Cloud.quiz(id));if(!d)return null;mem.set(key(id),d);return shape(id,d)}
  async function make(L,n){
    const l=myLast(),id=Team.newId(),v={n,h:l?CHARS.indexOf(byId(l.id)):-1,x:pack(L),...(l?{z:Team.hexT(l.z)}:{})};
    await safe(()=>Cloud.putQuiz(id,v));const was=own();mem.set("aew_quiz",{id,ts:Date.now(),seen:0,...(was?{was:was.id}:{})});mem.set("aew_qdraft",null);
    Cloud.add(["c/quiz"]).catch(()=>{});await load(id).catch(()=>{});return id;
  }
  // показать свой набор компании: друзья увидят его в комнате «Кто кого знает»
  // прошлые наборы остаются записаны рядом: кто что угадал, не пропадает
  const olds=r=>String(r&&r.w||"").split(",").filter(Team.okId);
  async function give(id,slot){const i=own().id,r=((await Play.load(id,"k")).k||{})["s"+slot],w=[...new Set([r&&r.i,...olds(r)])].filter(x=>Team.okId(x)&&x!==i).slice(0,4);return Cloud.act(id,["k","s"+slot],{i,t:Cloud.now,...(w.length?{w:w.join()}:{})})}
  const sets=(P,ms)=>Object.entries(P.k||{}).map(([s,r])=>({m:ms.find(m=>"s"+m.slot===s),id:r&&r.i,old:olds(r)})).filter(r=>r.m&&Team.okId(r.id));
  // всё, что известно про компанию: у кого есть набор и кто кого угадывал
  function web(P,ms){
    const S=sets(P,ms).map(r=>({...r,q:cached(r.id)})),A=[];
    S.forEach(r=>[r.q,...r.old.map(cached)].forEach(q=>q&&q.o===(r.q||q).o&&q.G.forEach(g=>{const f=ms.find(m=>m!==r.m&&m.o===g.o);if(f)A.push({a:f,b:r.m,p:g.p,t:g.t})})));
    // A: всё, что угадывали; E: последняя цифра в каждой паре
    const last=new Map();[...A].sort((x,y)=>x.t-y.t).forEach(e=>last.set(e.a.uid+">"+e.b.uid,e));
    return{S,A,E:[...last.values()].sort((x,y)=>y.p-x.p)};
  }
  const got=new Set(),loadAll=(P,ms)=>Promise.all(sets(P,ms).flatMap(r=>[load(r.id),...r.old.filter(q=>!got.has(q)).map(q=>load(q).then(()=>got.add(q)))]).map(p=>p.catch(()=>null)));
  const mineOf=q=>q.G.find(g=>g.o===Cloud.uid())||null;
  const fresh=()=>{const o=own(),q=o&&cached(o.id);return q?Math.max(0,q.G.length-(o.seen||0)):0},seen=()=>{const o=own(),q=o&&cached(o.id);if(q&&o.seen!==q.G.length)mem.set("aew_quiz",{...o,seen:q.G.length})};
  let t0=0;async function sweep(on){const o=own();if(!o||Date.now()-t0<6e4)return;t0=Date.now();const n=fresh();try{await load(o.id);if(fresh()!==n){paintMe();on&&on()}}catch(e){}}
  return{LEN,own,open,pack,hit,cached,load,make,give,sets,web,loadAll,mineOf,fresh,seen,sweep,link:id=>BASE+"k.html?k="+id};
})();
let knowFrom=null; // из какой компании пришли: туда и вернёмся
const knowBack=()=>knowFrom&&Team.me(knowFrom)?btn("btn","Назад в компанию",()=>{const id=knowFrom;knowFrom=null;openRoom(id,"know")}):null;
const kdots=(n,at,R=[])=>el("div",{className:"kdots",role:"img","aria-label":`${at+1} из ${n}`},[...Array(n)].map((_,i)=>el("i",{className:i<at?R[i]===false?"bad":"good":i===at?"now":""})));
const letter=n=>el("span",{className:"letter","aria-hidden":"true"},(n||"?")[0].toUpperCase());

// таблица знатоков
function rankTable(G,me,ms){
  return el("ol",{className:"ktab"},G.map((g,i)=>{const m=ms&&ms.find(m=>m.o===g.o);return el("li",{className:g.o===me?"my":"",style:`--v:${g.p}%`},el("i",{},String(i+1)),m?pic(ent(m)):letter(g.n),el("div",{},el("p",{},el("b",{},g.o===me?"Ты":m?who(m):g.n),el("span",{},g.p+"%")),el("u",{})))}));
}
const askMe=(id,out)=>share({title:"Насколько ты меня знаешь?",text:"Десять вопросов обо мне. Угадай мои ответы, и посмотрим, кто знает меня лучше.",url:Know.link(id)},out);

// ——— страница владельца ———
function openKnow(from){
  if(from!==undefined)knowFrom=from;
  const o=Know.own();if(!o)return makeKnow();
  nav("?k="+o.id);view={know:o.id};Run.clear();session={got:[]};const host=el("div",{className:"page"});root.style.setProperty("--c","#d7ff3e");show("page",host);Scene.to(.2);
  const alive=()=>host.isConnected&&view.know===o.id;
  const draw=q=>{
    const out=el("p",{className:"ok mid","aria-live":"polite"}),n=q?q.G.length:0,go=btn("btn main bigbtn",n?"Позвать ещё":"Проверить друзей",()=>askMe(o.id,out));
    const foot=el("div",{className:"foot",style:"margin-top:26px"},knowBack(),btn("link","Другие вопросы",makeKnow),btn("link","Моя сущность",openMe),btn("link","На главную",home));
    if(!n)return host.replaceChildren(panel(el("h1",{className:"mid ask"},"Готово. Кто угадает?"),el("div",{className:"kq3"},q?q.L.slice(0,3).map(r=>el("p",{},el("small",{},r.q),el("b",{},"?"))):null),el("p",{className:"mid big"},"Отправь друзьям. Они ответят за тебя, а здесь появится таблица."),el("div",{className:"row"},go),out,foot));
    const H=q.L.map((r,i)=>{const w=q.G.filter(g=>g.v[i]!==r.a),c=new Map();w.forEach(g=>c.set(g.v[i],(c.get(g.v[i])||0)+1));const top=[...c].sort((a,b)=>b[1]-a[1])[0];return{r,ok:n-w.length,top}}),best=[...H].sort((a,b)=>b.ok-a.ok)[0],worst=[...H].sort((a,b)=>a.ok-b.ok)[0],avg=Math.round(q.G.reduce((s,g)=>s+g.p,0)/n);
    host.replaceChildren(panel(el("p",{className:"mid note"},"Насколько тебя знают"),el("h1",{className:"mid ask"},n>1?`Лучше всех: ${q.G[0].n}`:`${q.G[0].n}: ${knownOf(q.G[0].p)[1].toLowerCase()}`),rankTable(q.G,null),
      el("div",{className:"row"},go),out,
      n>1?el("div",{className:"facts"},best.ok?el("div",{style:"--k:var(--acid)"},el("b",{},`Это знают ${best.ok===n?"все":best.ok+" из "+n}`),el("p",{},best.r.q+". ",el("b",{},best.r.o[best.r.a]))):null,
        worst.ok<n?el("div",{style:"--k:var(--pink)"},el("b",{},worst.ok?`А это только ${worst.ok} из ${n}`:"Этого не знает никто"),el("p",{},worst.r.q+". ",el("b",{},worst.r.o[worst.r.a]),worst.top?`. Чаще думают: ${low(worst.r.o[worst.top[0]])}.`:"")):null):null,
      el("details",{},el("summary",{},"Все ответы"),el("div",{className:"klist"},H.map(h=>el("div",{},el("small",{},h.r.q),el("b",{},h.r.o[h.r.a]),el("em",{},`${h.ok} из ${n}`))))),
      el("p",{className:"note mid",style:"margin-top:14px"},avg>=70?"От этих людей ничего не скрыть.":avg>=40?"Кое-что о тебе они знают. Остальное расскажешь при встрече.":"Кажется, ты загадка. Или им пора чаще звонить."),foot));
  };
  draw(Know.cached(o.id));Know.seen();paintMe();
  const poll=async first=>{if(!first)await wait(9e3+Math.random()*3e3);if(!alive())return;if(first||!document.hidden&&!document.querySelector(".modal,.v3"))try{const n=(Know.cached(o.id)||{G:[]}).G.length,q=await Know.load(o.id);if(!alive())return;if(q&&(q.G.length!==n||first&&!host.querySelector(".kq3 p")&&!n)){const y=scrollY;draw(q);scrollTo(0,y);if(!first&&q.G.length>n){const g=[...q.G].sort((a,b)=>b.t-a.t)[0];toast(`${g.n}: ${g.p}%. ${knownOf(g.p)[1]}.`)}}Know.seen();paintMe()}catch(e){}poll()};
  poll(true);
}

// ——— составить набор ———
function makeKnow(){
  nav("?k=new");view={mk:1};Run.clear();session={got:[]};root.style.setProperty("--c","#d7ff3e");
  const host=el("div",{className:"page"}),D=mem.get("aew_qdraft",null),bag=KQ.map((_,i)=>i).sort(()=>Math.random()-.5);show("page",host);Scene.to(.2);
  const L=D&&Array.isArray(D)&&D.every(r=>KQ[r[0]]&&r[1]>=0)?D.map(r=>[...r]):[],used=new Set(L.map(r=>r[0]));let cur=null,busy=false;
  const put=(...k)=>{host.replaceChildren(panel(...k));scrollTo(0,0)},next=()=>{const i=bag.find(i=>!used.has(i));if(i==null){used.clear();L.forEach(r=>used.add(r[0]));return bag.find(i=>!used.has(i))}used.add(i);return i};
  const intro=()=>put(el("h1",{className:"mid ask"},"Насколько тебя знают друзья?"),el("div",{className:"kq3"},[0,1,2].map(i=>el("p",{},el("small",{},KQ[bag[i]].q),el("b",{},"?")))),el("p",{className:"mid big"},"Ответь на десять вопросов о себе. Потом друзья попробуют угадать."),el("div",{className:"row"},btn("btn main bigbtn","Поехали",()=>step())),el("p",{className:"note mid"},"Меньше двух минут. Ответы увидят те, кто уже попробовал угадать."),el("div",{className:"foot",style:"margin-top:22px"},knowBack(),Know.own()?btn("link","Мой прошлый набор",()=>openKnow()):null,btn("link","На главную",home)));
  const step=()=>{
    if(L.length>=Know.LEN)return extra();if(cur==null)cur=next();const k=KQ[cur],i=L.length;busy=false;
    put(kdots(Know.LEN,i),el("h2",{className:"kqh"},k.q),el("div",{className:"kopts"},k.o.map((t,a)=>el("button",{type:"button",className:"opt",onclick:e=>{if(busy)return;busy=true;e.currentTarget.classList.add("picked");L.push([cur,a]);mem.set("aew_qdraft",L);cur=null;setTimeout(()=>{if(host.isConnected)step()},RM?0:230)}},t))),
      el("div",{className:"kfoot"},btn("link","Назад",()=>{if(!L.length)return intro();cur=L.pop()[0];mem.set("aew_qdraft",L);step()}),btn("link","Другой вопрос",()=>{cur=next();step()})));
  };
  // последний шаг: один вопрос, который знают только свои, и подпись
  const extra=()=>{
    const F=(id,ph,mx)=>{const e=el("input",{type:"text",id,maxLength:mx,placeholder:ph,autocomplete:"off"});e.addEventListener("keydown",x=>x.stopPropagation());return e},q=F("kq","Например, как зовут моего кота?",80),a=F("ka","Правильный ответ",46),b=F("kb","Неправильный ответ",46),c=F("kc","Ещё один неправильный",46),nick=mem.get("aew_nick",""),nm=F("kn","Имя или ник",14),out=el("p",{className:"ok mid","aria-live":"polite"});nm.value=nick||"";
    const save=async own=>{
      const name=nameOk(nm.value);if(!name){out.textContent="Впиши имя, чтобы друзья поняли, о ком вопросы.";nm.focus();return}
      const R=L.map(r=>({i:r[0],a:r[1]}));
      if(own){const O=[a,b,c].map(x=>textOk(x.value,46)).filter(Boolean),t=textOk(q.value,80);if(!t||!textOk(a.value)||O.length<2){out.textContent="Нужен вопрос, правильный ответ и хотя бы один неправильный.";return}if(new Set(O).size<O.length){out.textContent="Ответы должны отличаться.";return}const S=O.map((x,i)=>[Math.random(),i]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);R.push({own:1,q:t,o:S.map(i=>O[i]),a:S.indexOf(0)})}
      B.forEach(x=>x.disabled=true);out.textContent="Сохраняем…";mem.set("aew_nick",name);
      try{await Know.make(R,name);if(!host.isConnected)return;const id=knowFrom,me=id&&Team.cached(id).find(m=>m.uid===Team.me(id));if(me&&Team.own(me))await Know.give(id,me.slot).catch(()=>{});burst(innerWidth/2,innerHeight*.4,26);openKnow()}
      catch(e){B.forEach(x=>x.disabled=false);out.textContent="Ответы на месте. "+Cloud.trouble(e)}
    },B=[btn("btn main","Сохранить со своим вопросом",()=>save(true)),btn("btn","Сохранить без него",()=>save(false))];
    put(kdots(Know.LEN,Know.LEN),el("h2",{className:"mid"},"И один вопрос только для своих"),el("p",{className:"mid"},"Тот, ответ на который знают лишь настоящие друзья. Можно пропустить."),
      el("div",{className:"join"},nick?null:[el("label",{htmlFor:"kn"},"Как тебя подписать"),nm],el("label",{htmlFor:"kq"},"Твой вопрос"),q,el("label",{htmlFor:"ka"},"Варианты ответа"),a,b,c),el("div",{className:"row"},B),out,el("div",{className:"mid"},btn("link","Назад",()=>{cur=L.pop()[0];mem.set("aew_qdraft",L);step()})));
  };
  L.length?step():intro();
}

// ——— страница друга: угадать ———
function guessView(id,from){
  if(from!==undefined)knowFrom=from;const o=Know.own();if(o&&o.id===id)return openKnow();
  nav("?k="+id);view={guess:id};root.style.setProperty("--c","#d7ff3e");const host=el("div",{className:"page"});show("page",host);Scene.to(.12,true);
  const alive=()=>host.isConnected&&view.guess===id,put=(...k)=>{host.replaceChildren(panel(...k));scrollTo(0,0)};
  const face=(q,cls="")=>q.c?el("img",{className:"kface "+cls,src:`ents/big/${q.c.id}.webp`,alt:""}):el("div",{className:"kface "+cls},eggSvg());
  const start=q=>{
    if(!q)return put(el("h2",{},"Этих вопросов больше нет"),el("p",{className:"big"},"Ссылка могла обрезаться при пересылке. Зато можно проверить, насколько знают тебя."),el("div",{className:"row"},btn("btn main","Проверить своих друзей",makeKnow),btn("btn","На главную",home)));
    if(Know.mineOf(q))return end(q,Know.mineOf(q));const T=q.G[0],N1=q.L.length;
    put(el("p",{className:"mid note"},q.n||"Твой друг"),el("h1",{className:"mid ask"},"Насколько ты меня знаешь?"),face(q),el("p",{className:"mid big"},`${N1} ${plural(N1,"вопрос","вопроса","вопросов")}. Угадай, что ${q.n?q.n:"друг"} отвечает о себе.`),el("div",{className:"row"},btn("btn main bigbtn",resume(q)?`Дальше: вопрос ${Math.min(at+1,q.L.length)}`:"Угадывать",()=>step(q))),
      T?el("p",{className:"mid kbest"},"Пока лучше всех: ",el("b",{},`${T.n}, ${T.p}%`)):el("p",{className:"mid note"},"До тебя ещё никто не пробовал."),el("div",{className:"foot"},knowBack()));
  };
  let at=0,run=0;const V=[],R=[];
  // начатое угадывание помним: иначе можно обновить страницу и ответить заново, уже зная ответы
  const resume=q=>{const s=mem.get("aew_kgo",null);V.length=R.length=at=0;if(!s||s.id!==id||!Array.isArray(s.v)||s.v.length>q.L.length)return false;s.v.forEach((a,i)=>{V[i]=a;R[i]=a===q.L[i].a});at=V.length;return at>0};
  const step=q=>{
    if(at>=q.L.length)return sign(q);const r=q.L[at];let done=false,go=null;const say=el("p",{className:"ksay","aria-live":"polite"},"");
    const O=r.o.map((t,a)=>el("button",{type:"button",className:"opt",onclick:async e=>{
      if(done){go&&go();return}done=true;const ok=a===r.a,b=e.currentTarget,z=b.getBoundingClientRect();V[at]=a;R[at]=ok;mem.set("aew_kgo",{id,v:V});run=ok?run+1:0;b.classList.add(ok?"yes":"miss");O[r.a].classList.add("yes");O.forEach((x,i)=>{if(i!==a&&i!==r.a)x.classList.add("no")});
      const L=ok?RIGHT:WRONG;say.textContent=run===3?"Три подряд!":run===5?"Пять подряд! Кто ты?":run>=8?`${run} подряд. Это уже страшно.`:L[mixOf(id+at+a)%L.length];say.className="ksay "+(ok?"good":"bad");if(ok)burst(z.left+z.width/2,z.top+z.height/2,run>2?22:12);else if(navigator.vibrate)navigator.vibrate(40);dots.replaceWith(dots=kdots(q.L.length,at+1,R));
      await new Promise(f=>{go=f;setTimeout(f,ok?950:1700)});if(!alive())return;at++;step(q)}},t));
    let dots=kdots(q.L.length,at,R);put(dots,el("div",{className:"kwho"},q.c?pic(q.c):letter(q.n),el("p",{},el("b",{},q.n||"Твой друг")," отвечает:")),el("h2",{className:"kqh"},r.q),el("div",{className:"kopts"},O),say);
  };
  const sign=q=>{
    const nick=mem.get("aew_nick","");if(nick)return send(q,nick);
    const inp=el("input",{type:"text",id:"kg",maxLength:14,placeholder:"Имя или ник",autocomplete:"off",enterKeyHint:"done"}),out=el("p",{className:"ok mid","aria-live":"polite"}),b=btn("btn main","Показать результат",()=>{const n=nameOk(inp.value);if(!n){out.textContent="Без имени в таблицу не пускают.";inp.focus();return}mem.set("aew_nick",n);send(q,n)});inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter")b.click()});
    put(kdots(q.L.length,q.L.length,R),el("h2",{className:"mid"},"Как записать тебя в таблицу?"),el("div",{className:"join"},el("label",{htmlFor:"kg"},"Имя или ник"),inp),el("div",{className:"row"},b),out);
  };
  const send=async(q,n)=>{
    put(el("p",{className:"mid big"},"Считаем…"));const v=V.join("");let say="";
    try{await Cloud.safe(()=>Cloud.guess(id,{n,v}));mem.set("aew_kgo",null);Cloud.add(["c/guess"]).catch(()=>{});q=await Know.load(id)||q}catch(e){if(e.no)q=await Know.load(id).catch(()=>q)||q;else say="Результат не сохранился: нет связи."}
    if(!alive())return;const g=Know.mineOf(q)||{o:Cloud.uid(),n,v:V,p:Math.round(R.filter(Boolean).length/q.L.length*100)};end(q,g,true,say);
  };
  const end=(q,g,hot,say)=>{
    const k=knownOf(g.p),out=el("p",{className:"ok mid","aria-live":"polite"}),num=el("div",{className:"kscore"},g.p+"%"),i=q.G.findIndex(x=>x.o===g.o)+1,M=q.L.map((r,j)=>({r,v:g.v[j]})).filter(x=>x.v!==x.r.a),my=Know.own(),l=myLast();
    const miss=L=>el("div",{className:"klist"},L.map(x=>el("div",{},el("small",{},x.r.q),el("b",{},x.r.o[x.r.a]),el("s",{},x.r.o[x.v]))));num.classList.toggle("bad",g.p<40);countUp(num,g.p);
    put(face(q,"small"),el("p",{className:"mid note"},`${q.n||"Твой друг"}: ты знаешь этого человека на`),num,el("h1",{className:"mid ask"},k[1]),el("p",{className:"mid big"},k[2]),say?el("p",{className:"mid note"},say):null,
      el("div",{className:"row"},btn("btn main bigbtn",my?"А кто знает меня?":"А насколько знают меня?",()=>openKnow()),btn("btn","Похвастаться",()=>share({title:"Насколько ты меня знаешь?",text:`${q.n?q.n+": я":"Я"} знаю этого человека на ${g.p}%. ${k[1]}${/[?!]$/.test(k[1])?"":"."} А ты?`,url:Know.link(id)},out)),knowBack()),out,
      q.G.length>1?el("div",{className:"sec"},el("h3",{},i===1?"Ты знаешь лучше всех":`Ты на ${i}-м месте из ${q.G.length}`),rankTable(q.G,g.o)):null,
      M.length?el("div",{className:"sec"},el("h3",{},"Теперь будешь знать"),miss(M.slice(0,3)),M.length>3?el("details",{},el("summary",{},"Остальное, где мимо"),miss(M.slice(3))):null):null,
      q.z&&q.c?el("div",{className:"sec"},el("h3",{},l?"А характеры подходят?":"А какая сущность живёт в тебе?"),el("p",{},l?"Знать человека и подходить ему это разные вещи.":`${q.n||"У друга"}: ${q.c.n}. Двадцать вопросов, и увидишь, кто вы друг другу.`),el("div",{className:"row"},btn("btn sky",l?"Сравнить характеры":"Узнать свою",()=>{const vs={id:q.c.id,p:50,z:q.z,name:q.n};if(l)return duel(l,vs);setUrl();session={got:[],versus:vs};startQuiz(true)}))):!l?el("div",{className:"sec"},el("h3",{},"А кто ты на самом деле?"),el("p",{},"Двадцать вопросов, и увидишь, какая сущность живёт в тебе."),el("div",{className:"row"},btn("btn sky","Узнать свою",()=>{setUrl();session={got:[]};startQuiz()}))):null,
      el("div",{className:"foot",style:"margin-top:22px"},btn("link","На главную",()=>{setUrl();home()})));
    if(hot&&g.p>=60)setTimeout(()=>burst(innerWidth/2,innerHeight*.35,g.p>=80?36:20),RM?0:900);
  };
  const c=Know.cached(id);if(c)start(c);else put(el("p",{className:"mid"},"Ищем вопросы…"));
  Know.load(id).then(q=>{if(!alive())return;if(!c||!host.querySelector(".kopts,.join"))start(q)}).catch(()=>{if(alive()&&!c)put(el("h2",{},"Нет связи"),el("p",{className:"big"},"Проверь интернет и попробуй ещё раз."),el("div",{className:"row"},btn("btn main","Ещё раз",()=>guessView(id))))});
}

// ——— комната компании: кто кого знает ———
function roomKnow(x){
  const {id,ms,mine}=x,host=el("div",{}),me=Cloud.uid();let P=Play.get(id);
  const draw=()=>{
    const W=Know.web(P,ms),out=el("p",{className:"ok mid","aria-live":"polite"}),o=Know.own(),has=m=>W.S.find(r=>r.m===m),my=mine&&has(mine);
    const top=!mine?null:!o?el("div",{className:"kcall"},el("h3",{},"Сначала ты"),el("p",{},"Десять вопросов о себе, две минуты. Потом все попробуют угадать."),btn("btn main","Ответить о себе",()=>openKnow(id))):!my||my.id!==o.id?el("div",{className:"kcall"},el("h3",{},my?"У тебя есть новый набор":"Твои ответы уже готовы"),el("p",{},"Осталось показать их этой компании."),btn("btn main","Пусть угадывают",async e=>{const b=e.currentTarget;b.disabled=true;try{await Know.give(id,mine.slot);P=await Play.load(id);await Know.loadAll(P,ms);if(host.isConnected){draw();burst(innerWidth/2,innerHeight*.4)}}catch(er){b.disabled=false;out.textContent=Cloud.trouble(er)}})):null;
    const rows=ms.filter(m=>m!==mine).map(m=>{const r=has(m),q=r&&r.q,g=q&&Know.mineOf(q),mark=g?`Ты знаешь на ${g.p}%`:"Ждёт, угадаешь ли ты";return el(r?"button":"div",{type:"button",className:"krow"+(r&&!g?" todo":""),onclick:r?()=>guessView(r.id,id):null},pic(ent(m)),el("span",{},el("b",{},who(m)),el("small",{},r?mark:"Пока молчит о себе")),r?el("em",{},g?g.p+"%":"Угадать"):null)}),quiet=ms.filter(m=>m!==mine&&!has(m));
    // взаимность: самые честные цифры в паре
    const pairs=[];W.E.forEach(e=>{const b=W.E.find(q=>q.a===e.b&&q.b===e.a);if(b&&!pairs.some(p=>p.includes(e)))pairs.push([e,b])});
    const got=ms.map(m=>{const L=W.E.filter(e=>e.b===m);return{m,n:L.length,v:L.reduce((s,e)=>s+e.p,0)/(L.length||1)}}).filter(r=>r.n>1).sort((a,b)=>a.v-b.v),dark=got.length>1?got[0]:null;
    host.replaceChildren(...[top,el("div",{className:"krows"},rows),
      my?el("div",{className:"mid"},btn("link","Кто знает меня",()=>openKnow(id))):null,
      quiet.length&&mine?el("div",{className:"mid"},btn("link",quiet.length>1?"Попросить остальных ответить":`${who(quiet[0])}: попросить ответить`,()=>share({title:"Кто кого знает",text:"Ответь на десять вопросов о себе. Проверим, кто из нас кого знает.",url:Team.link(id)},out))):null,out,
      W.E.length?el("div",{className:"sec"},el("h3",{},"Кто кого знает"),el("div",{className:"kedges"},W.E.slice(0,12).map((e,i)=>el("div",{style:`--v:${e.p}%;--k:${ent(e.a).col}`},pic(ent(e.a)),pic(ent(e.b)),el("p",{},el("b",{},`${who(e.a)} → ${who(e.b)}`),el("small",{},knownOf(e.p)[1])),el("strong",{},e.p+"%"))))):null,
      pairs.length||dark?el("div",{className:"facts"},pairs.slice(0,2).map(([a,b])=>{const d=Math.abs(a.p-b.p),h=a.p>=b.p?a:b;return el("div",{style:"--k:var(--cyan)"},el("b",{},`${who(a.a)} и ${who(a.b)}: ${a.p} и ${b.p}`),el("p",{},d<10?"Знаете друг друга одинаково. Честная дружба.":`${who(h.a)} слушает внимательнее. ${who(h.b)}, есть над чем подумать.`))}),dark?el("div",{style:"--k:var(--pink)"},el("b",{},`Главная загадка: ${who(dark.m)}`),el("p",{},`В среднем угадывают ${Math.round(dark.v)}%.`)):null):null].filter(Boolean));
  };
  draw();const pull=async()=>{if(document.hidden&&host.isConnected)return setTimeout(pull,4e3);try{P=await Play.load(id);await Know.loadAll(P,ms);if(host.isConnected&&!document.querySelector(".modal"))draw()}catch(e){}if(host.isConnected)setTimeout(pull,11e3+Math.random()*3e3)};setTimeout(pull,40);
  return[host];
}
// ——— память компании: истории, рекорды и огонёк ———
// огонёк растёт от того, что люди делают вместе. За пропущенные дни ничего не отнимаем: он только притихает
const Fire=(()=>{
  const LV=[[0,"Искра","#bdb5dd"],[4,"Спичка","#ffd23e"],[12,"Свеча","#ffc46b"],[25,"Факел","#ff9d3c"],[45,"Костёр","#ff7a3c"],[70,"Фейерверк","#ff4c9a"],[105,"Вулкан","#ff4a3a"],[150,"Звезда","#d7ff3e"]];
  const PTS=[["Новый человек в компании",1],["Ответ на вопрос друга",1],["Угадать, что друг ответил о себе",2],["Дописать чужую историю",2],["Своя история",3],["Игра вместе",8]];
  function of(P,ms){
    const M=Object.values(P.m||{}),A=Object.values(P.a||{}).reduce((s,x)=>s+Object.keys(x||{}).length,0),H=Object.values(P.h||{}).reduce((s,x)=>s+Object.keys(x||{}).length,0),E=Know.web(P,ms).A,V=Object.values(P.v||{});
    const n=Math.max(0,ms.length-1)+A+H+E.length*2+M.reduce((s,m)=>s+(m.r?2:3),0)+V.length*8,i=LV.findLastIndex?LV.findLastIndex(l=>n>=l[0]):LV.filter(l=>n>=l[0]).length-1,L=LV[i],up=LV[i+1]||null;
    const last=Math.max(0,...[P.l,P.m,P.v].flatMap(o=>Object.values(o||{}).map(r=>r.t||0)),...E.map(e=>e.t||0));
    return{n,i,name:L[1],col:L[2],up,left:up?up[0]-n:0,part:up?(n-L[0])/(up[0]-L[0]):1,sleep:!!last&&Date.now()-last>7*864e5};
  }
  const svg=(f,cls="")=>{const s=el("i",{className:"flame "+cls+(f.sleep?" sleep":""),"aria-hidden":"true",style:`--k:${f.col};--s:${(.62+f.i*.055).toFixed(2)}`});s.innerHTML='<svg viewBox="0 0 40 48"><path class="f1" d="M20 2c2 9 14 14 14 27a14 16 0 0 1-28 0c0-7 5-10 7-16 2 3 3 5 3 8 4-5 5-11 4-19z"/><path class="f2" d="M20 19c1 6 7 8 7 15a7 8.500 0 0 1-14 0c0-4 3-6 4-9 1 2 1.500 3 1.500 5 1.500-3 2-7 1.500-11z"/></svg>';return s};
  const strip=(id,f)=>el("button",{type:"button",className:"fire",style:`--k:${f.col};--v:${Math.round(f.part*100)}%`,onclick:()=>openRoom(id,"mem")},svg(f),el("span",{},el("b",{},f.sleep?`${f.name}. Притихла`.replace(/(Факел|Костёр|Фейерверк|Вулкан)\. Притихла/,"$1. Притих"):f.name),el("u",{}),el("small",{},f.sleep?"Любой ответ его разбудит":f.up?`Ещё ${f.left} ${plural(f.left,"очко","очка","очков")}, и будет «${f.up[1]}»`:"Ярче уже некуда")),el("em",{},"Память"));
  return{LV,PTS,of,svg,strip};
})();

const TALE_ASK=["Самая глупая ситуация, в которую вы попали","Что вы до сих пор вспоминаете и смеётесь","Кто и когда опозорился. С любовью","Лучшая еда, которую вы ели вместе","Как вы вообще познакомились","Ложь во спасение, о которой уже можно рассказать","Поездка, которая пошла не по плану","Фраза, которую понимаете только вы"];
// истории компании: каждая со своими дописками
const talesOf=(P,ms)=>{const by=r=>ms.find(m=>"s"+m.slot===r.b),A=Object.entries(P.m||{}).map(([id,r])=>({...r,id,m:by(r)})).filter(r=>r.m&&textOk(r.x,140));return A.filter(r=>!r.r).map(r=>({...r,more:A.filter(q=>q.r===r.id).sort((a,b)=>a.t-b.t),kept:Object.keys((P.h||{})[r.id]||{}).map(s=>ms.find(m=>"s"+m.slot===s)).filter(Boolean)}))};
async function tell1(id,mine,text,parent){
  const x=textOk(text,140);if(!x)return null;const k=Cloud.now&&Cloud.key();await Cloud.safe(()=>Cloud.act(id,["m",k],{b:"s"+mine.slot,x,t:Cloud.now,...(parent?{r:parent}:{})}));Cloud.add(["c/tale"]).catch(()=>{});return k;
}
// поле для истории: открывается на месте
function taleForm(x,o={}){
  const id="tale"+(o.parent||"n"),inp=el("textarea",{id,maxLength:140,rows:3,placeholder:o.ph||"Коротко, как в чате"}),out=el("p",{className:"ok mid","aria-live":"polite"}),cnt=el("small",{},"140"),b=btn("btn main",o.go||"В память",async()=>{
    if(b.disabled)return;if(!textOk(inp.value,140)){out.textContent="Пара слов, и готово.";inp.focus();return}b.disabled=true;out.textContent="Сохраняем…";
    try{await tell1(x.id,x.mine,(o.pre?o.pre+" ":"")+inp.value,o.parent);const q=b.getBoundingClientRect();burst(q.left+q.width/2,q.top);o.done&&o.done()}catch(e){b.disabled=false;out.textContent=Cloud.trouble(e)}});
  inp.addEventListener("keydown",e=>e.stopPropagation());inp.addEventListener("input",()=>cnt.textContent=String(140-inp.value.length));
  return el("div",{className:"join talef"},el("label",{htmlFor:id},o.label||"Что это было?",cnt),inp,el("div",{className:"row"},b),out);
}
function recordsOf(P,ms){
  const W=Know.web(P,ms),R=[],c=new Map();
  if(W.E[0])R.push(["var(--acid)","Знает лучше всех",`${who(W.E[0].a)} → ${who(W.E[0].b)}: ${W.E[0].p}%`]);
  Play.log(P,ms).forEach(e=>Play.votes(P,e.id,ms).forEach(v=>c.set(v.from,(c.get(v.from)||0)+1)));const a=[...c].sort((x,y)=>y[1]-x[1])[0];if(a&&a[1]>1)R.push(["var(--cyan)","Отвечает на всё",`${who(a[0])}: ${a[1]} ${plural(a[1],"ответ","ответа","ответов")}`]);
  const w=new Map();Object.values(P.v||{}).forEach(v=>{const m=ms.find(m=>"s"+m.slot===v.w);if(m)w.set(m,(w.get(m)||0)+1)});const t=[...w].sort((x,y)=>y[1]-x[1])[0];if(t)R.push(["#ffc46b","Душа игр",`${who(t[0])}: ${t[1]} ${plural(t[1],"победа","победы","побед")}`]);
  const T=talesOf(P,ms).sort((x,y)=>y.kept.length+y.more.length-x.kept.length-x.more.length)[0];if(T&&T.kept.length+T.more.length)R.push(["var(--pink)","Вспоминают чаще всего",`«${T.x}»`]);
  return R;
}
function roomMem(x){
  const {id,ms,mine}=x,host=el("div",{});let P=Play.get(id),edit=null,first=true;
  const hint=TALE_ASK[mixOf(id+today())%TALE_ASK.length];
  const pull=async()=>{if(document.hidden&&host.isConnected)return setTimeout(pull,4e3);try{const n=await Play.load(id);await Know.loadAll(n,ms);const s=JSON.stringify(P);P=n;if(host.isConnected&&!host.contains(document.activeElement)&&(first||s!==JSON.stringify(P)))draw();first=false}catch(e){}if(host.isConnected)setTimeout(pull,12e3+Math.random()*3e3)};
  const after=()=>{edit=null;Play.load(id).then(n=>{P=n;if(host.isConnected)draw()}).catch(()=>{})};
  const tale=r=>{
    const mineIt=mine&&r.m===mine,kept=mine&&r.kept.includes(mine),b=el("button",{type:"button",className:"keep",disabled:!mine||mineIt||kept,onclick:async e=>{b.disabled=true;const q=b.getBoundingClientRect();try{await Cloud.safe(()=>Cloud.act(id,["h",r.id,"s"+mine.slot],1));burst(q.left+q.width/2,q.top,10);after()}catch(er){b.disabled=false;toast(Cloud.trouble(er))}}},kept?"Ты помнишь":mineIt?"Помнят":"Помню!",r.kept.length?el("i",{},String(r.kept.length)):null);
    let sure=false;const del=mineIt?btn("link","Убрать",async e=>{const q=e.currentTarget;if(!sure){sure=true;q.textContent="Точно убрать?";return}q.disabled=true;try{for(const c of [r,...r.more.filter(c=>c.m===mine)])await Cloud.act(id,["m",c.id],null);after()}catch(er){q.disabled=false;toast(Cloud.trouble(er))}}):null;
    return el("article",{className:"tale",style:`--k:${ent(r.m).col}`},pic(ent(r.m)),el("div",{},el("small",{},`${who(r.m)}, ${ago(r.t)}`),el("p",{},r.x),r.more.map(q=>el("p",{className:"more"},el("b",{},who(q.m)+": "),q.x)),
      edit===r.id?taleForm(x,{parent:r.id,label:"А дальше было так:",go:"Дописать",done:after}):el("div",{className:"tfoot"},mineIt&&!r.kept.length?null:b,mine?btn("link","Дописать",()=>{edit=r.id;draw();$("tale"+r.id)?.focus()}):null,del)));
  };
  const eve=v=>{const w=ms.find(m=>"s"+m.slot===v.w),a=ms.find(m=>"s"+m.slot===v.a);return el("article",{className:"tale eve",style:"--k:#ffc46b"},w?pic(ent(w)):ico("eve"),el("div",{},el("small",{},`${GAME[v.g]?GAME[v.g].n:"Игра"}, ${ago(v.t)}. Вас было ${v.n}`),el("p",{},w?["Победа: ",el("b",{},who(w))]:"Победила дружба"),v.q?el("p",{className:"more"},el("b",{},textOk(v.u,90)+" "),`«${textOk(v.q,60)}»`,a?` ${who(a)}`:""):null))};
  const draw=()=>{
    const f=Fire.of(P,ms),T=talesOf(P,ms),R=recordsOf(P,ms),feed=[...T.map(r=>[r.t,()=>tale(r)]),...Object.values(P.v||{}).map(v=>[v.t,()=>eve(v)])].sort((a,b)=>b[0]-a[0]).slice(0,40);
    host.replaceChildren(...[el("div",{className:"bigfire",style:`--k:${f.col};--v:${Math.round(f.part*100)}%`},Fire.svg(f,"big"),el("div",{},el("h3",{},f.name),el("u",{}),el("p",{},f.sleep?"Давно никто ничего не делал. Любой ответ его разбудит.":f.up?`Ещё ${f.left} ${plural(f.left,"очко","очка","очков")}, и будет «${f.up[1]}».`:"Ярче уже некуда. Вы это сделали."))),
      el("details",{},el("summary",{},"От чего он растёт"),el("div",{className:"klist two"},Fire.PTS.map(([t,n])=>el("div",{},el("b",{},t),el("em",{},"+"+n))),el("p",{className:"note"},"Пропустили неделю? Ничего не сгорит."))),
      mine?edit==="new"?taleForm(x,{label:hint,done:after}):el("div",{className:"row"},btn("btn main","Записать историю",()=>{edit="new";draw();$("talen")?.focus()})):null,
      R.length?el("div",{className:"facts"},R.map(([k,t,s])=>el("div",{style:`--k:${k}`},el("b",{},t),el("p",{},s)))):null,
      feed.length?el("div",{className:"tales"},feed.map(r=>r[1]())):el("p",{className:"mid big",style:"margin-top:20px"},"Пока пусто. Начни с самого смешного, что с вами было.")].filter(Boolean));
  };
  draw();setTimeout(pull,40);return[host];
}
// ——— как друзья меняют сущность ———
// Результат теста остаётся основой. Поверх него каждый, с кем человек что-то делал, чуть сдвигает его черты:
// две самые непохожие подтягиваются к другу, а в одной человек, наоборот, становится противовесом
const INFL=lines(`
T+|Рядом с этим человеком ты тоже начинаешь спешить|Кто-то из вас должен успевать вовремя. Это ты
T-|Оказывается, можно никуда не бежать|Когда рядом носятся, ты намеренно идёшь пешком
W+|Доброта заразна. Поздравляем, у тебя началось|Один из вас колючий, поэтому второй работает пледом
W-|Ты всё чаще говоришь как есть|На двоих одного милого достаточно. Второй говорит правду
B+|Тебе стало важнее быть рядом со своими|Кто-то исчезает, а кто-то пишет «ты где?». Пишешь ты
B-|Учишься жить своей жизнью и не терять друзей|Чем крепче обнимают, тем больше тебе нужен свой угол
A+|Рядом с чужими планами захотелось своих|Пока один лежит, второй берёт две вершины
A-|Тебя научили лежать без чувства вины|Один покоряет мир, второй стережёт диван
R+|Теперь ты сначала считаешь, потом прыгаешь|Один прыгает, второй держит страховку. Держишь ты
R-|Прыгаешь чаще. Считаешь реже|Чем длиннее чужая таблица, тем сильнее тянет наугад
S+|Вечер без людей теперь тоже считается удачным|Чужого шума хватает на двоих. Своего уже не надо
S-|Тебя вытаскивают из дома, и это даже приятно|Кто-то должен разговаривать с людьми. Выбрали тебя
O+|У тебя появился список дел. С галочками|За вас двоих кто-то помнит про билеты. Это ты
O-|Планы стали мягче, а жизнь веселее|Чем ровнее чужие полки, тем живописнее твой стул с одеждой
H+|Там, где раньше был тяжёлый вздох, теперь шутка|Кто-то из вас обязан разрядить обстановку
H-|Рядом с этим человеком ты говоришь о важном|На двоих один клоун. Тебе досталась роль взрослого
M+|Настроение передаётся. Тебе досталось хорошее|Один хмурится, второй светит за двоих
M-|Дождь за окном внезапно начал нравиться|Столько солнца рядом, что тебе нужна тень
C+|Чужое спокойствие действует и на тебя|Кто-то паникует, поэтому паниковать тебе уже некогда
C-|Ты перенимаешь привычку проверять, закрыта ли дверь|Кто-то слишком спокоен. Волнуешься за двоих
I+|Тебя заразили фантазией. Лечить поздно|Пока один стоит на земле, второй улетает
I-|Ты чаще спрашиваешь: «А это вообще возможно?»|Один придумывает, второй узнаёт, сколько это стоит
F+|Чужие паузы теперь слышны и тебе|Кто-то не замечает намёков, поэтому замечаешь ты
F-|Чужие слова цепляют тебя меньше|Один плачет над рекламой, второй подаёт салфетки
T+|Выходить за пять минут до выхода. Новая привычка|Кто-то ползёт, и тебе приходится бежать за двоих
T-|Чай теперь остывает, а ты никуда не летишь|Чужая гонка научила тебя смотреть по сторонам
W+|Ты всё чаще спрашиваешь: «Доехали? Поели?»|Рядом с этим ёжиком без грелки никак. Ты грелка
W-|Комплименты стали короче, зато честнее|Кто-то же должен сказать, что шапка странная
B+|В телефоне у тебя теперь больше «мы», чем «я»|Друг теряется на месяц. Ты держишь чат живым
B-|Оказалось, один вечер без ответа никого не убил|Чат звонит без остановки, и тебе полюбился режим полёта
A+|В заметках появилась папка «Планы на мир»|Кто-то счастлив и так. А тебе подавай медаль
A-|Дело не доделано, а мир не рухнул. Открытие года|Чужие будильники в шесть утра сделали твой диван священным
R+|Перед «да» ты теперь открываешь калькулятор|Кто-то кричит «поехали!», а ты спрашиваешь, есть ли бензин
R-|Решаешь по глазам, а не по отзывам|Чужие двадцать вкладок научили тебя тыкать наугад
S+|Закрытая дверь теперь радует, а не тревожит|За вас двоих уже всем всё рассказали. Можно молчать
S-|Ты начинаешь знакомиться в очередях|Второй молчит на вечеринке, так что шутишь ты
O+|Зарядка лежит там, где должна. Сама себе не верит|Кто-то теряет ключи. Второй комплект у тебя
O-|Носки разные, настроение отличное|Рядом с чужим расписанием приятно забыть, какой сегодня день
H+|Ты смеёшься раньше, чем дослушаешь|Пока один серьёзен, второй держит цирк на плечах
H-|Оказалось, можно полчаса говорить без единой шутки|Клоун в паре уже есть. Тебе остались билеты и порядок
M+|Понедельник перестал быть личным врагом|Кто-то видит тучу, а ты уже показываешь радугу
M-|Грустные песни оказались не такими уж грустными|Второй сияет так, что ты ищешь тёмные очки
C+|Горит дедлайн, а ты допиваешь чай|Один бегает кругами, второй стоит в центре. Это ты
C-|Ты трижды смотришь, взят ли паспорт|Друг говорит «само рассосётся». У тебя дёргается глаз
I+|Облака опять похожи на зверей|Кто-то читает инструкцию, поэтому ты придумываешь свою
I-|У твоих воздушных замков появилась смета|Друг строит ракету, а ты спрашиваешь, где тормоз
F+|«Всё нормально» тебя больше не обманывает|Второй не заметил слёзы. Платок уже у тебя
F-|Обидный комментарий прочитан и забыт|За вас двоих уже попереживали. Можно спать
`).reduce((o,[k,a,b])=>((o[k]=o[k]||[[],[]])[0].push(a),o[k][1].push(b),o),{});
const Drift=(()=>{
  const UNIT=26,WAKE=.3; // вторая сущность просыпается, когда пройдена треть пути к ней
  // что двое успели сделать вместе: ответы, угадывания, истории, вечера
  function bonds(P,ms){
    const B=new Map(),at=s=>ms.find(m=>"s"+m.slot===s),add=(a,b,n,k)=>{if(!a||!b||a===b)return;const q=a.uid<b.uid?[a,b]:[b,a],key=q[0].uid+"-"+q[1].uid,r=B.get(key)||{a:q[0],b:q[1],n:0,k:{}};r.n+=n;r.k[k]=(r.k[k]||0)+1;B.set(key,r)};
    Play.log(P,ms).forEach(e=>Play.votes(P,e.id,ms).forEach(v=>add(Play.asker(e,ms),v.from,1,"ask")));
    Know.web(P,ms).A.forEach(e=>add(e.a,e.b,2,"know"));
    talesOf(P,ms).forEach(t=>{t.more.forEach(q=>add(t.m,q.m,2,"tale"));t.kept.forEach(m=>add(t.m,m,1,"tale"))});
    Object.values(P.v||{}).forEach(v=>{const L=String(v.p||"").split(",").map(s=>at("s"+s)).filter(Boolean);L.forEach((a,i)=>L.slice(i+1).forEach(b=>add(a,b,3,"eve")))});
    return[...B.values()];
  }
  // влияние друга f на человека m: сила растёт с каждым общим делом, но никогда не бывает полной
  function effect(m,f,n){
    const w=.36*(1-Math.exp(-n/10)),d=m.z.map((x,i)=>f.z[i]-x),A=[...d.keys()].sort((a,b)=>Math.abs(d[b])-Math.abs(d[a])),C=A.slice(2).filter(i=>Math.abs(m.z[i])>.35&&Math.abs(f.z[i])>.4&&m.z[i]*f.z[i]<0),c=C.length?C[mixOf(m.uid+"~"+f.uid)%C.length]:null;
    return{w,fx:[{i:A[0],d:d[A[0]]*w},{i:A[1],d:d[A[1]]*w*.7},c==null?null:{i:c,d:Math.sign(m.z[c])*1.1*w,anti:1}].filter(Boolean)};
  }
  function build(m,F){
    const L=F.map(r=>({...r,...effect(m,r.f,r.n)})).sort((a,b)=>b.n-a.n),W=L.reduce((s,r)=>s+r.w,0),CAP=.5+.35*(1-Math.exp(-L.reduce((s,r)=>s+r.n,0)/60)),k=W>CAP?CAP/W:1,dz=Array(N).fill(0);L.forEach(r=>r.fx.forEach(e=>{e.d*=k;dz[e.i]+=e.d}));
    const z=m.z.map((x,i)=>lim(x+dz[i],-3,3)),u0=unit(m.z),u1=unit(z),me=CHARS[m.h];let best=null;
    if(L.length)CHARS.forEach(c=>{if(c===me)return;const a=dot(me.z,u0)-dot(c.z,u0),b=dot(me.z,u1)-dot(c.z,u1),v=lim((a-b)/Math.max(a,.08),0,1);if(a>.02&&(!best||v>best.r))best={c,r:v,v:Math.min(1,v/WAKE)}});
    if(best){const to=best.c.z.map((x,i)=>x-me.z[i]);best.by=[...L].map(r=>[r.f,r.fx.reduce((s,e)=>s+e.d*to[e.i],0)]).sort((a,b)=>b[1]-a[1])[0][0]}
    return{m,L,z,dz,sh:[...dz.keys()].filter(i=>Math.abs(dz[i])*UNIT>=1).sort((a,b)=>Math.abs(dz[b])-Math.abs(dz[a])),new:best&&best.v>=.01?best:null,sum:dz.reduce((s,x)=>s+Math.abs(x),0)*UNIT};
  }
  const of=(m,P,ms)=>build(m,bonds(P,ms).filter(b=>b.a===m||b.b===m).map(b=>({f:b.a===m?b.b:b.a,n:b.n,k:b.k})));
  // все компании сразу: один и тот же друг в двух компаниях считается один раз
  function mine(){
    const l=myLast();if(!l)return null;const F=new Map();let uid=1;
    Team.list().forEach(id=>{const ms=Team.cached(id),me=ms.find(m=>m.uid===Team.me(id));if(!me)return;uid=me.uid;bonds(Play.get(id),ms).filter(b=>b.a===me||b.b===me).forEach(b=>{const f=b.a===me?b.b:b.a,k=f.o||id+f.uid,r=F.get(k)||{f,n:0,k:{},id};r.n+=b.n;Object.entries(b.k).forEach(([q,v])=>r.k[q]=(r.k[q]||0)+v);F.set(k,r)})});
    return build({z:l.z,h:CHARS.indexOf(byId(l.id)),uid},[...F.values()]);
  }
  const pts=d=>Math.max(1,Math.round(Math.abs(d)*UNIT)),pole=(i,d)=>AX[i]+(d>0?"+":"-"),say=e=>`+${pts(e.d)} ${POLE[pole(e.i,e.d)][1]}`,why=(e,used,k)=>{const A=INFL[pole(e.i,e.d)][e.anti?1:0],i=mixOf(String(k))%A.length,t=used&&used.has(A[i])?A[1-i]:A[i];if(used)used.add(t);return t+(/[.!?…»]$/.test(t)&&!/[а-яё]»$/i.test(t)?"":".")};
  const did=k=>[k.ask&&`${k.ask} ${plural(k.ask,"ответ","ответа","ответов")}`,k.know&&(k.know>1?"вы угадывали друг друга":"одно угадывание"),k.tale&&"общие истории",k.eve&&(k.eve>1?`${k.eve} ${plural(k.eve,"игра","игры","игр")} вместе`:"игра вместе")].filter(Boolean).join(", ");
  // близость двоих: какой была в день теста и какой стала
  const close=(a,b,A,B)=>({was:pairFit(a,b).total,now:pairFit({...a,z:A.z},{...b,z:B.z}).total});
  return{bonds,of,mine,say,why,did,pts,pole,close};
})();

const driftBars=D=>el("div",{className:"dbars"},D.sh.slice(0,3).map(i=>{const a=lim(50+D.m.z[i]*15.5,3,97),b=lim(50+D.z[i]*15.5,3,97),d=Math.abs(b-a)<4?a+Math.sign(D.dz[i])*4:b;return el("div",{},el("p",{},el("span",{className:D.dz[i]<0?"on":""},TRAITS[i][1]),el("span",{className:D.dz[i]>0?"on":""},TRAITS[i][2])),el("i",{style:`--a:${Math.min(a,d)}%;--b:${Math.abs(d-a)}%;--p:${a}%;--q:${lim(d,2,98)}%`,className:D.dz[i]>0?"r":"l"}))}));
const newCard=(D,whose)=>{if(!D.new)return null;const {c,v}=D.new,p=Math.round(v*100),up=v>=1;return el("button",{type:"button",className:"dnew"+(up?" up":""),style:`--k:${c.col};--v:${Math.max(3,p)}%`,onclick:()=>open3D(c)},pic(c),el("span",{},el("small",{},up?`${whose?whose+": вторая сущность":"В тебе проснулась вторая сущность"}`:`${whose?whose+": просыпается":"В тебе просыпается"}`),el("b",{},c.n),el("u",{})),el("em",{},up?"Есть!":p+"%"))};
const driftRows=(L,used=new Set())=>el("div",{className:"drows"},L.map(r=>{const main=r.fx[0],anti=r.fx.find(e=>e.anti);return el("div",{style:`--k:${ent(r.f).col}`},pic(ent(r.f)),el("div",{},el("p",{},el("b",{},who(r.f)),el("span",{},Drift.say(main))),el("p",{className:"w"},Drift.why(main,used,r.f.uid)),anti&&Drift.pts(anti.d)>1?el("p",{className:"w a"},el("span",{},Drift.say(anti)+". "),Drift.why(anti,used,r.f.uid+"~")):null,el("small",{},Drift.did(r.k))))}));

// раздел на «Моей сущности»
function driftBox(D){
  const go=btn("btn sky",Team.list().length?"К друзьям":"Собрать компанию",()=>Team.list().length?companies():form(null));
  if(!D||!D.L.length)return el("div",{className:"sec drift"},el("h3",{},"Друзья могут тебя изменить"),el("p",{},"Тест показал, кто ты сейчас. Дальше на тебя влияют люди: каждая общая игра, ответ и история чуть сдвигают твой характер."),el("div",{className:"row"},go));
  const U=new Set();
  return el("div",{className:"sec drift"},el("h3",{},D.L.length>1?"Вот что с тобой делают друзья":`Вот что с тобой делает ${who(D.L[0].f)}`),newCard(D),D.new&&D.L.length>1?el("p",{className:"note"},`${D.new.v>=1?"Её разбудил не один человек, но сильнее всех влияет":"Сильнее всех её будит"} ${who(D.new.by)}.`):null,D.sh.length?driftBars(D):null,el("p",{className:"dleg"},el("i",{}),"в день теста",el("i",{className:"now"}),"сейчас"),driftRows(D.L.slice(0,3),U),D.L.length>3?el("details",{},el("summary",{},"И остальные"),driftRows(D.L.slice(3,12),U)):null,D.new&&D.new.v>=1?el("p",{className:"lead2"},`Основа та же, но рядом с этими людьми в тебе живёт и ${D.new.c.n}.`):el("p",{className:"note"},"Чем больше вы делаете вместе, тем заметнее сдвиг. Основа остаётся твоей."));
}
// маленькие лица друзей вокруг сущности: чем сильнее влияние, тем крупнее. Саму модель не трогаем
function orbit(s,D){
  if(!D||!D.L.length)return s;const L=D.L.slice(0,5),n=L.length;
  s.append(el("div",{className:"orbit","aria-hidden":"true"},L.map((r,i)=>el("span",{style:`--d:${(-i/n*26).toFixed(1)}s;--z:${Math.round(34+Math.min(1,r.w/.3)*16)}px;--k:${ent(r.f).col}`},pic(ent(r.f))))));requestAnimationFrame(()=>s.clientWidth&&s.lastChild.style.setProperty("--r",Math.round(s.clientWidth*.385)+"px"));return s;
}
// комната компании
function roomDrift(x){
  const {id,ms,mine}=x,host=el("div",{});let P=Play.get(id),first=true;
  const draw=()=>{
    const A=new Map(ms.map(m=>[m,Drift.of(m,P,ms)])),E=[];A.forEach(D=>D.L.forEach(r=>E.push({a:r.f,b:D.m,r,n:r.fx.reduce((s,e)=>s+Math.abs(e.d),0)*26})));
    if(!E.length)return host.replaceChildren(el("p",{className:"mid big"},"Пока вы такие же, как в день теста."),el("p",{className:"mid"},"Люди меняют друг друга, когда что-то делают вместе. Начните с любого:"),el("div",{className:"row"},btn("btn main","Спросить о вас",()=>openRoom(id,"pick")),btn("btn sky","Кто кого знает",()=>openRoom(id,"know")),btn("btn","Сыграть вместе",()=>Crew.play())));
    const out=new Map();E.forEach(e=>out.set(e.a,(out.get(e.a)||0)+e.n));const top=[...out].sort((a,b)=>b[1]-a[1])[0][0],act=[...A.values()].filter(D=>D.L.length),rock=act.length>2?[...act].sort((a,b)=>(a.new?a.new.v:0)-(b.new?b.new.v:0)||a.sum-b.sum)[0].m:null;
    const C=Drift.bonds(P,ms).map(b=>({...b,...Drift.close(b.a,b.b,A.get(b.a),A.get(b.b))})).sort((a,b)=>(b.now-b.was)-(a.now-a.was)),up=C[0]&&C[0].now>C[0].was?C[0]:null,dn=C[C.length-1]&&C[C.length-1].now<C[C.length-1].was?C[C.length-1]:null,my=mine&&A.get(mine);
    host.replaceChildren(...[my&&my.L.length?el("div",{className:"drift"},newCard(my),my.sh.length?driftBars(my):null,driftRows(my.L.slice(0,3))):null,
      el("div",{className:"facts"},el("div",{style:"--k:var(--pink)"},el("b",{},"Главное влияние"),el("p",{},el("b",{},who(top)),". После общения с этим человеком люди уже не те.")),
        rock&&rock!==top?el("div",{style:"--k:#c79a63"},el("b",{},"Кремень"),el("p",{},el("b",{},who(rock)),". Меняет других, а сам характер стоит на месте.")):null,
        up?el("div",{style:"--k:var(--acid)"},el("b",{},`Стали ближе: ${up.was}% → ${up.now}%`),el("p",{},`${who(up.a)} и ${who(up.b)}. ${cap1(Drift.did(up.k))}, и вот результат.`)):null,
        dn?el("div",{style:"--k:var(--cyan)"},el("b",{},`Разошлись: ${dn.was}% → ${dn.now}%`),el("p",{},`${who(dn.a)} и ${who(dn.b)}. Узнали друг друга получше, и стало о чём спорить.`)):null),
      el("div",{className:"sec"},el("h3",{},"Кто во что превращается"),el("div",{className:"dnews"},[...A.values()].filter(D=>D.m!==mine&&D.new).sort((a,b)=>b.new.v-a.new.v).map(D=>newCard(D,who(D.m))))),
      el("div",{className:"sec"},el("h3",{},"Кто кого изменил"),el("div",{className:"kedges"},E.filter(e=>e.b!==mine).sort((a,b)=>b.n-a.n).slice(0,6).map(e=>el("div",{style:`--v:${Math.min(60,e.n*3)}%;--k:${ent(e.a).col}`},pic(ent(e.a)),pic(ent(e.b)),el("p",{},el("b",{},`${who(e.a)} → ${who(e.b)}`),el("small",{},Drift.say(e.r.fx[0]))))))),
      el("p",{className:"note"},"Вас сдвигает всё, что вы делаете вместе: ответы, истории, игры. Остальные окна считают по тесту.")].filter(Boolean));
  };
  draw();const pull=async()=>{if(document.hidden&&host.isConnected)return setTimeout(pull,4e3);try{const n=await Play.load(id);await Know.loadAll(n,ms);const s=JSON.stringify(P);P=n;if(host.isConnected&&(first||s!==JSON.stringify(P)))draw();first=false}catch(e){}if(host.isConnected)setTimeout(pull,13e3+Math.random()*3e3)};setTimeout(pull,40);
  return[host];
}
// ——— пасхалка: тринадцать нажатий на луну ———
// Из луны выпадает пачка и летит вниз, на улицу. Когда улица снова видна, прибегает кот в синей шапке и уносит её.
const Moon=(()=>{
  const HINT={5:"Луна тихонько звенит.",9:"Внутри что-то шуршит.",12:"Ещё разок."},NEED=13;
  const LEG=(x,y,c)=>`<path class="leg ${c}" style="transform-origin:${x}px ${y}px" d="M${x} ${y}q-5 13 1 25l-6 3"/>`;
  // силуэт рисуем дважды: снизу чуть толще и светлее, это и есть обводка
  const BODY=`${LEG(60,72,"a")}${LEG(130,70,"b")}<path class="tail" d="M138 54c18-1 27-14 22-34"/><path class="fur" d="M54 46c14-7 32 0 48-2 18-7 42-3 44 17 1 15-12 20-24 17-16-6-34-7-48 0-14 5-30-2-32-16zM19 44 12 16l20 9c5-1 10-1 15 0l19-9-6 28c1 16-9 25-21 25S18 60 19 44z"/>`;
  const CAT=`<svg viewBox="0 0 170 112" aria-hidden="true"><g class="far">${LEG(74,70,"b")}${LEG(118,70,"a")}</g><g class="edge">${BODY}</g>${BODY}<path class="hat" d="M17 38C17 18 27 9 39 9s23 9 23 29z"/><path class="rib" d="M29 34c0-11 2-17 6-23M49 34c0-11-2-17-6-23"/><rect class="hem" x="14" y="32" width="51" height="10" rx="5"/><circle class="pom" cx="39" cy="8" r="7"/><ellipse class="eye" cx="29" cy="51" rx="5" ry="4"/><ellipse class="eye" cx="48" cy="51" rx="5" ry="4"/><path class="nose" d="M36 58h5.500l-2.700 3.200z"/></svg>`;
  let n=0,rest=0,state="",pack=null; // state: "", "fall", "wait" (пачка внизу, кота ещё нет), "cat"
  const src="bamba.webp",still=k=>new Promise(ok=>{let y=scrollY,q=0;const f=()=>{q=scrollY===y?q+1:0;y=scrollY;q>7||--k<0?ok():setTimeout(f,16)};f()});
  const made=(w,cls)=>{const i=el("img",{className:"bamba "+(cls||""),src,alt:"",width:300,height:464,style:`width:${w}px`});document.body.append(i);return i};
  // нажатие: первое показывает подпись луны, дальше она отвечает сама
  function tap(spot,e){
    if(state)return false;
    clearTimeout(rest);rest=setTimeout(()=>n=0,8000);n++;Snd.knock();sparks(spot,e);
    if(n===6){pack=new Image();pack.src=src}
    if(n>=NEED){n=0;fall(spot).catch(()=>{state=""});return true}
    if(HINT[n])toast(HINT[n]);return n>1;
  }
  async function fall(spot){
    state="fall";$("toast")?.classList.remove("on");const r=spot.getBoundingClientRect(),W=Math.min(210,innerWidth*.42),H=W*464/300,i=made(W),X=r.left+r.width/2-W/2,Y=r.top+r.height/2-H/2,mx=lim((X+(innerWidth-W)/2)/2,12,innerWidth-W-12),my=lim(innerHeight*.5-H/2,8,innerHeight-H-8);
    try{await i.decode()}catch(e){i.remove();throw e}
    Snd.crack(2);const at=(x,y,a,s)=>`translate(${x}px,${y}px) rotate(${a}deg) scale(${s})`;
    if(RM)await i.animate([{transform:at(mx,my,0,1),opacity:0},{transform:at(mx,my,0,1),opacity:1,offset:.2},{transform:at(mx,my,0,1),opacity:1,offset:.8},{transform:at(mx,my,0,1),opacity:0}],{duration:2400}).finished;
    // вылетает из луны, на секунду зависает перед глазами и падает вниз
    else await i.animate([{transform:at(X,Y,-40,.08),easing:"cubic-bezier(.2,.9,.4,1)"},{transform:at((X*2+mx)/3,Y-H*.16,-24,.4),offset:.16,easing:"cubic-bezier(.3,0,.3,1)"},{transform:at(mx,my-14,-7,1),offset:.42,easing:"linear"},{transform:at(mx,my+16,5,1),offset:.76,easing:"cubic-bezier(.6,0,1,.7)"},{transform:at(mx-10,innerHeight+H*.3,30,.9)}],{duration:2700,fill:"forwards"}).finished;
    i.remove();state="wait";look();
    if(document.body.dataset.view!=="home")setTimeout(look,2600,true);
  }
  // уровень улицы на экране. Там, где улицы нет, кот бежит по нижнему краю
  function ground(){
    if(document.body.dataset.view!=="home"||innerHeight<=480)return innerHeight-10;
    const r=Scene.cam.getBoundingClientRect();return r.top+r.height*(Scene.tall.matches?.832:.835);
  }
  function look(any){
    if(state!=="wait"||document.querySelector(".modal,.v3"))return;
    const home=document.body.dataset.view==="home",y=ground();if(home?y<innerHeight*.94&&y>innerHeight*.3:any){state="cat";still(40).then(cat).catch(()=>{}).then(()=>{state="";document.querySelectorAll(".bamba,.thief").forEach(x=>x.remove())})}
  }
  async function cat(){
    const y=Math.min(ground(),innerHeight-10),S=innerWidth<700?1:1.3,cw=128*S,ch=cw*112/170,pw=50*S,ph=pw*464/300,x=Math.round(innerWidth*(innerWidth<700?.5:.46)),p=made(pw,"small"),b=el("div",{className:"thief",style:`width:${cw}px`});b.innerHTML=CAT;document.body.append(b);
    try{await p.decode()}catch(e){return}
    const px=x-pw/2,py=y-ph,tp=(a,c,q)=>`translate(${a}px,${c}px) rotate(${q}deg)`,cx=x+pw*.1,cy=y-ch+4,mv=(a,c)=>`translate(${a}px,${c}px)`;
    if(RM){p.style.transform=tp(px,py,-6);b.style.transform=mv(cx,cy);const o={duration:2200},k=[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}];await Promise.all([p.animate(k,o).finished,b.animate(k,o).finished])}
    else{
      b.style.transform=mv(innerWidth+20,cy);b.classList.add("run");
      const drop=p.animate([{transform:tp(px+20,-ph-30,40),easing:"cubic-bezier(.5,0,1,.8)"},{transform:tp(px,py,-10),offset:.52,easing:"cubic-bezier(0,.5,.5,1)"},{transform:tp(px-4,py-26*S,4),offset:.7,easing:"cubic-bezier(.5,0,1,.6)"},{transform:tp(px-6,py,-4),offset:.86},{transform:tp(px-6,py,-6)}],{duration:760,fill:"forwards"});
      await wait(430);
      await b.animate([{transform:mv(innerWidth+20,cy)},{transform:mv(cx,cy)}],{duration:lim((innerWidth-cx)*1.7,620,980),easing:"cubic-bezier(.3,.2,.5,1)",fill:"forwards"}).finished;await drop.finished;
      // хватает зубами: дальше пачка едет вместе с котом
      b.classList.remove("run");b.classList.add("grab");Snd.pluck(6);
      const r=p.getBoundingClientRect(),q=b.getBoundingClientRect(),ox=px-6-q.left,oy=py-q.top;p.getAnimations().forEach(a=>a.cancel());b.append(p);p.classList.add("held");
      const hold=`translate(${-pw*.72}px,${ch*.2}px) rotate(-58deg)`;p.style.transform=hold;p.animate([{transform:tp(ox,oy,-6)},{transform:hold}],{duration:260,easing:"cubic-bezier(.3,1.500,.5,1)"});
      await wait(380);b.classList.remove("grab");b.classList.add("run");
      await b.animate([{transform:mv(cx,cy)},{transform:mv(-cw-ph,cy)}],{duration:lim((cx+cw)*1.9,760,1150),easing:"cubic-bezier(.45,0,.8,.7)",fill:"forwards"}).finished;
    }
    if(!mem.get("aew_bamba",0)){mem.set("aew_bamba",1);toast("Кот унёс бамбу. Об этом тайнике никто не знает.")}
  }
  let f=0;addEventListener("scroll",()=>{if(state==="wait"&&!f)f=requestAnimationFrame(()=>{f=0;look(true)})},{passive:true});
  return{tap,look};
})();

const POW={
  double:{n:"Ва-банк",eve:"Верный выбор даёт два очка, промах отнимает одно",dan:"Два вопроса подряд, без очереди"},
  second:{n:"Запасная попытка",eve:"Можно выбрать двоих сразу",dan:"Попросить у ведущего подсказку"},
  mirror:{n:"Магнит",eve:"Ещё очко, если большинство выберет тебя",dan:"Узнать, важен ли последний вопрос"}
};
delete ROOMS.eve;

// ——— Telegram: вход, связь с сервером бота и компании сайта, которые теперь живут в нём ———
let T=window.Telegram&&Telegram.WebApp||null;const LOCAL=location.hostname==="127.0.0.1",BOTURL="https://t.me/anentitywithin_bot";
const v8=v=>{try{return!!T&&!!T.initData&&T.isVersionAtLeast(v)}catch(e){return false}};
const buzz=(k="light")=>{try{if(v8("6.1"))k==="ok"||k==="error"?T.HapticFeedback.notificationOccurred(k==="ok"?"success":"error"):T.HapticFeedback.impactOccurred(k)}catch(e){}};
const Net=(()=>{
  let init="",KEY=null,loopNo=0,loopC=null,homeT=0,homeP=null;
  const N={me:null,L:null,list:[],inv:[],off:false,oops:""};
  async function api(what,b={},o={},n=0){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),o.long?22000:12000);if(o.signal)o.signal.addEventListener("abort",()=>c.abort());
    try{
      let r;try{r=await fetch(SERVER+"/api",{method:"POST",headers:{"content-type":"application/json",authorization:KEY&&what!=="hello"?"key "+KEY:"tma "+init},body:JSON.stringify({do:what,...b}),signal:c.signal})}catch(e){throw Object.assign(new Error("Связь пропала. Попробуй ещё раз"),{net:true})}
      const j=await r.json().catch(()=>({}));if(r.ok)return j;if(j.code==="busy"&&n<4){await wait(150+Math.random()*350);return await api(what,b,o,n+1)} // все нажали разом: повторяем сами
      throw Object.assign(new Error(j.err||"Сервер не отвечает. Попробуй ещё раз"),{net:r.status>=500,auth:!!j.auth,gone:j.code==="gone"});
    }finally{clearTimeout(t)}
  }
  // ——— компании в том виде, в каком их знает сайт ———
  const shape=C=>Object.entries(C||{}).map(([k,v])=>[+k.slice(1),v]).filter(([s,v])=>s>0&&CHARS[v.h]).sort((a,b)=>a[0]-b[0]).map(([slot,v])=>({slot,o:v.o,uid:v.i,h:v.h,p:v.p,z:Team.unT(v.z),name:nameOk(v.n)}));
  const crewOf=id=>(N.L&&N.L.id===id?N.L:N.list.find(l=>l.id===id)||N.inv.find(l=>l.id===id)||{}).crew;
  // у того, кто ещё в яйце, место есть, а сущности нет: номер −1
  const cur=C=>{const m=N.me&&Object.values(C||{}).find(v=>v.o===N.me.uid);return m?m.i:-1};
  function fill(){
    const was=mem.get("aew_teams",{}),T={},M=mem.get("aew_names",{});
    N.list.forEach((l,i)=>{const o=was[l.id]||{},C=crewOf(l.id);T[l.id]={ts:o.ts||Date.now()-1e6-i,cur:cur(C),n:o.n==null?Object.keys(C||{}).length:o.n};M[l.id]=l.name;mem.set("aew_team_"+l.id,shape(C))});
    N.inv.forEach(l=>{M[l.id]=l.name;mem.set("aew_team_"+l.id,shape(l.crew))});mem.set("aew_teams",T);mem.set("aew_names",M);
  }
  function setMe(m){
    N.me=m;root.style.setProperty("--mye",eggOf(m.uid));mem.set("aew_nick",nameOk(m.n)||"Друг");
    const c=m.e&&byId(m.e);if(c)mem.set("aew_last",{id:c.id,z:m.v||c.s,p:m.p||80,draft:m.draft});paintMe();
  }
  const got=r=>{if(r.list)N.list=r.list;if(r.inv)N.inv=r.inv;if(r.me)setMe(r.me);fill();paintMe();return r};
  const home=()=>homeP||(homeP=api("home").then(r=>{homeT=Date.now();return got(r)}).finally(()=>homeP=null));
  const cleanStart=s=>/^[A-Za-z0-9_-]{1,512}$/.test(s||"")?s:"";
  async function hello(start){const r=await api("hello",{start:start.startsWith("c_")?start:""}),was=mem.get("tg_uid",null);KEY=r.key;
    if(was&&was!==r.me.uid)mem.wipe();mem.set("tg_uid",r.me.uid); // в Telegram вошёл другой человек
    homeT=Date.now();got(r);N.oops=r.oops||"";if(r.lobby)take(r.lobby,true);
    // сущность, которую не успели отправить из-за связи
    let due=mem.get("tg_due",null)||(!N.me.e&&Team.last());
    // тест уже пройден на сайте в этом же телефоне: берём ту сущность
    if(!due&&!N.me.e&&!mem.get("tg_brought",0))try{const s=JSON.parse(localStorage.getItem("aew_last"));if(s&&byId(s.id)&&Array.isArray(s.z)&&s.z.length===TRAITS.length){due={id:s.id,z:s.z,p:s.p};N.brought=byId(s.id).n;mem.set("tg_brought",1)}}catch(e){}if(due&&byId(due.id))await send(due).catch(()=>{});return r}
  async function send(l){mem.set("tg_due",l);const r=await api("me",{e:l.id,v:l.z,p:l.p,draft:!!l.draft});mem.set("tg_due",null);setMe(r.me);if(N.L)await enter(N.L.id).catch(()=>{});home().catch(()=>{});return r}

  // ——— открытая компания: одна живая линия ———
  let on=()=>{},was="";
  function take(l,quiet){
    if(!l||N.L&&N.L.id===l.id&&l.ver<N.L.ver)return;l.at=performance.now();const o=N.L&&N.L.id===l.id?N.L:null;N.L=l;
    const i=N.list.findIndex(x=>x.id===l.id),G=l.game,s={id:l.id,name:l.name,chat:l.chat,n:Object.keys(l.m).length,crew:l.crew,game:G?{k:G.k,n:G.pl.length,st:G.st}:null,t:Date.now()};if(i<0)N.list.unshift(s);else N.list[i]=s;N.inv=N.inv.filter(x=>x.id!==l.id);
    const k=l.id+l.name+N.inv.length+JSON.stringify(l.crew);if(k!==was){was=k;fill()}if(!quiet)on(l,o);
  }
  async function enter(id){const r=await api("enter",{id});if(N.L&&N.L.id!==id)N.L=null;take(r.lobby);live();return N.L}
  async function live(){ // после обрыва спрашиваем с версией −1: сервер отвечает сразу, и надпись о связи не висит зря
    const no=++loopNo;if(loopC)loopC.abort();loopC=new AbortController();const sig=loopC.signal;let bad=0;
    while(no===loopNo&&N.L&&!document.hidden){
      try{const r=await api("wait",{id:N.L.id,ver:N.off||bad?-1:N.L.ver},{long:true,signal:sig});if(no!==loopNo)return;bad=0;net(true);if(r.lobby)take(r.lobby)}
      catch(e){if(no!==loopNo)return;if(e.auth)return net(false,e.message);if(e.gone){N.L=null;toast(/^Сначала/.test(e.message)?"Тебя больше нет в этой компании.":e.message);await home().catch(()=>{});return window.home()}bad++;if(bad>1)net(false);await wait(Math.min(9000,700*2**bad))}
    }
  }
  // настроение и настройки: сервер отвечает, кем ты стал, и сразу меняет тебя в открытой компании
  async function save(b){const r=await api("me",b);setMe(r.me);if(N.L)await enter(N.L.id).catch(()=>{});return r}
  async function pic(b){
    let r;try{r=await fetch(SERVER+"/pic",{method:"POST",headers:{"content-type":"image/jpeg",authorization:"key "+KEY},body:b})}catch(e){throw new Error("Связь пропала. Попробуй ещё раз")}
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.err||"Не получилось отправить");
  }
  const stop=()=>{loopNo++;if(loopC)loopC.abort()};
  // выход и удаление: живая линия замолкает заранее, иначе она успеет спросить ещё раз и получит отказ
  const quiet=async(f,on=true)=>{if(on)stop();try{return await f()}catch(e){if(on&&N.L)live();throw e}};
  function net(ok,t){if(ok===!N.off)return;N.off=!ok;const o=$("net");if(o)o.remove();if(!ok)document.body.append(el("p",{id:"net",role:"status"},t||"Связь пропала. Подключаюсь…"))}
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(N.L)live()});addEventListener("online",()=>{if(N.off&&N.L&&!document.hidden)live()});
  const act=async a=>{const r=await api("act",{id:N.L.id,a});take(r.lobby);return N.L};

  // ——— «Cloud» сайта: те же вопросы, но отвечает сервер бота ———
  const parts={};let Pq=null,Qq=null;
  // запросы, которые сайт делает разом, уходят одним
  const part=(id,p,n)=>{
    const c=parts[id],pn=N.L&&N.L.id===id?N.L.pn:null;if(c&&pn!=null&&c.pn===pn&&c.d[p])return Promise.resolve(c.d[p]);if(!/^[lamhkv]$/.test(p))return Promise.resolve({});
    if(!Pq){const M=Pq=new Map();setTimeout(()=>{Pq=null;M.forEach(async(q,id)=>{const pn=N.L&&N.L.id===id?N.L.pn:null;try{const r=await api("parts",{id,p:q.p});const o=parts[id]&&parts[id].pn===pn?parts[id].d:{};parts[id]={pn,d:{...o,...r.p}};q.w.forEach(([p,ok])=>ok(r.p[p]||{}))}catch(e){q.w.forEach(w=>w[2](e))}})},0)}
    return new Promise((ok,no)=>{const q=Pq.get(id)||{p:{},w:[]};q.p[p]=n;q.w.push([p,ok,no]);Pq.set(id,q)});
  };
  const quiz=id=>{if(!Qq){const M=Qq=new Map();setTimeout(async()=>{Qq=null;try{const r=await api("quiz",{q:[...M.keys()]});M.forEach((w,i)=>w.forEach(x=>x[0](r.q[i]||null)))}catch(e){M.forEach(w=>w.forEach(x=>x[1](e)))}},0)}return new Promise((ok,no)=>Qq.set(id,[...(Qq.get(id)||[]),[ok,no]]))};
  const put=async(id,path,v)=>{await api("put",{id,path,v});delete parts[id]};
  Object.assign(Cloud,{uid:()=>N.me&&N.me.uid,part,quiz,act:(id,path,v)=>put(id,path,v),answer:(id,k,slot,v)=>put(id,["a",k,"s"+slot],v),
    async note(id,v,old){const k=old||Cloud.key();await put(id,["l",k],v);return k},putQuiz:(id,v)=>api("putquiz",{q:id,v}),guess:(id,v)=>api("guess",{q:id,v}),
    async team(id){if(!(N.L&&N.L.id===id)&&Date.now()-homeT>8e3)await home();return crewOf(id)||{}},put:async()=>false,trouble:e=>e&&e.message&&!/fetch|JSON/i.test(e.message)?e.message:"Нет связи. Нажми ещё раз через несколько секунд."});
  const setLast0=Team.setLast;
  Object.assign(Team,{
    setLast(v){const l={...v,draft:!!v.draft};setLast0(l);send(l).catch(()=>toast("Результат сохранён здесь. Отправлю, когда появится связь."))},
    calls:()=>N.inv.map(i=>i.id),ask(){},drop(id){if(!N.inv.some(i=>i.id===id))return;N.inv=N.inv.filter(i=>i.id!==id);api("refuse",{id}).catch(()=>{})},hide(){},
    async leave(id){const here=N.L&&N.L.id===id;await quiet(()=>api("leave",{id}),here);if(here)N.L=null;N.list=N.list.filter(l=>l.id!==id);mem.set("aew_team_"+id,null);fill()},rename(){}});
  return Object.assign(N,{api,home,hello,send,save,pic,got,take,enter,live,stop,quiet,act,cleanStart,setMe,begin(x){init=x},listen(f){on=f}});
})();

// ——— ссылки: сайт просит поделиться, а в Telegram уходит ссылка на бота ———
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""),unb64=s=>{try{return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)))}catch(e){return""}};
function toBot(u){
  let x;try{x=new URL(u,BASE)}catch(e){return BOTURL}const q=x.searchParams,h=new URLSearchParams(x.hash.slice(1)),go=s=>BOTURL+"?startapp="+s,f=x.pathname.split("/").pop(),n=h.get("n")?"_"+b64(h.get("n")):"";
  if(f==="t.html"&&q.get("t"))return go("c_"+q.get("t"));if(f==="k.html"&&q.get("k"))return go("k_"+q.get("k"));if(f==="w.html")return go(`w_${q.get("w")}_${q.get("e")}_${q.get("k")}${n}`);
  if(/\/r\/[a-z]+\.html$/.test(x.pathname))return go(`r_${f.slice(0,-5)}_${q.get("p")||50}_${q.get("k")||0}${n}`);return BOTURL;
}
// и обратно: из ссылки на бота в адрес страницы сайта
function fromBot(s){
  const [k,a,b,c,d]=s.split("_"),n=(x,i)=>{const t=nameOk(unb64(s.split("_").slice(i).join("_")));return t?"#n="+encodeURIComponent(t):""};
  if(k==="k"&&Team.okId(a))return"?k="+a;if(k==="w"&&Team.okId(a)&&byId(b))return`?w=${a}&e=${b}&k=${c}`+(d?n(d,4):"");if(k==="r"&&byId(a))return`?r=${a}&p=${b}&k=${c}`+(d?n(d,4):"");return"";
}
const share0=share;
share=async function(o,done){
  const url=toBot(o.url);buzz();if(T&&T.initData&&T.openTelegramLink)return T.openTelegramLink("https://t.me/share/url?url="+encodeURIComponent(url)+"&text="+encodeURIComponent(o.text||""));
  return share0({...o,url},done||el("p"));
};

// ——— игры: «Вечер», «Данетки» и «Подменыш». Экран меняется, только когда сменился шаг: набранный текст не пропадает ———
const GAME={eve:{n:"Вечер",t:"Восемь быстрых раундов: угадывай, голосуй, придумывай",min:2,w:"2–10",c:"gold",i:"eve"},dan:{n:"Данетки",t:"Странная история. Один знает разгадку, остальные спрашивают",min:2,w:"2–10",c:"cyan",i:"ask"},pod:{n:"Подменыш",t:"Кто-то из вас притворяется чужой сущностью. Найди его",min:3,w:"3–10",c:"pink",i:"mask"}};
TI.mask='<path d="M3 11c4-3 9-2 13 1 4-3 9-4 13-1 0 8-3 13-8 13-3 0-3.500-3-5-3s-2 3-5 3c-5 0-8-5-8-13z"/><path d="M8 15.500c1.500-1.600 3.800-1.400 4.800.8M24 15.500c-1.500-1.600-3.800-1.400-4.800.8"/>';
// у каждого своё яйцо: цвет считается из номера человека, а в одной компании цвета не повторяются
const EGGC=["#a58bff","#ff7ab8","#4fe0b8","#ffc24d","#5fb4ff","#ff8a5c","#b9e04f","#e07bff","#45d9f2","#ff6b7d"],eggOf=u=>EGGC[mixOf(String(u))%EGGC.length],eggIn=(u,A)=>{const n=EGGC.length,used=new Set();for(const x of A.slice(0,n)){let i=mixOf(x)%n;while(used.has(i))i=(i+1)%n;used.add(i);if(x===u)return EGGC[i]}return eggOf(u)},eggFor=c=>{const e=eggSvg();e.style.setProperty("--g",c);return e};
const powOf=e=>{const c=byId(e);if(!c)return"second";const i=c.s.map(Math.abs).reduce((b,x,k,A)=>x>A[b]?k:b,0);return["double","second","mirror"][i%3]};
const T0=(...k)=>k.flat(9).filter(x=>x!=null&&x!==false),tx=(t,c="")=>el("p",{className:c},t);
// окно: новое закрывает прошлое
const pop=(title,...k)=>{const x=document.querySelector(".modal .x");if(x)x.click();return sheet(title,...T0(k))},shut=()=>{const x=document.querySelector(".modal .x");if(x)x.click()};
// нажатие: кнопка ждёт ответа, ошибка видна словами
const press=(cls,t,f)=>{const b=btn(cls,"",async()=>{if(b.disabled)return;b.disabled=true;buzz();try{await f(b)}catch(e){buzz("error");toast(e.message)}finally{b.disabled=false}});b.append(...T0([t]));return b};
const Play3=(()=>{
  const L=()=>Net.L,me=()=>Net.me.uid,act=Net.act,now=m=>m&&(m.now||m.e)||null,nm0=u=>L().m[u]?L().m[u].n:"Кто-то",nm=u=>u===me()?"Ты":nm0(u);
  const names=A=>{const X=[...A].sort((a,b)=>(b===me())-(a===me())).map(nm);return X.length>1?X.slice(0,-1).join(", ")+" и "+X[X.length-1]:X[0]||""};
  const tint=u=>L()&&L().m[u]?eggIn(u,Object.keys(L().m)):eggOf(u||me());
  const av=(e,u)=>{const c=byId(e);return c?pic(c):el("span",{className:"pic eggp"},eggFor(tint(u)))},big=(e,cls="",u)=>{const c=byId(e);return c?el("img",{className:"gent "+cls,src:`ents/big/${c.id}.webp`,alt:c.n}):el("span",{className:"gent eggp "+cls},eggFor(tint(u)))};
  const col=(e,u)=>(byId(e)||{col:tint(u)}).col,plus=n=>(n>0?"+":"−")+Math.abs(n);
  let host=null,shown="",upd=null,raf=0;const alive=()=>host&&host.isConnected;

  function screen(){
    const l=L(),G=l.game,z=l.last,fin=z&&z.pl.includes(me())&&l.now-z.t<9e5&&mem.get("tg_seen_"+l.id,0)!==z.id;
    if(G&&(G.mine||!fin))return G.st==="wait"?[`wait|${G.id}|${G.host===me()}|${G.mine}`,waitRoom]:G.k==="dan"?[`dan|${G.id}|${G.host===me()}|${G.n}|${G.mine}`,riddle]:[`game|${G.id}|${G.i}|${G.h}|${G.mine}`,round];
    if(fin)return[`end|${z.id}`,finale]; // свой итог дочитываем спокойно, даже если друзья уже собирают новую игру
    return null;
  }
  // есть ли что показать на экране игры
  const busy=()=>!!L()&&!!screen();
  function open(id){view={group:id,play:1};root.style.setProperty("--c","#ff4c9a");host=el("div",{className:"page gplay"});shown="";show("page",host);Scene.to(.72);paint()}
  function paint(){
    if(!alive())return;const S=screen(),G=L().game;document.body.classList.toggle("ingame",!!(G&&G.mine&&G.st==="play"));guard(!!(G&&G.mine&&G.st==="play"));
    if(!S)return openGroup(L().id);const [k,make]=S;if(k===shown){if(upd)upd();return}
    const same=k.split("|")[0]===shown.split("|")[0];shown=k;upd=null;cancelAnimationFrame(raf);const n=T0([make()]);host.replaceChildren(panel(...n));if(upd)upd();if(!same||scrollY>200)scrollTo(0,0);
  }
  const guard=on=>{try{if(v8("6.2"))on?T.enableClosingConfirmation():T.disableClosingConfirmation()}catch(e){}};
  const away=()=>{host=null;document.body.classList.remove("ingame");guard(false)};
  const yard0=()=>btn("link","Во двор",()=>openGroup(L().id));

  // ——— выбор игры ———
  function picker(then){
    const n=Object.keys(L().m).length;
    pop("Во что играем?",el("div",{className:"doors gpick"},Object.entries(GAME).map(([k,g])=>{const b=press("door wide "+g.c,[ico(g.i),el("span",{},el("b",{},g.n),el("small",{},`${g.t}. Вас ${g.w}.`))],async()=>{await act({k:"open",g:k});shut();then&&then();nav(`?t=${L().id}&play=1`);open(L().id)});return b})),n<2?tx("Собери игру, а потом позови друзей: они войдут прямо в неё.","note mid"):null);
  }
  const who1=(pl,ok)=>el("div",{className:"elob"+(pl.length>6?" many":pl.length===4?" four":"")},pl.map(u=>el("span",{className:ok(u)?"in":"",style:`--k:${col(now(L().m[u]),u)}`},av(now(L().m[u]),u),el("b",{},nm(u)))));
  function power(k){const m=L().m[me()],p=POW[powOf(now(m))];return el("div",{className:"gpow"},el("b",{},`Твоя способность: ${p.n}`),el("p",{},p[k]+"."),Net.me.e&&!Net.me.mood?btn("link","Какой ты сегодня? Она может смениться",()=>Mood.ask()):null)}
  function waitRoom(){
    const G=L().game,g=GAME[G.k],host1=G.host===me(),F=el("div",{}),st=tx("","mid big"),row=el("div",{className:"row"});let was="",pick=-1,list=null;
    if(G.k==="dan"&&host1){const O=el("div",{className:"kopts all"}),draw=()=>O.replaceChildren(...[{n:"Любая новая"},...L().game.list].map((d,i)=>btn("opt"+(pick===i-1?" picked":""),d.n+(d.was?" · уже играли":""),()=>{pick=i-1;buzz();draw()})));draw();list=el("details",{},el("summary",{},"Выбрать историю"),O)}
    const go=press("btn main bigbtn","Начать",()=>act({k:"start",...(pick>=0?{d:pick}:{})})),inB=btn("btn sky","Позвать",()=>Call.open()),join=press("btn main bigbtn","Войти в игру",()=>act({k:"join"}));row.append(...(G.mine?[go,inB]:[join]));
    upd=()=>{const G=L().game;if(!G)return;const n=G.pl.length,ok=n>=g.min,w=G.pl.join()+JSON.stringify(G.pl.map(u=>now(L().m[u])));if(w!==was){was=w;F.replaceChildren(who1(G.pl,()=>true))}
      go.hidden=!ok||G.k==="dan"&&!host1;inB.hidden=n>=10;join.disabled=n>=10;inB.className=ok?"btn":"btn sky bigbtn";st.textContent=!G.mine&&n<10?`Уже внутри: ${n}`:n>=10?"Все места заняты":!ok?`Нужно ещё ${g.min-n}. Позови друзей`:G.k==="dan"&&!host1?`Ждём, пока ${nm0(G.host)} начнёт`:"Можно начинать"};
    return[el("p",{className:"elab mid"},L().name),el("h1",{className:"mid ask"},g.n),tx(g.t+".","mid"),F,st,row,list,!G.mine||G.k==="pod"?null:G.k==="dan"&&host1?el("div",{className:"gpow"},el("b",{},"Ты ведёшь"),el("p",{},"Разгадку увидишь только ты. Друзья спрашивают, ты отвечаешь: да, нет, не важно или не знаю.")):power(G.k),
      el("div",{className:"foot",style:"margin-top:18px"},host1&&G.k==="dan"?btn("link","Играем вживую, в одной комнате",()=>liveStart(pick)):null,G.k==="dan"&&!host1&&G.mine?press("link","Хочу быть ведущим",()=>act({k:"lead"})):null,G.mine?press("link","Выйти из игры",()=>act({k:"quit"})):null,yard0())];
  }
  function liveStart(d){pop("Играем вживую",tx("Телефон нужен только тебе. Прочитай историю вслух и отвечай на вопросы: да, нет, не важно, не знаю."),el("div",{className:"row"},press("btn main","Начать",async()=>{shut();await act({k:"start",live:true,...(d>=0?{d}:{})})})))}
  const leaveBtn=()=>el("div",{className:"foot gfoot"},btn("link","Выйти из игры",()=>pop("Выйти из игры?",tx((G=>G.k==="dan"&&G.host===me()?"Разгадку знаешь только ты. Без тебя история закончится, и все увидят ответ.":G.pl.length-1<GAME[G.k].min?"Без тебя игра закончится.":"Остальные доиграют без тебя.")(L().game)),el("div",{className:"row"},press("btn wine","Выйти",async()=>{shut();await act({k:"quit"});openGroup(L().id)}),btn("btn","Остаться",shut)))));
  function timer(){const i=el("i"),G=L().game,end=L().at+G.left,all=Math.max(G.left,({ask:30,say:75,vote:35,show:15})[G.h]*1000),f=()=>{const x=Math.max(0,end-performance.now())/all;i.style.transform=`scaleX(${x})`;i.classList.toggle("hurry",x<.25&&G.h!=="show");if(x>0)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);return el("div",{className:"etime"},i)}

  // ——— раунды ———
  const TT={who:"Кто из вас",guess:"Угадай ответ",or:"Или-или",never:"Я никогда не",say:"Допиши",pod:"Подменыш"};
  function round(){
    const G=L().game,r=G.r,h=G.h,mine=G.mine,out=[],send=async v=>act({k:"move",id:G.id,i:G.i,h,v}),F=el("div",{className:"efaces"},G.pl.map(u=>{const s=el("span",{title:nm(u)},av(now(L().m[u]),u));s.dataset.u=u;return s}));
    const top=el("div",{className:"ehead"},kdots(G.of,G.i),timer(),el("div",{className:"gline"},el("span",{className:"elab"},TT[r.t]),mine?el("span",{},`Очки: ${G.pts[me()]||0}`):null)),foot=mine?leaveBtn():el("div",{className:"foot gfoot"},yard0());
    if(h==="show"){upd=()=>{};return el("div",{className:"eve"},top,reveal(G,r),mine?el("div",{className:"row"},press("btn main","Дальше",async b=>{await send(1);b.textContent="Ждём остальных"})):null,foot)}
    upd=()=>{const g=L().game;if(!g||g.h==="show"||!g.did)return;F.querySelectorAll("span").forEach(s=>s.classList.toggle("ok",g.did.includes(s.dataset.u)))};
    const choose=list=>{const O=el("div",{className:"kopts"},list.map(([v,t,dis])=>{const b=press("opt"+(G.ans===v?" picked":""),t,async()=>{O.querySelectorAll(".picked").forEach(x=>x.classList.remove("picked"));b.classList.add("picked");await send(v)});if(dis||!mine){b.disabled=true;b.onclick=null}return b}));return O};
    const q=t=>el("h1",{className:"eq"},t),maj=!mine?"":G.pl.length===2?"Очко, если совпадёте":"Очко тем, кто с большинством";
    if(h==="say"){
      const t=el("textarea",{maxLength:120,rows:3,placeholder:r.t==="pod"?"Одна-две фразы":"Чем смешнее, тем лучше",value:G.ans||"","aria-label":"Твой ответ"}),b=press("btn main",G.ans?"Исправить":"Отправить",async()=>{if(!t.value.trim())return toast("Напиши хоть слово");await send(t.value);t.blur();b.textContent="Исправить"}),c=r.as&&byId(r.as);
      if(r.t==="pod")out.push(c?el("div",{className:"gsecret"},big(c.id,"sm"),el("div",{},el("b",{},`Ты Подменыш: ${c.n}`),el("p",{},c.d),el("small",{},"Ответь так, как ответила бы эта сущность. Никому не говори."))):tx(mine?"Отвечай от себя, честно. Кто-то из вас сейчас притворяется.":"Игроки пишут ответы.","note"));
      out.push(q(r.q));if(mine)out.push(t,el("div",{className:"row"},b));
    }else if(h==="vote"&&r.t==="pod")out.push(q("Чей ответ чужой?"),tx(r.q,"note"),choose(r.say.map(([u,t])=>[u,[av(now(L().m[u]),u),el("span",{},el("b",{},nm(u)+": "),t)],u===me()||!r.can])));
    else if(h==="vote"&&r.say.length===2&&r.say.some(s=>s.me)){const i=r.say.findIndex(s=>!s.me),O=choose([[i,"Смешно!"],[-1,"Ну такое"]]);O.className="eor gyes";out.push(tx(r.q,"note"),el("blockquote",{className:"equote"},el("p",{},`«${r.say[i].t}»`)),O)}
    else if(h==="vote")out.push(tx("Выбери лучшую фразу","note"),q(r.q),choose(r.say.map((s,i)=>[i,s.t+(s.me?" (твоя)":""),s.me])));
    else if(r.t==="who"){
      const pw=r.pow&&mine?r.power:null,two=pw==="second";let sel=[].concat(G.ans||[]);const P=el("div",{className:"picks"+(G.pl.length>4?" many":G.pl.length===3?" three":"")}),draw=()=>P.replaceChildren(...G.pl.map(u=>{const e=now(L().m[u]),b=el("button",{type:"button",className:"gface"+(sel.includes(u)?" sel":""),style:`--k:${col(e,u)}`,disabled:!mine,onclick:()=>{buzz();sel=two?(sel.includes(u)?sel.filter(x=>x!==u):[...sel,u].slice(-2)):[u];draw();if(!two)send(u).catch(e=>toast(e.message))}},av(e,u),el("b",{},nm(u)));return b}));draw();
      out.push(maj?tx(maj,"note"):null,q(r.q),pw?el("div",{className:"gpow"},el("b",{},`Сущность включает «${POW[pw].n}»`),el("p",{},POW[pw].eve+".")):null,P,two?el("div",{className:"row"},press("btn main","Выбрать",async()=>{if(!sel.length)return toast("Выбери хотя бы одного");await send(sel)})):null);
    }else if(r.t==="guess"){const my=r.m===me();out.push(tx(my?"Вопрос про тебя. Ответь честно, остальные угадывают":`Что выберет ${nm0(r.m)}?`,"note"),q(r.q),choose(r.o.map((t,i)=>[i,t])))}
    else if(r.t==="or"){const O=choose(r.o.map((t,i)=>[i,t]));O.className="eor";out.push(maj?tx(maj,"note"):null,O)}
    else if(r.t==="never"){
      let y=G.ans?G.ans[0]:null,n=G.ans?G.ans[1]:null;const A=el("div",{className:"eor gyes"}),K=el("div",{className:"gnums"}),S2=tx("","note gask"),go=()=>{if(y!=null&&n!=null)send([y,n]).catch(e=>toast(e.message))},draw=()=>{A.replaceChildren(...[[true,"Было"],[false,"Никогда"]].map(([v,t])=>{const b=btn("opt"+(y===v?" picked":""),t,()=>{y=v;buzz();draw();go()});b.disabled=!mine;return b}));K.replaceChildren(...[...Array(G.pl.length+1)].map((_,i)=>{const b=btn("opt"+(n===i?" picked":""),String(i),()=>{n=i;buzz();draw();go()});b.disabled=!mine;return b}));const half=y!=null&&n==null;S2.textContent=half?"Теперь угадай: сколько из вас признаются?":"Сколько из вас признаются? Имён никто не увидит";S2.classList.toggle("hot",half)};draw();
      out.push(q(r.q),A,S2,K);
    }
    return el("div",{className:"eve"},top,mine?null:tx("Ты смотришь эту игру","note"),...T0(out),F,foot);
  }
  const ptsLine=r=>{const P=Object.entries(r.p||{}).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);return P.length?el("p",{className:"gpts"},P.map(([u,n])=>el("span",{},nm(u)+" ",el("b",{},plus(n))))):null};
  const keyVec=k=>W12((k||"").replace(/([A-Z])([+-])/g,(_,a,b)=>` ${a}${b}1`).trim()||"T0"),bar=(u,n,all,i=0)=>el("div",{className:"grow",style:`--k:${col(now(L().m[u]),u)};--v:${Math.round(n/all*100)}%;--d:${i*.08}s`},av(now(L().m[u]),u),el("div",{},el("p",{},el("b",{},nm(u)),el("span",{},String(n))),el("i",{})));
  function reveal(G,r){
    const x=r.res||{},K=[],pair=G.pl.length===2,W=t=>el("h1",{className:"eq win"},t);
    if(x.gone)K.push(W(x.few?"Слишком мало ответов":r.t==="pod"?"Подменыш сбежал":"Ответа не было"),tx("Раунд никому не засчитан.","note"));
    else if(r.t==="pod"){const c=byId(r.as);buzz(x.caught?"ok":"light");K.push(W(x.caught?"Поймали!":"Подменыш ушёл"),el("div",{className:"gtwin"},big(now(L().m[r.who]),"was",r.who),big(r.as)),tx(`${nm(r.who)} в роли сущности «${c.n}»`,"mid big"),tx(x.by.length?"Почуяли: "+names(x.by):"Никто ничего не почуял","mid note"))}
    else if(r.t==="who"){const C=x.c.sort((a,b)=>b[1]-a[1]),all=C.reduce((s,y)=>s+y[1],0)||1,w=keyVec(r.key),B=G.pl.filter(u=>byId(L().m[u]&&L().m[u].e)).map(u=>[dot(byId(L().m[u].e).s,w),u]).sort((a,b)=>b[0]-a[0]);
      K.push(tx(r.q,"note"),W(!C.length?"Никто не выбран":x.no&&C.length>1?"Тут вы не сошлись":names(x.top)),pair&&!x.no?tx("Совпали!","big mid"):null,el("div",{className:"votes"},C.map(([u,n],i)=>bar(u,n,all,i))),B.length>1&&B[0][0]>B[1][0]?tx(`Сущности ставили на: ${nm(B[0][1])}`,"note mid"):null)}
    else if(r.t==="guess")K.push(tx(`${nm(r.m)}: ${r.q}`,"note"),W(r.o[x.right]),tx(x.by.length?"Угадали: "+names(x.by):"Никто не угадал. Вот это загадка","big"));
    else if(r.t==="or"){const s=x.c[0]+x.c[1]||1;K.push(W(x.c[0]===x.c[1]?pair?"Тут вы разошлись":"Ровно пополам":r.o[x.c[0]>x.c[1]?0:1]),pair&&Math.abs(x.c[0]-x.c[1])===2?tx("Совпали!","big mid"):null,el("div",{className:"votes gbars"},r.o.map((t,i)=>el("div",{className:"grow",style:`--k:${i?"var(--pink)":"var(--cyan)"};--v:${Math.round(x.c[i]/s*100)}%;--d:${i*.1}s`},el("div",{},el("p",{},el("b",{},t),el("span",{},String(x.c[i]))),el("i",{}))))))}
    else if(r.t==="never")K.push(tx(r.q,"note"),W(`${x.yes} из ${G.pl.length}`),tx(x.yes?plural(x.yes,"признаётся","признаются","признаются")+", что было. Кто именно, останется между нами":"Все чисты. Или все врут","big"),x.by.length?tx("Точно угадали: "+names(x.by),"note"):null);
    else{const S=(r.say||[]).map(([u,t])=>[u,t,((x.c||[]).find(y=>y[0]===u)||[])[1]||0]).sort((a,b)=>b[2]-a[2]);K.push(tx(r.q,"note"),el("div",{className:"eguess"},S.map(([u,t,n])=>el("div",{className:x.top&&x.top.includes(u)?"yes":""},av(now(L().m[u]),u),el("p",{},el("b",{},t),el("small",{},nm(u))),el("em",{className:"eplus"},n?String(n):"")))))}
    return[...T0(K),ptsLine(r)];
  }

  // ——— данетки ———
  // перерисовываем только то, что изменилось: ничего не мигает и нажатие не теряется
  const put=(box,s,f)=>{s=JSON.stringify(s);if(box.dataset.s===s)return;box.dataset.s=s;box.replaceChildren(...T0(f()))};
  const list1=(box,A,make)=>{const was=new Map([...box.children].map(n=>[n.dataset.k,n]));let ch=box.children.length!==A.length;const N=A.map(x=>{const s=JSON.stringify(x),o=was.get(String(x.id));if(o)o.classList.remove("new");if(o&&o.dataset.s===s)return o;ch=true;const n=make(x);n.dataset.k=x.id;n.dataset.s=s;if(!o)n.classList.add("new");return n});if(ch)box.replaceChildren(...N)};
  const ANS=[["yes","Да"],["no","Нет"],["any","Не важно"],["idk","Не знаю"]],ANSW=Object.fromEntries(ANS);
  function riddle(){
    const G=L().game,host1=!!G.secret,mv=x=>act({k:"move",...x}),Q=el("div",{className:"qas"}),st=el("div",{className:"gline"}),hints=el("div",{className:"qas"}),pwB=el("div",{}),live=el("div",{}),out=[el("p",{className:"elab"},"Данетка"),el("h1",{className:"eq"},G.n),el("p",{className:"gstory"},G.q)],hint=h=>el("div",{className:"qa any"},el("b",{},"Подсказка: "),h);
    if(host1){
      const steps=el("div",{}),hb=press("btn","",()=>mv({do:"hint"})),mode=press("link","",()=>mv({do:"mode"})),sw=press("link","Знаю эту историю, дай другую",async()=>{await act({k:"swap"})}),early=el("div",{className:"mid"});
      out.push(el("div",{className:"gsecret one"},el("div",{},el("small",{},"Видишь только ты"),el("p",{},G.secret.end),el("small",{},"Отмечай, что уже поняли"),steps)),st,hints,el("div",{className:"row"},hb));
      const end=()=>pop("Кто разгадал?",el("div",{className:"kopts"},L().game.pl.filter(u=>u!==me()).map(u=>press("opt",[av(now(L().m[u]),u),el("span",{},nm0(u))],async()=>{shut();await mv({do:"done",by:u})})),press("opt","Все вместе",async()=>{shut();await mv({do:"done"})}),press("opt","Не разгадали, показать ответ",async()=>{shut();await mv({do:"giveup"})})));
      out.push(live,Q,el("div",{className:"row"},btn("btn main","Закончить",end)),early,el("div",{className:"mid"},mode));
      upd=()=>{const g=L().game;if(!g||!g.secret)return;put(steps,g.secret.steps,()=>g.secret.steps.map((s,i)=>{const b=press("gstep"+(s.on?" on":""),el("span",{},s.t),()=>mv({do:"step",n:i}));b.setAttribute("aria-pressed",s.on);return b}));
        st.replaceChildren(el("span",{className:"elab"},`Понято ${g.open} из ${g.of}`),el("span",{},g.want?`${nm0(g.want)} просит подсказку`:""));put(hints,g.hints,()=>g.hints.map(hint));hb.hidden=!g.more;hb.textContent=g.want?"Дать подсказку, её просят":"Дать подсказку";hb.className=g.want?"btn wine":"btn";
        mode.textContent=g.live?"Пусть спрашивают в приложении":"Играем вживую, в одной комнате";put(live,[g.live,!g.ask.length],()=>g.live?tx("Читай историю вслух, отвечай голосом: да, нет, не важно, не знаю.","mid note"):g.ask.length?null:tx("Ждём первый вопрос","mid note"));put(early,!g.ask.length,()=>g.ask.length?null:sw);
        Q.hidden=g.live;list1(Q,[...g.ask].reverse(),q=>{const n=el("div",{className:"qa "+(q.a||"")},el("p",{},el("b",{},nm0(q.by)+(q.g?" предлагает разгадку: ":": ")),q.t));
          if(q.ask)n.append(el("div",{className:"gans two"},press("btn","Это важно",()=>mv({do:"key",q:q.id,on:true})),press("btn","Не очень",()=>mv({do:"key",q:q.id,on:false}))));
          if(q.g&&!q.a)n.append(el("div",{className:"gans two"},press("btn main","Верно!",()=>mv({do:"done",by:q.by})),press("btn","Пока нет",()=>mv({do:"ans",q:q.id,a:"no"}))));
          else if(q.a)n.append(el("em",{},ANSW[q.a]));else n.append(el("div",{className:"gans"},ANS.map(([k,t])=>press("btn",t,()=>mv({do:"ans",q:q.id,a:k})))));return n})};
    }else{
      const inp=el("input",{type:"text",maxLength:160,placeholder:"Вопрос на да или нет","aria-label":"Твой вопрос",enterKeyHint:"send"}),ask=async guess=>{if(!inp.value.trim())return toast("Напиши вопрос");await mv({do:"ask",t:inp.value,guess});inp.value=""},b=press("btn main","Спросить",()=>ask(false)),b2=press("btn","Это разгадка!",()=>ask(true));inp.onkeydown=e=>{e.stopPropagation();if(e.key==="Enter")b.click()};
      const form=el("div",{className:"join gform"},inp,el("div",{className:"row duo2"},b,b2));out.push(st,hints,live,...(G.mine?[form,pwB]:[tx("Ты смотришь эту игру","note"),G.pl.length<10?el("div",{className:"row"},press("btn main","Войти в игру",()=>act({k:"join"}))):null]),Q);
      upd=()=>{const g=L().game;if(!g)return;st.replaceChildren(el("span",{className:"elab"},`Понято ${g.open} из ${g.of}`),el("span",{},`Знает разгадку: ${nm0(g.host)}`));put(hints,g.hints,()=>g.hints.map(hint));form.hidden=g.live;Q.hidden=g.live;
        const gone=g.lost;put(live,[g.live,g.ask.length>0,gone,g.mine],()=>[g.live?tx("Спрашивайте голосом. Телефон можно отложить","mid note"):g.ask.length||!g.mine?null:tx("Задай первый вопрос. Ответ будет да, нет, не важно или не знаю","note"),!g.ask.length&&g.mine?el("div",{className:"mid"},press("link","Я знаю эту историю, буду ведущим",()=>act({k:"lead"}))):null,gone&&g.mine?el("div",{className:"row"},press("btn wine","Ведущий пропал. Закончить и узнать ответ",()=>act({k:"rescue"}))):null]);
        put(pwB,[g.power,g.pow,g.live],()=>g.power&&!g.pow&&!g.live?[el("div",{className:"gpow"},el("b",{},POW[g.power].n),el("p",{},POW[g.power].dan+". Один раз за игру."),press("btn","Применить",()=>mv({do:"power"})))]:null);
        list1(Q,[...g.ask].reverse(),q=>el("div",{className:"qa "+(q.a||"")},el("p",{},el("b",{},nm(q.by)+(q.g?" предлагает разгадку: ":": ")),q.t),el("em",{},q.a?q.g?"Пока нет":ANSW[q.a]:"Ждём ответа"),...(q.key!=null?[el("small",{},q.key?"Это важно для разгадки":"Это не очень важно")]:[])))};
    }
    return el("div",{className:"eve"},...T0(out),G.mine?leaveBtn():el("div",{className:"foot gfoot"},yard0()));
  }

  // ——— итог ———
  function finale(){
    const l=L(),z=l.last,u0=me(),R=z.pl.filter(u=>l.m[u]).sort((a,b)=>(z.pts[b]||0)-(z.pts[a]||0)),done=()=>mem.set("tg_seen_"+l.id,z.id),first=!Net.me.e,K=[],mx=Math.max(1,...R.map(u=>z.pts[u]||0)),bond=el("div",{}),pair=z.pair&&R.length===2,again=el("div",{});
    if(z.win.includes(u0)||z.dan&&z.dan.done){buzz("ok");setTimeout(()=>burst(innerWidth/2,innerHeight*.3,30),350)}
    if(z.dan)K.push(el("h1",{className:"eq win mid"},z.dan.done?z.dan.by?z.dan.by===u0?"Разгадка твоя!":`${nm(z.dan.by)}: вот кто всё понял`:"Разгадали вместе!":"Тайна раскрыта"),tx(z.dan.q,"note"),el("p",{className:"gstory"},z.dan.end));
    else if(pair){const [a,b]=z.pair,q=a/b;K.push(el("h1",{className:"eq win mid"},`Совпали ${a} из ${b}`),tx(q>=.8?"Вы точно не один человек?":q>=.5?"С полуслова. Иногда с целого.":a?"Разные. Зато вместе не скучно.":"Ни разу. Вот о чём надо поговорить.","mid big"),el("div",{className:"gtwin pairs"},z.pl.map(u=>el("div",{},big(now(l.m[u]),"",u),el("b",{},nm(u)),tx(`${z.pts[u]||0} ${plural(z.pts[u]||0,"очко","очка","очков")}`,"note")))))}
    else K.push(el("h1",{className:"eq win mid"},z.win.length?z.win.includes(u0)&&z.win.length===1?"Победа твоя!":`Победа: ${names(z.win)}`:"Игра закончилась"),z.win[0]?big(now(l.m[z.win[0]]),"",z.win[0]):null,R.length>1&&!z.note?el("ol",{className:"ktab"},R.map((u,i)=>el("li",{style:`--k:${col(now(l.m[u]),u)}`},el("i",{},String(1+R.filter(o=>(z.pts[o]||0)>(z.pts[u]||0)).length)),av(now(l.m[u]),u),el("div",{},el("p",{},el("b",{},nm(u)),el("span",{},String(z.pts[u]||0))),el("u",{style:`--v:${Math.max(3,Math.round((z.pts[u]||0)/mx*100))}%`}))))):null);
    if(z.note&&!z.dan)K.push(tx(z.note,"mid note"));if(z.best)K.push(el("blockquote",{className:"equote"},el("small",{},z.best.q),el("p",{},`«${z.best.t}»`),el("small",{},"Лучшая фраза, "+nm(z.best.by))));
    // как эта игра сдвинула характер
    const id=l.id,ms=Team.cached(id),mine=ms.find(m=>m.uid===Team.me(id));if(mine&&ms.length>1)Play.load(id).then(async P=>{await Know.loadAll(P,ms);const D=Drift.of(mine,P,ms),r=D&&D.L.filter(q=>z.pl.includes(q.f.o)).sort((a,b)=>b.n-a.n)[0];if(r&&bond.isConnected)bond.replaceChildren(el("div",{className:"sec"},el("h3",{},"Друзья тебя меняют"),driftRows([r])))}).catch(()=>{});
    const ask=!Net.me.msg&&v8("6.9")&&!mem.get("tg_asked",0)?el("div",{className:"gpow"},el("p",{},"Сказать, когда друзья снова позовут? Пишу только об этом."),el("div",{className:"row duo2"},btn("btn","Да, скажи",()=>{mem.set("tg_asked",1);ask.remove();T.requestWriteAccess(ok=>{if(ok)Net.api("me",{msg:true}).then(r=>{Net.setMe(r.me);toast("Договорились")}).catch(()=>{})})}),btn("btn","Не надо",()=>{mem.set("tg_asked",1);ask.remove()}))):null;
    // друзья уже собирают новую игру: вместо «Ещё раз» дверь к ним
    upd=()=>{const G=L().game;put(again,G?[G.id,G.host,G.st,G.pl]:0,()=>G?card(done):el("div",{className:"row duo2"},press(first?"btn":"btn main","Ещё раз",async()=>{done();await act({k:"open",g:z.k})}),btn("btn","Другая игра",()=>picker(done))))};
    return el("div",{className:"eve"},...T0(K),first?el("div",{className:"gshell"},eggSvg(),el("h3",{},"Кто сидит в твоём яйце?"),tx("Пять вопросов, и появится твоя сущность со своей способностью.","mid"),el("div",{className:"row"},btn("btn main","Узнать",()=>{done();Egg5.ask()}))):null,
      again,bond,ask,el("div",{className:"foot gfoot"},btn("link","Во двор",()=>{done();openGroup(id)})));
  }
  // карточка игры на странице компании
  function card(then=()=>{}){
    const l=L(),G=l&&l.game;if(!G)return null;const g=GAME[G.k],free=G.pl.length<10&&!(G.st==="play"&&G.k==="pod"),to=()=>{then();nav(`?t=${l.id}&play=1`);open(l.id)};
    return el("div",{className:"glive"},el("div",{className:"gfaces"},G.pl.slice(0,6).map(u=>av(now(l.m[u]),u))),el("div",{},el("b",{},G.st==="wait"?G.host===me()?`Собираем «${g.n}»`:`${nm0(G.host)} собирает «${g.n}»`:`Идёт «${g.n}»`),G.pl.length>1?el("small",{},G.pl.map(nm).join(", ")):null),G.mine?btn("btn main","Вернуться в игру",to):free?press("btn main","Войти в игру",async()=>{then();await act({k:"join"});to()}):btn("btn","Посмотреть",to));
  }
  return{picker,open,paint,away,card,busy,alive,av,big,nm,nm0,names,now,screen,tint};
})();

// ——— общие детали страниц ———
const gmodal=()=>document.querySelector(".modal,.v3"),noName="Без имени";
const toggle=(t,on,f)=>{const b=press("sw",el("span",{},t),async()=>{const v=b.getAttribute("aria-checked")!=="true",r=await f(v);b.setAttribute("aria-checked",v);if(r&&r.me)Net.setMe(r.me)});b.setAttribute("role","switch");b.setAttribute("aria-checked",!!on);return b};
const powCard=(e,t)=>{const p=POW[powOf(e)];return el("div",{className:"gpow"},el("b",{},`${t||"Твоя способность"}: ${p.n}`),el("p",{},`«Вечер»: ${low(p.eve)}.`),el("p",{},`«Данетки»: ${low(p.dan)}.`))};
// несколько вопросов подряд в одном окне
function askRow(title,Q,end){
  const A=[],s=pop(title,el("div",{className:"gask3"}));if(!s)return;const box=s.body.firstChild,h=s.m.querySelector("h2");
  const put=(...k)=>{box.replaceChildren(...T0(k));s.m.scrollTop=0};
  const step=()=>{const i=A.length;if(i>=Q.length)return save();h.hidden=false;put(kdots(Q.length,i),el("h3",{className:"gq3"},Q[i].q),el("div",{className:"kopts"},Q[i].o.map((t,k)=>btn("opt",t,()=>{buzz();A.push(k);step()}))),i?el("div",{className:"mid"},btn("link","Назад",()=>{A.pop();step()})):null)};
  const save=async()=>{h.hidden=true;put(tx("Секунду…","mid big"));try{await end(A,put)}catch(e){if(!s.m.isConnected)return;put(tx(e.message,"mid big"),el("div",{className:"row"},btn("btn main","Ещё раз",save)))}};step();
}

// ——— яйцо: пять вопросов дают черновую сущность ———
const Egg5={
  ask(){
    const Q=["move","help","year","train","dog"].map(findQ);
    askRow("Кто сидит в твоём яйце?",Q.map(q=>({q:q.text,o:q.opts.map(o=>o.t)})),async(A,put)=>{
      const r=score(Q.map((q,i)=>({q,a:A[i]}))),{c,p}=r.ranked[0];await Net.send({id:c.id,z:r.z,p,draft:true});buzz("ok");setTimeout(()=>burst(innerWidth/2,innerHeight*.35,30),200);
      put(tx("Скорлупа треснула. Внутри","mid note"),Play3.big(c.id),el("h1",{className:"mid name"},c.n),tx(c.d,"mid"),powCard(c.id),el("div",{className:"row"},btn("btn main","Отлично",()=>{shut();if(document.body.dataset.view==="home")home()}),btn("btn","Проверить точно, 20 вопросов",()=>{shut();Egg5.full()})));
    });
  },
  // полный тест сайта; после него возвращаемся в ту же компанию
  full(){const id=view.group||null;session={got:[],invite:id};startQuiz(true)},
  box:()=>el("div",{className:"gshell"},eggSvg(),el("h3",{},"Кто сидит в твоём яйце?"),tx("Пять вопросов, и твоя сущность выйдет во двор."),el("div",{className:"row"},btn("btn main","Узнать",Egg5.ask)),btn("link","Сразу полный тест, 20 вопросов",Egg5.full))
};

// ——— «Какой ты сегодня?»: на сутки другая сущность и другая способность ———
const Mood=(()=>{
  const Q=[["Что сейчас внутри?",["Тихо и ровно","calm"],["Всё искрит, хочу приключений","thrill"],["Хочется лечь лицом в подушку","tired"],["Буря, трагедия и немного оперы","drama"],["Кипит","angry"],["Бабочки","love"]],
   ["Телефон пиликнул. Твоя первая мысль?",["Наверняка что-то хорошее","good"],["Ну что опять","angry"],["Что-то случилось","worry"],["Это тот самый человек?","love"],["Меня нет","tired"],["Ставлю сотню, что это друзья","thrill"]],
   ["Какая музыка играет в твоей сцене?",["Песня из лета, все подпевают","good"],["Одинокая скрипка под дождём","drama"],["Что-то тревожное, сейчас выскочит монстр","worry"],["Барабаны перед прыжком","thrill"],["Шум холодильника","tired"],["Лёгкое пианино, никто не спешит","calm"]]];
  const now=()=>{const m=Net.me&&Net.me.mood;return m&&byId(m.e)?m:null},set=b=>Net.save(b);
  const pickKey=A=>{const C={};A.forEach((a,i)=>{const k=Q[i][a+1][1];C[k]=(C[k]||0)+(i?1:1.5)});const g=(C.good||0)+(C.calm||0);return g>1.9?(C.good||0)>=(C.calm||0)?"good":"calm":Object.entries(C).filter(x=>x[0]!=="good"&&x[0]!=="calm").sort((a,b)=>b[1]-a[1])[0][0]};
  const again=()=>{if(!gmodal())redraw()};
  function redraw(){const v=document.body.dataset.view,q=new URLSearchParams(location.search);if(v==="page"&&q.get("me"))mineView();else Crew.settle()}
  function ask(){
    if(!Net.me.e)return Egg5.ask();if(now())return sheet1();
    askRow("Какой ты сегодня?",Q.map(([q,...o])=>({q,o:o.map(x=>x[0])})),async(A,put)=>{
      await set({mood:pickKey(A)});buzz("ok");const c=byId(Net.me.e),m=byId(Net.me.mood.e),same=c===m;
      put(same?Play3.big(c.id):el("div",{className:"gtwin"},Play3.big(c.id,"was"),Play3.big(m.id)),el("h1",{className:"mid eq win"},same?`Сегодня ты и есть ${c.n}`:`Сегодня ты ${m.n}`),tx(same?Net.me.mood.why:`Обычно ты ${c.n}. ${Net.me.mood.why}`,"mid"),same?null:powCard(m.id,"Способность на сегодня"),same?null:toggle("Показать друзьям во дворе",false,v=>Net.save({open:v})),el("div",{className:"row"},btn("btn main","Хорошо",()=>{shut();redraw()})));
    });
  }
  const back=()=>press("link","Вернуть обычную сущность",async()=>{await set({mood:null});shut();redraw()});
  function sheet1(){const m=now(),c=byId(m.e);pop(`Сегодня ты ${c.n}`,Play3.big(c.id),tx(m.why,"mid"),powCard(c.id,"Способность на сегодня"),m.e===Net.me.e?null:toggle("Показывать друзьям во дворе",m.open,v=>Net.save({open:v})),tx("К завтрашнему дню всё вернётся само.","note mid"),el("div",{className:"mid"},back()))}
  const door=wide=>{const m=now(),c=m&&byId(m.e),b=btn("door gold"+(wide?" wide":""),"",ask);b.append(c?el("span",{className:"dpic"},pic(c)):ico("sky"),el("span",{},el("b",{},c?`Сегодня ты ${c.n}`:"Какой ты сегодня?"),el("small",{},c?m.why:"Три вопроса, и на сутки в тебе другая сущность")));return b};
  return{ask,door,now,redraw:again};
})();

// ——— «Позвать»: свои внутри приложения, новые карточкой в чат Telegram ———
const Call=(()=>{
  const txt=()=>{const G=Net.L.game;return G?`Заходи, играем в «${GAME[G.k].n}»`:`Заходи в «${Net.L.name}», сыграем`};
  let spare=null; // Telegram не смог показать карточку: отправляем обычной ссылкой
  async function fresh(){
    const id=Net.L.id,plain=()=>share({title:Net.L.name,text:txt(),url:Team.link(id)});if(!v8("8.0"))return plain();
    let m;try{m=(await Net.api("card",{id})).msg}catch(e){return plain()}
    if(!spare)T.onEvent("shareMessageFailed",e=>{if(e&&e.error!=="USER_DECLINED")spare()});spare=plain;
    T.shareMessage(m,ok=>{if(ok){buzz("ok");toast("Карточка ушла");shut()}});
  }
  async function open(){
    const id=Net.L.id,box=el("div",{className:"glist"},tx("Загружаю…","note")),mine=el("div",{}),alone=Object.keys(Net.L.m).length<2,old=el("div",{className:"sec",hidden:!alone},el("h3",{},"Уже играли вместе"),box);
    pop("Позвать",el("div",{className:"row",style:"margin-top:0"},press("btn sky bigbtn","Выбрать чат в Telegram",fresh)),tx("Другу или в группу уйдёт карточка с кнопкой «Играть».","note mid"),mine,old);
    const say=f=>f.st==="wait"?f.msg?"Приглашение ушло":"Увидит, когда зайдёт":f.st==="no"?"Сегодня не получится":f.st==="off"?"Отменено. Снова можно завтра":f.msg?"Получит сообщение":"Увидит, когда зайдёт";
    const draw=async()=>{const {folks:F,own:O}=await Net.api("folks",{id});if(!box.isConnected)return;
      mine.replaceChildren(...(O.length?[el("div",{className:"sec"},el("h3",{},"Из компании, но не в игре"),el("div",{className:"glist"},O.map(f=>el("div",{},Play3.av(f.e,f.uid),el("div",{},el("b",{},f.n),el("small",{},f.on?"Сейчас здесь":f.called?"Сегодня уже звали":f.msg?"Получит сообщение":"Увидит, когда зайдёт")),
        f.msg&&!f.on&&!f.called?press("btn main","Позвать",async()=>{await Net.api("call",{id,uid:f.uid});buzz("ok");toast(`${f.n} получит сообщение`);await draw()}):null))))]:[]));
      old.hidden=!F.length&&!alone; // все, с кем была игра, уже в этой компании
      box.replaceChildren(...(F.length?F.map(f=>el("div",{},Play3.av(f.e,f.uid),el("div",{},el("b",{},f.n),el("small",{},say(f))),
      f.st==="wait"?f.mine?press("btn","Отменить",async()=>{await Net.api("uninvite",{id,uid:f.uid});await draw()}):null:f.st&&f.st!=="in"?null:press("btn main","Позвать",async()=>{const r=await Net.api("invite",{id,uid:f.uid});buzz("ok");toast(r.sent?`${f.n} получит сообщение`:`${f.n} увидит, когда зайдёт`);await draw()}))):[tx("После первой общей игры друзья появятся здесь, и звать их можно будет одним нажатием.","note")]))};
    try{await draw()}catch(e){old.hidden=false;box.replaceChildren(tx(e.message,"note"))}
  }
  return{open,fresh};
})();

// ——— компания: своя страница из тех же частей, что на сайте ———
const Crew=(()=>{
  let cur=null;
  const me=()=>Net.me.uid,ensure=id=>Net.L&&Net.L.id===id?Promise.resolve(Net.L):Net.enter(id);
  const sigOf=l=>JSON.stringify([l.name,Object.entries(l.m).map(([u,m])=>[u,m.n,m.e,m.now])]);
  const gsig=l=>JSON.stringify([l.game&&[l.game.id,l.game.st,l.game.host,l.game.pl],l.last&&[l.last.id,mem.get("tg_seen_"+l.id,0)]]);
  const today1=m=>{const x=Net.L.m[m.o],c=x&&x.now&&byId(x.now);return c?{...m,h:CHARS.indexOf(c)}:m};
  const toPlay=id=>{nav(`?t=${id}&play=1`);Play3.open(id)};

  // openGroup сайта приводит сюда
  function open(id,seen){
    if(Net.L&&Net.L.id===id)return new URLSearchParams(location.search).get("play")&&Play3.busy()?Play3.open(id):page(id,seen);
    view={group:id};root.style.setProperty("--c","#ff4c9a");const host=el("div",{className:"page"});show("page",host);Scene.to(.72);
    const go=()=>{host.replaceChildren(panel(tx("Ищем твоих…","mid big")));Net.enter(id).then(()=>{if(host.isConnected)open(id,seen)}).catch(e=>{if(host.isConnected)host.replaceChildren(panel(el("h2",{},e.net?"Нет связи":"Не открылось"),tx(e.message,"big"),el("div",{className:"row"},btn("btn main","Ещё раз",go),btn("btn","На главную",home))))})};go();
  }
  function page(id,seen){
    view={group:id,tab:view.group===id?view.tab:0};root.style.setProperty("--c","#ff4c9a");
    const host=el("div",{className:"page tgroup"}),slot=el("div",{className:"gslot"}),P=cur={id,sig:"",gs:"",box:null,alive:()=>host.isConnected&&view.group===id&&!view.play,room:()=>!!P.inRoom};show("page",host);Scene.to(.72);
    const call=()=>Call.open();
    P.game=()=>{const s=gsig(Net.L);if(s===P.gs)return;P.gs=s;const G=Play3.card();slot.replaceChildren(...T0([G,el("div",{className:"row duo2"},G?null:btn("btn main bigbtn","Играть",()=>Play3.picker()),btn("btn sky"+(G?" wide2":" bigbtn"),"Позвать",call))]))};
    P.draw=fresh=>{
      const l=Net.L,ms=Team.cached(id),n=ms.length,fit=n?groupFit(ms):null,mine=ms.find(m=>m.uid===Team.me(id))||null,A=Object.keys(l.m),eggs=A.filter(u=>!l.m[u].e),out=el("p",{className:"ok mid","aria-live":"polite"}),left=Math.max(0,10-A.length);
      P.sig=sigOf(l);P.gs="";Team.seen(id,n);paintMe();host.querySelector(".ywrap")?.end();
      const all={ms,fit,size:10,me:Team.me(id),fresh,call:left?call:null},ctx=n>1?{id,ms,fit,mine,left,size:10,out,call,box:inside(all),again:()=>page(id)}:null,r=ctx&&ROOMS[roomOf()];P.box=ctx&&ctx.box;P.inRoom=!!r;
      if(r)return host.replaceChildren(panel(...T0(roomView(ctx,r))));if(roomOf())setUrl("?t="+id);
      P.game();
      host.replaceChildren(...T0([hop(id),panel(...T0([n>1?tx(l.name,"mid note"):null,el("h2",{className:"mid"},n>1?`«${fit.top[0]}»`:l.name),slot,
        Net.me.e?null:Egg5.box(),n?yard(ms.map(today1)):null,
        eggs.length&&(eggs.length>1||eggs[0]!==me())?el("div",{className:"eggs"},tx("Ещё в яйце. Играть можно и так.","note mid"),el("div",{},eggs.slice(0,12).map(u=>el("span",{},eggFor(Play3.tint(u)),el("b",{},Play3.nm(u)))))):null,
        n>1?hub(ctx):n?el("div",{className:"doors"},Mood.door(true),levelCard(id,n,call)):null,
        el("div",{className:"foot",style:"margin-top:26px"},btn("link",`Кто внутри: ${A.length}`,people),btn("link","Мои компании",companies),btn("link","На главную",home))]))]));
    };
    P.draw(seen);
  }
  // пришло новое с сервера
  function sync(l,o){
    if(o&&o.id===l.id){
      const A=Object.keys(l.m),born=A.find(u=>u!==me()&&o.m[u]&&!o.m[u].e&&l.m[u].e),came=A.find(u=>!o.m[u]&&u!==me()),G=l.game,G0=o.game;
      if(G&&(!G0||G0.id!==G.id)&&G.host!==me()&&!Play3.alive()){buzz();toast(`${l.m[G.host]?l.m[G.host].n:"Друг"} собирает «${GAME[G.k].n}»`)}
      else if(Play3.alive()){}else if(came)toast(`${l.m[came].n} теперь с вами`);else if(born)toast(`${l.m[born].n}: из яйца появляется ${byId(l.m[born].e).n}`);
      // ждали начала на странице компании: заходим вместе со всеми
      if(G&&G.mine&&G.st==="play"&&G0&&G0.id===G.id&&G0.st==="wait"&&!Play3.alive()&&cur&&cur.alive()){shut();return toPlay(l.id)}
    }
    if(Play3.alive())return Play3.paint();
    if(!cur||!cur.alive())return Home.sync();
    if(!gmodal())settle();
  }
  function settle(){const l=Net.L;if(!l||!cur||!cur.alive()||l.id!==cur.id||cur.room())return;if(sigOf(l)!==cur.sig){const y=scrollY;cur.draw();scrollTo(0,y)}else cur.game()}
  function people(){
    const l=Net.L,A=Object.keys(l.m).sort((a,b)=>(b===me())-(a===me())||l.m[b].on-l.m[a].on),box=cur&&cur.box;
    pop(`Кто внутри: ${A.length}`,el("div",{className:"glist"},A.map(u=>{const m=l.m[u],c=byId(m.e),now=m.now&&byId(m.now),x=Team.cached(l.id).find(q=>q.o===u);
      return el(c?"button":"div",c?{type:"button",onclick:()=>{shut();box&&x?box.person(x):open3D(c)}}:{},Play3.av(m.now||m.e,u),el("div",{},el("b",{},u===me()?`${m.n} (ты)`:m.n),el("small",{},c?now?`Сегодня ${now.n}, обычно ${c.n}`:c.n:"Ещё в яйце")),m.on?el("em",{},"здесь"):null)})),
      el("div",{className:"row"},btn("btn sky","Позвать",Call.open)),el("div",{className:"foot",style:"margin-top:14px"},l.chat?null:btn("link","Переименовать",rename),btn("link","Выйти из компании",leave)));
  }
  const field=(t,v,b,f)=>{const i=el("input",{type:"text",maxLength:40,value:v||"",placeholder:"Например, Двор",id:"crewname",autocomplete:"off",enterKeyHint:"done"}),go=press("btn main",b,()=>f(i.value));i.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter")go.click()});return pop(t,el("div",{className:"join"},el("label",{htmlFor:"crewname"},"Название"),i,el("div",{className:"row"},go)))};
  const rename=()=>field("Как назвать компанию",Net.L.name,"Сохранить",async t=>{await Net.act({k:"name",t});shut();settle()});
  const leave=()=>pop(`Выйти из «${Net.L.name}»?`,tx("Твои ответы, истории и связи здесь сотрутся."),el("div",{className:"row duo2"},press("btn wine","Выйти",async()=>{const id=Net.L.id;await Team.leave(id);shut();toast("Тебя больше нет в этой компании.");Net.list.length?companies():home()}),btn("btn","Остаться",shut)));
  const make=async name=>{const r=await Net.api("make",name?{name}:{});Net.take(r.lobby,true);Net.live();return Net.L};
  const fresh=(then=id=>openGroup(id))=>field("Новая компания","","Собрать",async t=>{const l=await make(t);shut();then(l.id)});
  // выбрать компанию и что-то в ней сделать: пусто — создаём, одна — сразу, много — спрашиваем
  function choose(title,then){
    const A=Net.list;if(!A.length)return make().then(l=>then(l.id)).catch(e=>toast(e.message));if(A.length===1)return ensure(A[0].id).then(()=>then(A[0].id)).catch(e=>toast(e.message));
    pop(title,el("div",{className:"glist"},A.map(l=>{const b=press("",[faceRow(l),el("div",{},el("b",{},l.name),el("small",{},people1(l.n)))],async()=>{await ensure(l.id);shut();then(l.id)});return b})),el("div",{className:"row"},btn("btn","Новая компания",()=>fresh(then))));
  }
  const people1=n=>`${n} ${plural(n,"человек","человека","человек")}`,faceRow=l=>{const ms=Team.cached(l.id),m=ms.find(q=>q.uid!==Team.me(l.id))||ms[0];return Play3.av(m?ent(m).id:null,l.id)}; // лицо друга: своё во всех компаниях одинаковое
  // «Играть с друзьями»
  function play(k){
    choose("С кем играем?",async id=>{
      if(Net.L.game)return toPlay(id);if(!k){openGroup(id);return Play3.picker()}
      try{await Net.act({k:"open",g:k});toPlay(id)}catch(e){toast(e.message)}
    });
  }
  const invite=()=>choose("Куда позвать?",id=>{openGroup(id);Call.open()});
  const goTo=async(id,g)=>{try{await ensure(id);g&&Net.L.game?toPlay(id):openGroup(id)}catch(e){toast(e.message)}};
  Net.listen(sync);
  return{open,people,fresh,play,invite,settle,goTo,make,people1};
})();

// ——— сайт: те же страницы, но компании теперь из Telegram ———
group=(id,seen)=>Crew.open(id,seen);
form=id=>id?openGroup(id):Crew.play();
callFriends=()=>Crew.invite();
sweep=async on=>{if(Date.now()-sweepT<2e4)return;sweepT=Date.now();try{const s=JSON.stringify([Net.list,Net.inv]);await Net.home();if(JSON.stringify([Net.list,Net.inv])!==s)on()}catch(e){}};
callCard=function(id){
  const i=Net.inv.find(x=>x.id===id),ms=Team.cached(id);if(!i)return null;
  const box=el("div",{className:"crew call gcall"},el("div",{className:"go"},ms.length?faces(ms):null,el("b",{},i.name),el("small",{},`${i.by} зовёт${i.game?` в «${GAME[i.game].n}»`:""}. Внутри: ${i.n}`)),el("div",{className:"row duo2"},press("btn main","Войти",()=>Crew.goTo(id,true)),btn("btn","Не сейчас",()=>{Team.drop(id);paintMe();const s=box.closest(".sec");box.remove();if(s&&!s.querySelector(".crew"))s.remove()})));return box;
};
companies=function(){
  nav("?my=1");view={my:1};root.style.setProperty("--c","#ff4c9a");const host=el("div",{className:"page mycos"});show("page",host);Scene.to(.72);
  const card=l=>{const ms=Team.cached(l.id),me=ms.find(m=>m.uid===Team.me(l.id)),n=ms.length,g=l.game&&Date.now()-l.t<18e5?l.game:null,PL=Play.get(l.id),wt=me&&n>1?Play.waiting(PL,ms,me).length:0;
    return el("div",{className:"crew"},el("button",{type:"button",className:"go",onclick:()=>g?Crew.goTo(l.id,true):openGroup(l.id)},row(l,ms),el("b",{},l.name,n>1&&me?Fire.svg(Fire.of(PL,ms)):null),el("small",{},Crew.people1(l.n)+(n>1?`, связь ${groupFit(ms).total}%`:"")+(me?`. Ты здесь ${ent(me).n}`:"")),
      g?el("em",{className:"waits"},`${g.st==="wait"?"Собирают":"Идёт"} «${GAME[g.k].n}»`):wt?el("em",{className:"waits"},`${wt} ${plural(wt,"вопрос ждёт","вопроса ждут","вопросов ждут")} тебя`):null))};
  const row=(l,ms)=>{const F=ms.length?faces(ms,Team.fresh(l.id)):el("span",{className:"faces"}),k=Math.min(6-Math.min(6,ms.length),l.n-ms.length);for(let i=0;i<k;i++)F.append(Play3.av(null,l.id+i));return F};
  const draw=()=>{const L=Net.list;host.replaceChildren(panel(...T0([el("h1",{className:"mid ask"},"Мои компании"),tx(L.length||Net.inv.length?"Друзья, семья, работа. Сущность одна, а роль везде разная.":"Собери первую: хватит одного друга.","mid"),callsBox(),L.length?el("div",{className:"sec"},el("div",{className:"crews"},L.map(card))):null,
    el("div",{className:"row"},btn("btn main","Собрать новую компанию",()=>Crew.fresh())),meEverywhere(),el("div",{className:"foot",style:"margin-top:22px"},myLast()?btn("link","Моя сущность",mineView):null,btn("link","На главную",home))])))};
  draw();Net.home().then(()=>{if(host.isConnected&&!gmodal())draw()}).catch(()=>{});
};
// после теста: сущность уже во всех компаниях, вписывать имя и ссылку не нужно
joinBox=function(r,id){
  const A=Net.list,l=id&&A.find(x=>x.id===id)||(A.length===1?A[0]:null);
  return el("div",{className:"join"},el("h3",{},A.length?"Друзья уже видят тебя":"Теперь к друзьям"),tx(A.length?"Твоя сущность вышла во двор во всех твоих компаниях.":"Собери своих, до десяти человек. Они увидят, кто вы друг другу."),
    el("div",{className:"row duo2"},l?btn("btn main",`Открыть «${l.name}»`,()=>{Run.clear();openGroup(l.id)}):btn("btn main","Играть с друзьями",()=>{Run.clear();Crew.play()}),btn("btn sky","Позвать",()=>{Run.clear();Crew.invite()})));
};
nextBox=function(c,p,z,out){
  const step=(n,t,s,cls,on)=>el("button",{type:"button",className:"next "+cls,onclick:on},el("i",{},n),el("span",{},el("b",{},t),el("small",{},s)));
  return el("div",{className:"nexts"},el("h3",{className:"mid"},"Самое весёлое впереди. Что дальше?"),
    step("1","Сыграй с друзьями","У твоей сущности есть способность, и в играх она работает","acid",()=>{Run.clear();Crew.play()}),
    step("2","Проверь, кто тебя знает","Десять вопросов о себе, а друзья угадывают","pink",()=>openKnow(null)),
    step("3","Сравнись с одним человеком","Друзья, пара, соседи или работа: кто вы друг другу","cyan",()=>shareMe(c,p,z,out)));
};
const mineView0=mineView;
mineView=function(){
  mineView0();const r=app.querySelector(".row.mine"),l=myLast();if(!r||!l)return;
  r.before(...T0([l.draft?el("div",{className:"gshell"},tx("Пока это набросок по пяти ответам."),el("div",{className:"row"},btn("btn sky","Проверить точно, 20 вопросов",()=>{setUrl();startQuiz()}))):null,el("div",{className:"doors"},Mood.door(true)),powCard((Mood.now()||{e:l.id}).e)]));
  const F=app.querySelectorAll(".foot");F[F.length-1].prepend(btn("link","Настройки",Settings.open));
};

// ——— главная: сначала компания и игры, ниже весь сайт как был ———
const Home=(()=>{
  const home0=home;let top=null;const LIVE1=18e5;
  const row=(g,k)=>{const b=btn("door wide "+g.c,"",()=>Crew.play(k));b.append(ico(g.i),el("span",{},el("b",{},g.n),el("small",{},`${g.t}. Вас ${g.w}.`)));return b};
  function box(){
    const run=Net.list.find(l=>l.game&&Date.now()-l.t<LIVE1),i=Net.inv[0];
    if(run){const b=btn("bann",run.game.st==="wait"?`Собираем «${GAME[run.game.k].n}»`:`Идёт «${GAME[run.game.k].n}»`,()=>Crew.goTo(run.id,true));b.append(el("span",{},`${run.name}. Войти`));return b}
    if(i)return el("div",{className:"tginv"},el("p",{},el("b",{},i.by),` зовёт в «${i.name}»`),el("div",{className:"row duo2"},press("btn main","Войти",()=>Crew.goTo(i.id,true)),btn("btn","Не сейчас",()=>{Team.drop(i.id);paintMe();sync()})));
    return null;
  }
  // сверху одно: идущая игра, приглашение или то, что показал бы сайт
  function sync(){if(document.body.dataset.view!=="home"||!top||!top.isConnected)return;const b=box(),k=b?b.textContent:"";if(top.dataset.k===k)return;top.dataset.k=k;top.replaceChildren(...T0([b||top.own]));fitTop()}
  // на маленьком телефоне карточке сверху уступают место: сначала подзаголовок, потом подпись под яйцом
  function fitTop(){const h=document.querySelector(".hero"),n=h&&h.querySelector(".gname"),g=$("gate");if(!n||!g||!top||!top.isConnected)return;h.classList.remove("tight","tighter");h.classList.toggle("tight",!!top.firstChild&&Scene.tall.matches&&Fit.s<720);Scene.lift();const a=n.getBoundingClientRect(),b=g.getBoundingClientRect();h.classList.toggle("tighter",a.top<b.top+b.height*(Scene.tall.matches?.8:.86))}
  Fit.on(()=>{if(document.body.dataset.view==="home")fitTop()});
  home=function(){
    home0();const cta=app.querySelector(".cta"),main=cta.querySelector(".btn.main"),sky=cta.querySelector(".btn.sky"),own=cta.querySelector(".bann");
    main.before(top=el("div",{className:"tgtop"}),btn("btn main","Играть с друзьями",()=>Crew.play()));if(myLast()&&!myLast().draft)main.remove();else{main.className="btn sky";sky.remove()} // сущность уже есть: тест ждёт на её странице, здесь важнее друзья
    if(own)own.remove();top.own=own;top.dataset.k="-";sync();
    app.querySelector(".hero .lead").textContent="Собери своих и сыграйте. У каждого внутри своя сущность, и она меняет игру.";
    const first=app.querySelector(".home>.panel");first.replaceWith(panel(el("h2",{},"Три игры для своей компании"),tx("От двух до десяти человек, рядом или в разных городах. Тест проходить не обязательно."),el("div",{className:"doors"},Object.entries(GAME).map(([k,g])=>row(g,k))),
      el("ol",{className:"steps"},el("li",{},el("h3",{},"Позови своих"),tx("Выбери чат или друга прямо в Telegram.")),el("li",{},el("h3",{},"Сыграйте"),tx("Каждый со своего телефона. У каждой сущности своя способность.")),el("li",{},el("h3",{},"Смотрите, что будет"),tx("Кто проспит, кто всех разбудит, кто знает тебя лучше мамы и как вы меняете друг друга.")))));
    app.querySelector(".home>.foot").insertBefore(btn("link","Настройки",Settings.open),app.querySelector(".home>.foot>.seccount"));
  };
  const look=()=>{if(document.hidden||gmodal()||!Net.me)return;const v=document.body.dataset.view;if(v==="home")Net.home().then(sync).catch(()=>{})};
  setInterval(look,25e3);document.addEventListener("visibilitychange",look);
  return{sync};
})();

// ——— настройки ———
const Settings={
  open(){
    const m=Net.me;pop("Настройки",el("div",{className:"gset"},toggle("Писать мне, когда зовут друзья",m.msg,async v=>{if(v)await Settings.write();return Net.api("me",{msg:v})}),toggle("Меня можно звать",!m.deaf,v=>Net.api("me",{deaf:!v}))),
      el("div",{className:"foot",style:"margin-top:18px"},btn("link","Перенести с сайта",Settings.bring),btn("link","Как работает тест",()=>{shut();openHow()}),btn("link","Удалить мои данные",Settings.erase)));
  },
  // разрешение писать в личку: спрашивает сам Telegram
  async write(){if(!v8("6.9"))return;const ok=await new Promise(r=>T.requestWriteAccess(r));if(!ok)throw new Error("Telegram не дал разрешение")},
  bring(){
    const i=el("input",{type:"url",placeholder:"Ссылка с сайта",id:"bringurl",autocomplete:"off"}),go=press("btn main","Перенести",async()=>{
      let u;try{u=new URL(i.value.trim())}catch(e){throw new Error("Это не похоже на ссылку")}const q=u.searchParams,h=new URLSearchParams(u.hash.slice(1)),c=byId(q.get("r")||(/\/r\/([a-z]+)\.html$/.exec(u.pathname)||[])[1]||""),z=unhexZ(q.get("k"));
      if(c){const p=parseInt(q.get("p"),10);await Net.send({id:c.id,z:z||c.s,p:p>0&&p<100?p:80});shut();toast(`Готово. Ты ${c.n}`);return mineView()}
      if(q.get("t")){const l=await Crew.make(nameOk(h.get("c"),20)||"Компания с сайта");shut();openGroup(l.id);return Call.open()}throw new Error("В этой ссылке нет ни сущности, ни компании")});
    pop("Перенести с сайта",tx("Вставь ссылку на свой результат, и сущность переедет сюда. Или ссылку на компанию: соберу такую же, а друзья войдут сами."),el("div",{className:"join"},i,el("div",{className:"row"},go)));
  },
  erase(){
    pop("Удалить всё о тебе?",tx("Сущность, компании, связи, фразы и ответы сотрутся. Вернуть их нельзя."),el("div",{className:"row duo2"},press("btn wine","Удалить навсегда",async()=>{await Net.quiet(async()=>{while(!(await Net.api("erase",{sure:true})).gone);});Net.L=null;mem.wipe();shut();document.body.dataset.view="page";app.replaceChildren(el("div",{className:"page"},panel(el("h2",{className:"mid"},"Всё стёрто"),tx("Можно закрыть приложение.","mid big"))));$("top").hidden=true}),btn("btn","Отмена",shut)));
  }
};

// ——— картинка для сторис: в Telegram её присылает бот, оттуда она уходит куда угодно ———
picSheet=function(title,job,name,alt){
  const say=el("p",{className:"ok mid","aria-live":"polite"},"Рисую…"),box=el("div",{className:"story"}),s=sheet(title,box,say);if(!s)return;
  job().then(b=>{
    if(!s.m.isConnected)return;box.replaceChildren(el("img",{src:URL.createObjectURL(b),alt}));say.textContent="Бот пришлёт картинку. Её можно переслать друзьям или поставить в сторис.";
    s.body.append(el("div",{className:"row"},press("btn main","Прислать мне в чат",async x=>{if(!Net.me.msg){await Settings.write();Net.setMe((await Net.api("me",{msg:true})).me)}await Net.pic(b);buzz("ok");x.textContent="Прислать ещё раз";say.textContent="Готово. Картинка в чате с ботом."})));
  }).catch(()=>{say.textContent="Не получилось нарисовать. Проверь интернет и попробуй ещё раз."});
};

// ——— гайд: компания и игры впереди ———
(()=>{
  const [test,born,two,know,team,ask,eve,drift]=GUIDE.splice(0),t=(g,a,b)=>[a||g[0],b||g[1],g[2]];
  GUIDE.push(t(team,"Собери компанию","Нажми «Позвать» и выбери чат. До десяти человек, и у каждой компании свой двор."),t(eve,"Сыграйте вместе","«Вечер», «Данетки» и «Подменыш». Каждый со своего телефона, рядом или в разных городах."),t(test,0,"Обычная жизнь, около четырёх минут. Играть можно и без теста, но тогда ты в яйце."),t(born,"Из яйца появится твоя сущность","Их 42, и одна очень похожа на тебя. У неё есть способность, и она работает в играх."),
    ["Каждый день ты разный","Три вопроса, и на сутки в тебе другая сущность. Завтра вернётся твоя.",()=>[el("div",{className:"gtwo"},sil(9),el("b",{},"→"),sil(23)),el("div",{className:"gmodes"},["Драма","Злость","Азарт","Тревога"].map(x=>el("span",{},x)))]],
    t(two),t(know,0,"Ответь на десять вопросов о себе. Друзья угадывают, а ты видишь таблицу."),t(ask),t(drift));
})();

// ——— запуск в Telegram ———
mem.wipe=()=>{for(const [s,p] of [[()=>localStorage,/^tg3_/],[()=>sessionStorage,/^(aew|tg)_/]])try{const x=s();Object.keys(x).filter(k=>p.test(k)).forEach(k=>x.removeItem(k))}catch(e){}};
const once=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
document.querySelectorAll("#bg source").forEach(s=>s.srcset=s.dataset.srcset);document.querySelectorAll("#bg img").forEach(i=>i.src=i.dataset.src); // игра уже здесь, теперь фон
history.scrollRestoration="manual";root.classList.add("tg");
$("brand").onclick=()=>{Run.leave();home()};$("statsBtn").onclick=openStats;$("meBtn").onclick=openMe;$("guideBtn").onclick=()=>openGuide(0);$("teamsBtn").onclick=()=>{Run.leave();companies()};
document.addEventListener("touchstart",()=>{},{passive:true});
function route(){
  const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1)),c=q.get("r")&&byId(q.get("r")),run=Run.here()&&Run.read(),n=nameOk(h.get("n"));
  if(run){Run.resume(run);return quiz()}
  if(c){const p=parseInt(q.get("p"),10);return friendView(c,p>=1&&p<=99?p:null,unhexZ(q.get("k")),n)}
  if(Team.okId(q.get("w"))){const w=q.get("w");return Mirror.own()===w?openMirror():lookView(w,q.get("e")&&byId(q.get("e")),unhexZ(q.get("k")),n)}
  if(q.get("k")==="new")return makeKnow();if(Team.okId(q.get("k")))return guessView(q.get("k"));
  if(q.get("t"))return group(q.get("t"));if(q.get("my"))return companies();if(q.get("me")&&myLast())return mineView();home();
}
// «Назад»: сначала закрываем окно, потом выходим на шаг выше
function goBack(){
  const x=document.querySelector(".v3 .x")||document.querySelector(".modal .x");if(x)return x.click();
  if(view.group&&(view.play||roomOf()))return openGroup(view.group);Run.leave();home();
}
addEventListener("popstate",()=>{document.querySelectorAll(".modal .x,.v3 .x").forEach(b=>b.click());route()});
(async()=>{
  const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1));let init=h.get("tgWebAppData")||"";
  // библиотека Telegram бывает медленной: ждём её не дольше пяти секунд
  for(let i=0;i<50&&!(window.Telegram&&Telegram.WebApp)&&!window.noTelegram;i++)await wait(100);
  T=window.Telegram&&Telegram.WebApp||null;init=T&&T.initData||init;
  const DEV=v=>{try{return LOCAL?v?localStorage.setItem("dev_tg",v):localStorage.getItem("dev_tg"):null}catch(e){return null}};
  let dev=once("tg_dev")||DEV();if(LOCAL&&q.get("dev")){dev=JSON.stringify([q.get("dev"),q.get("name")||"Игрок"]);once("tg_dev",dev);DEV(dev)} // показ на Маке помнит, кто вы, и после перезапуска вкладки
  if(!init&&LOCAL&&dev){const [id,name]=JSON.parse(dev);init=await fetch(`/_init?id=${id}&name=${encodeURIComponent(name)}`).then(r=>r.text())}
  if(!init){document.body.dataset.view="page";$("top").hidden=true;app.replaceChildren(el("div",{className:"page"},panel(el("h2",{className:"mid"},"Это игра в Telegram"),tx("Открой её там: здесь не видно, кто ты.","mid big"),el("div",{className:"row"},el("a",{className:"btn main",href:BOTURL},"Открыть в Telegram")))));return}
  try{if(T&&T.initData){T.ready();T.expand();if(v8("6.1")){T.BackButton.onClick(goBack);T.setBackgroundColor("#070512")}if(v8("6.9"))T.setHeaderColor("#070512"); // раньше 6.9 свой цвет шапки вызывает ошибку
    if(v8("8.0"))T.onEvent("activated",()=>{if(Net.L&&!document.hidden)Net.live()}); // приложение развернули: сразу узнаём, что пропустили
    if(v8("7.7"))T.disableVerticalSwipes();if(v8("7.0")){T.SettingsButton.onClick(()=>Net.me&&Settings.open());T.SettingsButton.show()}}}catch(e){}
  if(v8("6.1")){const f=()=>{const on=document.body.dataset.view!=="home"||!!gmodal();on?T.BackButton.show():T.BackButton.hide()};new MutationObserver(f).observe(document.body,{childList:true,attributes:true,attributeFilter:["data-view"]});f()}
  // окно закрыли: показываем то, что пришло за это время
  new MutationObserver(()=>{if(!gmodal())setTimeout(()=>{if(!gmodal())Crew.settle()},0)}).observe(document.body,{childList:true});
  Net.begin(init);let start=Net.cleanStart(q.get("s")||q.get("tgWebAppStartParam")||h.get("tgWebAppStartParam")||T&&T.initDataUnsafe&&T.initDataUnsafe.start_param||"");
  if(start&&once("tg_used")===start+init.slice(-24))start="";else if(start)once("tg_used",start+init.slice(-24));
  let r;for(;;){try{r=await Net.hello(start);break}catch(e){document.body.dataset.view="page";await new Promise(ok=>app.replaceChildren(el("div",{className:"page"},panel(el("h2",{className:"mid"},e.auth?"Нужно открыть заново":"Нет связи"),tx(e.message,"mid big"),e.auth?null:el("div",{className:"row"},btn("btn main","Ещё раз",ok))))))}}
  try{await Promise.race([Promise.all(["800 40px Tektur","700 20px Tektur","400 17px Onest","600 17px Onest","700 17px Onest"].map(f=>document.fonts.load(f,"Сущность 1"))),wait(1000)])}catch(e){}
  if(r.lobby){Net.live();nav("?t="+r.lobby.id+(r.lobby.game?"&play=1":""));group(r.lobby.id)}
  else if(start==="know")openKnow(null);else{const u=start&&fromBot(start);if(u)setUrl(location.pathname+u);route()}
  if(r.oops)toast(r.oops);else if(Net.brought)toast(`Твоя сущность с сайта уже здесь: ${Net.brought}`);
  Stats.visit();
})();
