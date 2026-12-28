// Yalnız telefon tətbiqində işləyir. Saytda heç nə etmir
(()=>{
if(!window.Capacitor?.isNativePlatform?.()||!window.capacitorExports)return;
const reg=capacitorExports.registerPlugin,App=reg('App'),LN=reg('LocalNotifications'),BG=reg('BackgroundGeolocation'),Br=reg('Browser'),Geo=reg('Geolocation'),Http=capacitorExports.CapacitorHttp;
const C=window.AYAR||{},HOUR=36e5,BACK='com.nushsmile.app://giris';
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const here=()=>location.pathname.split('/').pop()+location.search;
const say=m=>window.NS?.toast?NS.toast(m):alert(m);
// ── Google: telefonun öz brauzerində açılır, sonra tətbiqə qayıdır (PKCE)
let g;const gc=()=>g||=window.supabase.createClient(C.url,C.key,{auth:{flowType:'pkce',storageKey:'ns-google',detectSessionInUrl:false,autoRefreshToken:false}});
async function google(){set('ns-back',here());const{data,error}=await gc().auth.signInWithOAuth({provider:'google',options:{redirectTo:BACK,skipBrowserRedirect:true}});if(error)throw error;await Br.open({url:data.url})}
async function opened(url){if(!url?.startsWith(BACK)||get('ns-son')==url)return;set('ns-son',url);Br.close().catch(()=>{});const code=new URL(url.replace(BACK,'https://x/')).searchParams.get('code');
if(!code)return say('Google ilə giriş alınmadı. Yenidən yoxlayın');
if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='supabase.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const{data,error}=await gc().auth.exchangeCodeForSession(code);if(error)return say('Google ilə giriş alınmadı. Yenidən yoxlayın');
const m=window.NS?.sb||window.supabase.createClient(C.url,C.key),{access_token,refresh_token}=data.session,r=await m.auth.setSession({access_token,refresh_token});Object.keys(localStorage).filter(k=>k.startsWith('ns-google')).forEach(k=>localStorage.removeItem(k));if(r.error)return say('Giriş alınmadı. Yenidən yoxlayın');
const b=get('ns-back','hesab.html');set('ns-back',null);location.replace(/^[a-z]+\.html(\?|$)/.test(b)?b:'hesab.html')}
App.addListener('appUrlOpen',e=>opened(e.url));App.getLaunchUrl().then(r=>opened(r?.url)).catch(()=>{});
// ── Geri düyməsi: pəncərə açıqdırsa bağlayır, əvvəlki səhifəyə qayıdır, ana səhifədə çıxır
App.addListener('backButton',({canGoBack})=>{const d=[...document.querySelectorAll('dialog[open]')].filter(x=>!['op1','sp'].includes(x.id)).pop();if(d)d.close();else if(canGoBack&&!document.getElementById('op1')?.open)history.back();else App.minimizeApp()});
// ── Bildirişlər
const nid=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)%2147483000+1};
const remind=(id,venue,at)=>LN.schedule({notifications:[{id:nid(id),title:`${venue}: necə idi?`,body:'Bir dəqiqəyə 10 üzərindən qiymətləndirin.',smallIcon:'ic_stat_nush',iconColor:'#25806a',isExactNotification:false,schedule:{at:new Date(at),allowWhileIdle:true},extra:{rey:id}}]});
LN.addListener('localNotificationActionPerformed',e=>{const id=e.notification?.extra?.rey;if(id)location.href='hesab.html#rey='+encodeURIComponent(id)});
// Gözləyən bildirişləri real vəziyyətlə uyğunlaşdırır: qiymətləndirilibsə, bildiriş ləğv olunur
async function sync(rate){try{if((await LN.checkPermissions()).display!='granted')return;const p=(await LN.getPending()).notifications.map(n=>n.id),want=new Map(rate.map(r=>[nid(r.id),r])),old=p.filter(i=>!want.has(i));if(old.length)await LN.cancel({notifications:old.map(id=>({id}))});
for(const[i,r]of want){const at=+new Date(r.at)+HOUR;if(at>Date.now()+5000&&!p.includes(i))await remind(r.id,r.venue,at)}}catch(e){}}
// ── Yol: "Get"dən çatana qədər, ən çoxu 6 saat. Bu müddətdə telefonda bildiriş görünür
let cur=null,busy=false,last=0;
const dist=(a,b,c,d)=>{const r=x=>x*Math.PI/180;return 12742000*Math.asin(Math.min(1,Math.sqrt(Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2)))};
async function drop(){const w=get('ns-izle');set('ns-izle',null);if(w)await BG.removeWatcher({id:w}).catch(()=>{})}
const stop=()=>{cur=null;return drop()};
async function on(t,l){if(cur?.id!=t.id)return;if(Date.now()-new Date(t.at)>6*HOUR)return stop();if(l.simulated||l.accuracy>200||busy||Date.now()-last<15000)return;if(dist(l.latitude,l.longitude,t.lat,t.lng)>250)return;busy=true;last=Date.now();
try{const s=(await(await YOL.client()).auth.getSession()).data.session;if(!s)return;
// Arxa planda brauzer sorğuları dayana bilər, ona görə telefonun öz şəbəkəsi ilə göndəririk
const r=await Http.post({url:C.url+'/rest/v1/rpc/check_arrival',headers:{apikey:C.key,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},data:{t:t.id,la:l.latitude,lo:l.longitude,acc:l.accuracy}}),d=typeof r.data=='string'?JSON.parse(r.data||'{}'):r.data;
if(r.status<300&&d?.arrived){await stop();await remind(t.id,t.venue,Date.now()+HOUR).catch(()=>{});YOL.arrived()}else if(r.status>=400&&r.status!=401&&r.status<500)await stop()}catch(e){}finally{busy=false}}
async function trip(t){if(!t)return stop();if(cur?.id==t.id||t.lat==null)return;cur=t;await drop();
try{const id=await BG.addWatcher({backgroundTitle:`${t.venue}: yoldasınız`,backgroundMessage:'Çatanda izləmə özü dayanır.',requestPermissions:true,stale:false,distanceFilter:25},(l,e)=>{if(e){if(e.code=='NOT_AUTHORIZED'){stop();YOL.say('Yer icazəsi bağlıdır. Çatanda "Çatdım" basın.')}return}if(l)on(t,l)});if(cur?.id==t.id)set('ns-izle',id);else BG.removeWatcher({id}).catch(()=>{})}catch(e){cur=null}}
// "Get": əvvəl icazələr və izləmə, sonra xəritə
async function go(v,url){if(!get('ns-izah')){set('ns-izah',1);await new Promise(ok=>{const d=NS.dlg('Yolu izləyək?','<p>Restorana çatdığınızı bilmək üçün yolda olduğunuz müddətdə telefonun yerini yoxlayırıq, tətbiq bağlı görünəndə də.</p><p>Çatan kimi dayanır, ən çoxu 6 saat çəkir. Koordinatı saxlamırıq.</p><button class="go" id="gy">Aydındır</button>');d.addEventListener('close',ok,{once:true});d.querySelector('#gy').onclick=()=>d.close()})}
await LN.requestPermissions().catch(()=>{});await Geo.requestPermissions({permissions:['location']}).catch(()=>{});const ok=await YOL.start(v);
// İzləmə tətbiq ekranda olanda başlamalıdır, sonra xəritəyə keçirik
if(ok)await Promise.race([YOL.refresh(),new Promise(r=>setTimeout(r,4000))]);window.open(url,'_blank');return ok}
window.TETBIQ={google,trip,sync,go,SITE:'https://nushsmile.com/'};
})();
