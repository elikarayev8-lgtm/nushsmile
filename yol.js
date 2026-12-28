// "Get" basandan sonra: yolda olanda çatmağı yoxlayır, çatandan sonra qiymətləndirməni yandan göstərir
(()=>{
const C=window.AYAR||{},HOUR=36e5,map=/xerite/.test(location.pathname),onAcc=/hesab/.test(location.pathname);
const has=()=>{try{return Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))}catch(e){return false}};
let sb,box,S={trip:null,rate:[]},open=false,asking=false,msg='',tm,last=0;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const hid=()=>{try{return JSON.parse(sessionStorage.getItem('ns-hid')||'[]')}catch(e){return[]}},hide=i=>{try{sessionStorage.setItem('ns-hid',JSON.stringify([...hid(),i]))}catch(e){}};
async function client(){if(sb)return sb;if(window.NS?.sb)return sb=NS.sb;if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='supabase.js';s.onload=ok;s.onerror=no;document.head.append(s)});return sb=window.supabase.createClient(C.url,C.key)}
const rpc=async(n,a)=>{const{data,error}=await(await client()).rpc(n,a);if(error)throw error;return data};
function place(){if(!box)return;const d=document.getElementById('op1'),h=d?.open?d:document.body;if(box.parentNode!=h)h.append(box)}
function draw(){
if(!box){box=document.createElement('aside');box.id='yol';box.setAttribute('aria-live','polite');const st=document.createElement('style');st.textContent=`#yol{position:fixed;z-index:4;right:0;${map?'top:112px':'bottom:88px'};width:min(300px,calc(100vw - 48px));font:16px/1.4 system-ui,"Segoe UI",sans-serif;color:#edf0f0;text-align:left;display:grid;justify-items:end}#yol[hidden]{display:none}#yol .c{width:100%;background:#2f363a;border-radius:18px 0 0 18px;padding:16px;display:grid;gap:12px;box-shadow:0 6px 28px #0009;animation:yol .3s ease-out}#yol p{margin:0}#yol b{font-size:17px}#yol .s{font-size:14px;color:#b3bbbf}#yol .r{display:flex;gap:8px}#yol button,#yol a{font:inherit;font-weight:600;border:0;cursor:pointer;min-height:44px;border-radius:12px;padding:0 16px;background:#454d52;color:#fff;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}#yol .g{background:#25806a;flex:1}#yol .t{background:#f2a93b;color:#16191b;border-radius:14px 0 0 14px;gap:7px;box-shadow:0 4px 18px #0008}#yol button:disabled{opacity:.6}@keyframes yol{from{transform:translateX(100%)}}@media(prefers-reduced-motion:reduce){#yol .c{animation:none}}`;document.head.append(st);const d=document.getElementById('op1');if(d)new MutationObserver(place).observe(d,{attributes:true,attributeFilter:['open']})
box.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.y;if(a=='go')check(true);else if(a=='end'){b.disabled=true;await rpc('end_trip',{t:S.trip.id}).catch(()=>{});msg='';refresh()}else if(a=='open'){open=true;draw()}else if(a=='x'){hide(S.rate.find(r=>!hid().includes(r.id))?.id);open=false;msg='';draw()}else if(a=='ok'){msg='';draw()}}}
const r=S.rate.find(r=>!hid().includes(r.id)),star='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2l3 6.500 7 .9-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.9z"/></svg>';let h='';
if(S.trip)h=`<div class="c"><p><span class="s">Yoldasınız</span><br><b>${E(S.trip.venue)}</b></p>${msg?`<p class="s">${E(msg)}</p>`:'<p class="s">Çatanda basın, yerinizi bir dəfə yoxlayaq.</p>'}<div class="r"><button class="g" data-y="go" ${asking?'disabled':''}>${asking?'Yoxlanır…':'Çatdım'}</button><button data-y="end">Getmirəm</button></div></div>`;
else if(msg)h=`<div class="c"><p>${E(msg)}</p><button data-y="ok">Oldu</button></div>`;
else if(r&&!onAcc)h=open||Date.now()-new Date(r.at)>=HOUR?`<div class="c"><p><span class="s">Necə idi?</span><br><b>${E(r.venue)}</b></p><div class="r"><a class="g" href="hesab.html#rey=${r.id}">Qiymətləndir</a><button data-y="x">Sonra</button></div></div>`:`<button class="t" data-y="open" aria-label="${E(r.venue)} üçün qiymətləndirmə">${star}Qiymətləndir</button>`;
box.innerHTML=h;box.hidden=!h;place()}
const pos=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(ok,no,{enableHighAccuracy:true,timeout:15000,maximumAge:20000}):no({code:2}));
async function check(tap){if(!S.trip||asking)return;asking=true;last=Date.now();if(tap)draw();try{const p=await pos(),r=await rpc('check_arrival',{t:S.trip.id,la:p.coords.latitude,lo:p.coords.longitude,acc:p.coords.accuracy});
if(r.arrived){msg='Çatdınız, nuş olsun! Sonra burada necə olduğunu yaza bilərsiniz.';asking=false;await refresh();dispatchEvent(new Event('ns-gelis'));return}
if(tap)msg=r.weak?'Yeriniz dəqiq tapılmadı. Pəncərəyə yaxın yerdə yenidən basın.':`Hələ restorana təxminən ${r.m>=1000?String(r.m/1000).replace('.',',')+' km':r.m+' m'} var.`}
catch(e){if(tap)msg=e?.code==1?'Yer icazəsi bağlıdır. Brauzerin ayarlarında bu sayt üçün açın.':e?.code?'Yeriniz tapılmadı. Telefonda yer xidmətini açın.':'Alınmadı. Yenidən yoxlayın'}
asking=false;if(tap)draw()}
// İcazə əvvəl verilibsə, səhifə açıq olanda özü yoxlayır
async function auto(){if(window.TETBIQ||document.hidden||!S.trip||Date.now()-last<45000)return;const p=await navigator.permissions?.query({name:'geolocation'}).catch(()=>null);if(p?.state=='granted')check(false)}
async function refresh(){if(!C.url||!has())return;try{S=await rpc('my_visits')}catch(e){return}draw();if(window.TETBIQ){TETBIQ.sync(S.rate);await TETBIQ.trip(S.trip)}clearInterval(tm);tm=setInterval(()=>{auto();if(!S.trip&&S.rate.length&&!msg)draw()},60000);auto()}
// Xəritə açılanda sorğu yarımçıq qalmasın deyə keepalive ilə göndərilir
async function start(v){if(!has())return false;const s=(await(await client()).auth.getSession()).data.session;if(!s)return false;const r=await fetch(C.url+'/rest/v1/rpc/start_trip',{method:'POST',keepalive:true,headers:{apikey:C.key,authorization:'Bearer '+s.access_token,'content-type':'application/json'},body:JSON.stringify({v})}).catch(()=>null);if(r?.ok){msg='';refresh()}return true}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
const NUS='Çatdınız, nuş olsun! Sonra burada necə olduğunu yaza bilərsiniz.';
window.YOL={start,refresh,client,say:m=>{msg=m;draw()},arrived:()=>{msg=NUS;S.trip=null;draw();refresh();dispatchEvent(new Event('ns-gelis'))}};refresh();
})();
