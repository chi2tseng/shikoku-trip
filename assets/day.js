(async()=>{
let ED={};
const q=new URLSearchParams(location.search),i=Math.min(5,Math.max(0,(+q.get('d')||1)-1)),DEF=!!window.DEF0,PG=DEF?'index.html':'day.html',NM=DEF?PRE[0].t:curName();
if(DEF)st=clone(PRE[0].s); // 首頁永遠是預設行程,不動自己存的
const Y=DAY[i],D=st[i],S=sim(i,D),HN5=['徳島駅','祖谷の宿 かずらや','ドーミーイン高知','休暇村讃岐五色台','コージーコンフォーツホテル徳島','門司港駅'],STAY=['祖谷の宿 かずらや','ドーミーイン高知','休暇村讃岐五色台','コージーコンフォーツホテル徳島','オーシャン東九フェリー','子騏家'];
document.title=`${Y.d}（${Y.w}）${Y.h}・${NM}｜四國・北九州`;
$('#nav').innerHTML=DAY.map((x,k)=>`<a href="${PG}?d=${k+1}"${k===i?' aria-current="page"':''}><b>${x.d}</b>${x.w}</a>`).join('');$('#edit').href='edit.html?d='+(i+1);
const [LB,RT]=await Promise.all([fetch('assets/stops.json?v=ac3e1fdf').then(r=>r.json()),fetch('assets/routes.json?v=4').then(r=>r.json()).then(r=>{ED=r.E;return r.R}).catch(()=>({}))]);
try{Object.assign(RT,JSON.parse(localStorage.rt1||'{}'))}catch(e){}
const X=LB.x,out=[],toc=[];let id=0;
const time=(a,b)=>`<div class="stop-time">${a==null?'':`<b>${hm(a)}</b>`}${b==null?'':`<span>到 ${hm(b)}</span>`}</div>`;
const add=(h,t,label)=>{id++;h=h.replace(/ id="s\d+"/,` id="s${id}"`);if(t!=null){h=h.replace(/ data-t="[^"]*"/,'').replace(/ id="s\d+"/,`$& data-t="${hm(t)}"`);toc.push(`<li><a href="#s${id}"><b>${hm(t)}</b>${esc(label)}</a></li>`)}out.push(h)};
const setT=(h,a,b)=>h.replace(/<div class="stop-time">[\s\S]*?<\/div>/,time(a,b));
// 改過時間的頭尾交通
const K=k=>kt(i,D,k),setK2=(h,a,b)=>D.k?setT(h,a,b).replace(/ data-t="[^"]*"/,` data-t="${hm(a)}"`):h;
if(i===0){const a=K('air'),b=K('abus');X.t1=setK2(X.t1,Math.max(0,a-80),Math.max(0,a-65));X.t2=setK2(X.t2,a,a+65);X.t3=setK2(X.t3,b,b+28)}
if(i===4){const b=K('bus');X.bus=setK2(X.bus,b,b+30);X.port=setK2(X.port,K('boat'),335)}
if(i===5){X.m1=setK2(X.m1,K('tx5'),K('tx5')+25);X.m2=setK2(X.m2,K('mj5'),K('mj5')+8)}
const way=(r,to='')=>!r||!r.g?'':`<p class="how">${{car:'開車',walk:'走路',train:r.v||'電車'}[r.by]} ${du(r.g-(r.z||0))}${r.z?`・走路 ${r.z} 分`:''}${to}</p>`;
const PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>';
const pics=(n,L)=>!L.length?'':`<div class="stop-media"><div class="car" data-n="${L.length}"><ul class="car-track">${L.map((s,k)=>`<li><img src="${s}" width="640" height="427" alt="${esc(n)} 照片 ${k+1}" loading="lazy"></li>`).join('')}</ul>${L.length>1?`<button type="button" class="car-prev" aria-label="上一張">‹</button><button type="button" class="car-next" aria-label="下一張">›</button><span class="car-count" aria-live="polite">1 / ${L.length}</span>`:''}</div></div>`;
// 地圖按鈕:直接開「上一站 → 這一站」
const gd=(a,b,by)=>`https://www.google.com/maps/dir/?api=1&amp;origin=${a.join(',')}&amp;destination=${b.join(',')}&amp;travelmode=${by==='car'?'driving':by==='walk'?'walking':'transit'}`,navTo=(h,a,b,by)=>a&&Math.hypot(a[0]-b[0],a[1]-b[1])>.0003?h.replace(/class="nav" href="[^"]*"/,`class="nav" href="${gd(a,b,by)}"`):h;
const dfee=(n,t)=>{const e=feeAt(n,t);return!e?'':e[0]===0?'<span class="fee">免費</span>':e[0]?`<span class="fee">${yn(three(e))}</span><span class="small">3 人（一人 ${yn(e[0])}${e[2]?`、停車 ${yn(e[2])}`:''}）</span>`:e[4]?`<span class="small">一人 ${t>=1000&&e[4][1]||e[4][0]||e[4][1]}</span>`:''};
// 沒寫價錢的卡片補上價錢
const addFee=(h,s)=>!s||h.includes('class="fee"')?h:/<p class="meta">/.test(h)?h.replace(/(<p class="meta">[\s\S]*?)<\/p>/,`$1${s}</p>`):h.replace('</header>',`<p class="meta">${s}</p></header>`),
f3x=k=>`<span class="fee">${yn(ALL3[k][0])}</span><span class="small">3 人${ALL3[k][1]?`　${ALL3[k][1]}`:''}</span>`,
efee=e=>e[0]===0?'<span class="fee">免費</span>':`<span class="fee">${yn(three(e))}</span><span class="small">3 人</span>`;
[['car','car'],['ret','ret'],['stay1','h0'],['stay2','h1'],['stay3','h2'],['stay4','h3'],['port','h4']].forEach(([a,b])=>{LB.x[a]=addFee(LB.x[a],f3x(b))});LB.x.m2=addFee(LB.x.m2,efee(LEG.mj));
const rlist=j=>i!==5?'':rides(D,S,j).map(v=>`<p class="how">${v.m} ${hm(v.a)}–${hm(v.b)}　${esc(v.s)} ➔ ${esc(v.x)}${v.e&&v.e[0]?`　3 人 ${yn(three(v.e))}`:v.e&&v.e[0]===0?'　免費':''}${v.e&&v.e[3]?`　<a href="${esc(v.e[3])}" target="_blank" rel="noopener">官網</a>`:''}</p>`).join('');
const place=(n,r,noway,j)=>{const p=P[n],l=LB.a[n]||{},k=p.k==='買東西'?'買早餐':kind(n,r.s),o=op(p.d[Y.d]);
  return`<article style="--k:${kc(n)}" class="stop ${p.k==='景點'||p.k==='手作'?'sight':'errand'}" id="s0">${time(r.s,r.l)}<div class="stop-main"><header><h3><a href="${esc(l.href||p.u)}" target="_blank" rel="noopener" lang="ja">${esc(l.name||n)}</a></h3>${k!=='景點'||dfee(n,r.s)?`<p class="meta">${k!=='景點'?`<span class="tag">${k}</span>`:''}${dfee(n,r.s)}</p>`:''}${noway?'':way(r,l.park&&r.by==='car'?` ➔ ${l.park}`:'')}${j==null?'':rlist(j)}${o?`<p class="how">${o.startsWith('場次')?o:'營業 '+o}</p>`:''}${eatN(n)&&p.r?`<p class="how">${esc(p.r)}</p>`:''}${(p.c||[]).map(k=>`<p class="how"><b>當地特色</b>　${LOC[k][0]}，${LOC[k][1]}</p>`).join('')}${l.rs?`<p class="how"><b>${esc(l.rs)}</b></p>`:''}${r.w?`<p class="how no">${esc(r.w)}</p>`:''}${stB(n)}</header><a class="nav" href="${esc(p.u)}" target="_blank" rel="noopener">${PIN}地圖</a></div>${pics(n,l.imgs||p.p)}</article>`};
// 1/15 沒改過就用查好電車班次的那一份
const six=i===5&&enc([PRE[0].s[5]])===enc([D])&&'A';
let pins=[],legs=null;
if(six){const s=LB.six[six];const A=s.stops.split('<article');let pv=MJ,k=0;D.l.forEach((x,j)=>{const nm=(LB.a[x.n]||{}).name||x.n,z=A.map(h=>h.includes('class="nav"')?(h.match(/<h3[\s\S]*?<\/h3>/)||[''])[0]:'').findIndex((h,q)=>q>k&&h&&(h.includes(`>${esc(x.n)}</a>`)||h.includes(`>${esc(nm)}</a>`)||h.includes(`>${esc(x.n.split('（')[0])}`)));if(z>0){k=z;A[z]=addFee(navTo(A[z],pv,P[x.n].xy,S.r[j].by),dfee(x.n,S.r[j].s))}pv=P[x.n].xo||P[x.n].xy});A.forEach((h,q)=>{if(/<h3[\s\S]*?門司<\/a>[\s\S]*?門司港<\/a>[\s\S]*?<\/h3>/.test(h))A[q]=addFee(h,efee(LEG.mj));else if(h.includes('無料シャトルバス'))A[q]=addFee(h,efee([0]))});const AK={'門司税関１号上屋':'門司税関１号上屋（旧大連航路上屋）','皿倉山ケーブルカー':'皿倉山'},HS=new Set;A.forEach((h,q)=>{const t=((h.match(/<h3[\s\S]*?<\/h3>/)||[''])[0]).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').trim(),n=AK[t]||t;if(STO.has(n)&&!HS.has(n)){HS.add(n);A[q]=h.replace('</header>',stB(n)+'</header>')}});const H=A.join('<article');out.push(H);toc.push(s.toc);pins=s.map.pins;legs=s.map}
else{
  ({0:[X.t1,X.t2,X.t3],1:[X.bfprev],2:[X.bf3],3:[X.bf4],4:D.l.some((x,j)=>x.n&&kind(x.n,S.r[j].s)==='早餐')?[]:[X.bfprev],5:D.k&&D.k.bag?[X.m1,X.m2]:[X.m1,X.m2,X.m3]})[i].forEach(h=>add(h));
  let bag=false,want=false;const plot=[],from0=i===5?MJ:NX[Y.a];let prev={xy:from0};pins.push([HN5[i],...from0,'#8a8a8a']);
  D.l.forEach((x,j)=>{const r=S.r[j];if(!r)return;const f=x.f&&FIX[x.f],xy=f?NX[f.at]:P[x.n].xy;
    if(want&&!f&&Math.hypot(xy[0]-NX.徳島駅[0],xy[1]-NX.徳島駅[1])<.003){want=false;bag=true;add(X.bagin)}
    if(!f){const pk=x.n==='高知城'&&r.by==='car';if(pk)add(X.park.replace(/<p class="how">開車[^<]*<\/p>/,way(r)));add(place(x.n,r,pk,j),r.s,x.n)}
    else if(isBag(x.f)){const c=LB.six.A.stops.split('<article').find(h=>h.includes(`>${f.n}</a></h3>`)&&h.includes(`>${f.t}<`));if(c)add(setT('<article'+c.slice(0,c.lastIndexOf('</article>')+10),r.s,r.l).replace('</header>',way(r)+rlist(j)+'</header>'),r.s,f.n+' '+f.t)}
    else if(x.f==='car')add(setT(X.car,r.s,r.l),r.s,'取車');
    else if(x.f==='ret'){add(setT(X.ret,r.s,r.l),r.s,'還車');want=true}
    else if(x.f==='bf')add(place('徳島駅クレメントプラザ',r),r.s,'買早餐');
    else if(x.f==='buy'){if(bag){add(X.bagout);bag=false}add(setT(X.buy,r.s,r.l),r.s,'買船上的晚餐和早餐');if(!D.l.some(y=>y.n&&y.n.startsWith('お土産一番館')))add(X.gift)}
    else if(x.f==='n11'||x.f==='n13'){let h=X['stay'+(i+1)].replace(/<p class="how">(開車|走路)[^<]*<\/p>/,'');if(r.g)h=h.replace('</p><p class="how">','</p>'+way(r)+'<p class="how">');add(r.l>r.s?setT(h,r.s,r.l):setT(h,r.s,null),r.s,STAY[i])}
    else add(setT(X['stay'+(i+1)].replace(/<span class="fee">[\s\S]*?<\/span><span class="small">[\s\S]*?<\/span>/,'').replace('>住宿<','>放行李<').replace(/<p class="how">[\s\S]*?<\/p>/g,'').replace('</header>',way(r)+'</header>'),r.s,r.l),r.s,'放行李');
    if(!f||x.f!=='bf'&&x.f!=='buy')for(let k=out.length-1;k>=0;k--)if(out[k].includes('class="nav"')){out[k]=navTo(out[k],prev.xo||prev.xy,xy,r.by);break}
    const nm=f?(x.f==='buy'?'徳島駅':f.n):x.n;if(Math.hypot(xy[0]-prev.xy[0],xy[1]-prev.xy[1])>.0003)plot.push([r.by,prev.xo||prev.xy,xy]);if(!pins.some(p=>p[0]===nm))pins.push([nm,...xy,f?'#6aa84f':kc(x.n)]);prev=f?{xy}:P[x.n]});
  if(i===4){if(bag)add(X.bagout);if(S.back&&S.back.g){const h=way(S.back,' ➔ 徳島駅');X.bus=X.bus.replace('</header>',h+'</header>')}add(X.bus);add(X.port);add(X.ferry)}
  else if(i===5)add(X.home.replace('</header>',way(S.end,' ➔ 博多駅')+rlist(D.l.length)+'</header>'),S.end?S.end.a:null,STAY[i]);
  else if(!D.l.some(x=>x.f==='n11'||x.f==='n13')){let h=(S.end?navTo(X['stay'+(i+1)],prev.xo||prev.xy,NX[Y.z],S.end.by):X['stay'+(i+1)]).replace(/<p class="how">(開車|走路)[^<]*<\/p>/,'');if(S.end&&S.end.g)h=h.replace('</p><p class="how">','</p>'+way(S.end)+'<p class="how">');add(h,S.end?S.end.a:null,STAY[i])}
  if(Y.z&&S.end){const z=i===5?HK:NX[Y.z];pins.push([i===5?'博多駅':STAY[i],...z,'#8a8a8a']);plot.push([S.end.by,prev.xo||prev.xy,z])}
  if(i===4){pins.push([STAY[4],...NX.渡輪,'#8a8a8a']);plot.push(['car',prev.xo||prev.xy,NX.渡輪])}
  const M1={car:'c',walk:'f',train:'t'},kk=(m,a,b)=>m+a.map(v=>v.toFixed(4))+';'+b.map(v=>v.toFixed(4));
  legs=(async()=>({pins,legs:await Promise.all(plot.map(async([by,a,b])=>{const m=M1[by],k=kk(m,a,b),s=[[a[1],a[0]],[b[1],b[0]]];if(m==='t')return[m,s];if(RT[k])return[m,RT[k]];
    try{const c=new AbortController;setTimeout(()=>c.abort(),6000);const j=await(await fetch(`${m==='c'?'https://router.project-osrm.org/route/v1/driving/':'https://routing.openstreetmap.de/routed-foot/route/v1/foot/'}${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=polyline`,{signal:c.signal})).json();return[m,j.routes[0].geometry]}catch(e){return[m,s]}}))}))();
}
const gp=(i===4?pins.slice(0,-1):pins).map(p=>p[1]+','+p[2]),gm=`https://www.google.com/maps/dir/?api=1&travelmode=${Y.tr?'transit':'driving'}&origin=${gp[0]}&destination=${gp[gp.length-1]}`+(gp.length>2&&!Y.tr?'&waypoints='+encodeURIComponent(gp.slice(1,-1).slice(0,9).join('|')):'');
const bad=six?[]:[...S.bad.map(b=>b.m),...S.soft],pg=k=>DAY[k]?`<a href="${PG}?d=${k+1}"${k<i?' class="prev"':' class="next"'}>`:'';
$('#main').dataset.iso='2027-01-'+(10+i);
$('#main').innerHTML=`<section class="day-hero"><div class="wrap"><div class="day-intro"><p class="pnm"><b>${esc(NM)}</b></p><div class="day-date">${Y.d}<span>週${Y.w}</span></div><h1>${Y.h}</h1>
<p class="stay">${i===0?hm(Math.max(0,K('air')-80)):i===5?hm(K('off5')):hm(D.o)} ${i===5?'下船':'出門'}　${S.drive?`開車 ${du(S.drive)}　`:''}住 ${STAY[i]}</p>${bad.length?`<p class="how no">${bad.map(esc).join('<br>')}</p>`:''}
<a class="btn" href="${esc(gm)}" target="_blank" rel="noopener">在 Google 地圖開啟整天路線</a><ol class="toc">${toc.join('')}</ol></div><div class="route" id="route" role="img" aria-label="${Y.h} 路線圖"></div></div></section>
<div class="wrap stops">${out.join('\n')}</div><div class="wrap"><nav class="pager" aria-label="其他天">${i?`${pg(i-1)}<span>前一天</span><b>${DAY[i-1].d} ${DAY[i-1].h}</b></a>`:'<span></span>'}${i<5?`${pg(i+1)}<span>後一天</span><b>${DAY[i+1].d} ${DAY[i+1].h}</b></a>`:''}</nav></div>`;
const s=document.createElement('script');s.src='assets/site.js?v=15';document.body.append(s);
if(location.hash)document.querySelector(location.hash)?.scrollIntoView();
// 1/15 沒有車:電車、渡船、接駁車、纜車都畫真實的線
const HUB={門司港:'門司港S',和布刈:'門司港S',下關:'下關P',小倉:'小倉S',南小倉:'南小倉S',八幡:'八幡S',博多:'博多S',皿倉山:'山頂'},HP={門司港S:[33.94488,130.96126],門司港P:[33.9464,130.9605],小倉S:[33.88685,130.88251],南小倉S:[33.8706,130.86441],八幡S:[33.86928,130.79548],博多S:[33.59004,130.42036],下關P:[33.9558,130.943],山麓:[33.85653,130.79647],山頂:[33.84682,130.79691]};
function hubs(x,y){const g={};Object.keys(ED).concat('八幡S|山麓').forEach(k=>{const[a,b]=k.split('|');(g[a]=g[a]||[]).push(b);(g[b]=g[b]||[]).push(a)});const q=[[x]],s=new Set([x]);while(q.length){const p=q.shift(),l=p[p.length-1];if(l===y)return p;(g[l]||[]).forEach(n=>{if(!s.has(n)){s.add(n);q.push([...p,n])}})}return[x,y]}
if(i===5&&ED['門司港S|小倉S']){const old=legs,out=[],LL=p=>[p[1],p[0]],near=(p,r)=>Math.hypot(p[0]-r[0],p[1]-r[1]);
  const one=async(m,p,r)=>{const z=near(p,r);if(z<.0002)return;const s=[LL(p),LL(r)];if(z<.0009)return[m,s];const k=m+p.map(v=>v.toFixed(4))+';'+r.map(v=>v.toFixed(4));if(RT[k])return[m,RT[k]];
    try{const c=new AbortController;setTimeout(()=>c.abort(),6000);const j=await(await fetch(`${m==='c'?'https://router.project-osrm.org/route/v1/driving/':'https://routing.openstreetmap.de/routed-foot/route/v1/foot/'}${p[1]},${p[0]};${r[1]},${r[0]}?overview=full&geometries=polyline`,{signal:c.signal})).json();return[m,j.routes[0].geometry]}catch(e){return[m,s]}};
  const N=[{n:'門司港駅',xy:MJ},...D.l.map((x,j)=>x.n&&S.r[j]?{n:x.n,xy:P[x.n].xy,xo:P[x.n].xo,by:S.r[j].by}:null).filter(Boolean)];if(S.end)N.push({n:'博多駅',xy:HK,by:S.end.by});
  for(let k=1;k<N.length;k++){const a=N[k-1],b=N[k],p=a.xo||a.xy;if(b.by==='walk'){out.push(one('f',p,b.xy));continue}
    const x=zone(a.n,p),y=zone(b.n,b.xy);if([x,y].includes('和布刈')&&(['門司港','下關'].includes(x)||['門司港','下關'].includes(y))){out.push(one('f',p,b.xy));continue}
    const h=hubs(HUB[x],HUB[y]);out.push(one('f',p,HP[h[0]]));for(let i=0;i<h.length-1;i++){const e=ED[h[i]+'|'+h[i+1]]||ED[h[i+1]+'|'+h[i]];out.push(e?['t',e]:one('c',HP[h[i]],HP[h[i+1]]))}out.push(one('f',HP[h.at(-1)],b.xy))}
  legs=(async()=>({pins:(await old).pins,legs:(await Promise.all(out)).filter(Boolean)}))()}
onView($('#route'),async()=>dayMap($('#route'),await legs));
if(!DEF)onTrip(c=>c&&location.reload());
})();
