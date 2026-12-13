/* خطة الكالستينكس — تطبيق أوفلاين، كل حاجة في localStorage */
(function(){
'use strict';
var D = window.PLAN_DAYS, L = window.PLAN_LADDERS, F = window.PLAN_FOOD;
var WD = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var MO = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var MAP = {6:'d1',0:'d2',1:'rest1',2:'d3',3:'d4',4:'d5',5:'rest2'};
var KEY='calis1';

var state = {
  tab:'today',
  theme:'dark',
  log:{},        // { '2026-12-14': { 'd1:0':[true,false,...] } }
  pick:{},       // { '2026-12-14': 'd3' }
  stages:{},     // { handstand: 1 }
  entries:[],    // [{d:'2026-12-14', w:69, pu:9, ps:40}]
  shop:{}        // { 0:true }
};
try{ var raw = localStorage.getItem(KEY); if(raw){ var s = JSON.parse(raw); for(var k in s){ if(s[k]!==undefined) state[k]=s[k]; } } }catch(e){}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} }

function todayKey(d){ d = d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function arDate(d){ return WD[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]; }
function fmtD(dk){ var a=String(dk).split('-'); if(a.length<3) return dk; return (+a[2])+' '+MO[(+a[1])-1]; }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function $(id){ return document.getElementById(id); }
var app = $('app');

function toast(msg){ var t=$('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('show');},1600); }

/* ---------- النهاردة ---------- */
function dayFor(dateKey){
  if(state.pick[dateKey]) return D.filter(function(x){return x.key===state.pick[dateKey];})[0];
  var now = new Date(dateKey+'T12:00:00');
  var key = MAP[now.getDay()];
  return D.filter(function(x){return x.key===key;})[0];
}
function setsOf(dateKey, dayKey, i){ var g = state.log[dateKey]||{}; return g[dayKey+':'+i]||[]; }
function toggleSet(dateKey, dayKey, i, n){
  var g = state.log[dateKey]||(state.log[dateKey]={});
  var arr = (g[dayKey+':'+i]||[]).slice(0,n);
  while(arr.length<n) arr.push(false);
  arr[n] = !arr[n];
  g[dayKey+':'+i]=arr; save(); render();
}
function viewToday(){
  var now = new Date(), dk = todayKey(now), day = dayFor(dk);
  var html = '<div class="card"><div class="hd"><div><h2>'+arDate(now)+'</h2><div class="sub">'+(day.rest?'يوم راحة':'يوم تمرين')+'</div></div><span class="chip">'+esc(day.tag)+'</span></div>';

  if(day.rest){
    html += '<div class="rest"><div class="big">😴</div><h3>'+esc(day.title)+'</h3><p class="muted">'+esc(day.note)+'</p></div>';
    html += '<p class="muted">لو عايز تمرّن النهاردة بدل الراحة، اختار يوم:</p>';
  } else {
    var total=0, done=0;
    day.ex.forEach(function(ex,i){ total+=ex[2]; var a=setsOf(dk,day.key,i); for(var j=0;j<ex[2];j++){ if(a[j]) done++; } });
    var pct = total? Math.round(done/total*100):0;
    html += '<div class="progress"><i style="width:'+pct+'%"></i></div><div class="sub">'+done+' من '+total+' مجموعة'+(pct===100?' — خلصت النهاردة 💪':'')+'</div>';
    day.ex.forEach(function(ex,i){
      var a = setsOf(dk,day.key,i), all=true;
      for(var j=0;j<ex[2];j++){ if(!a[j]) all=false; }
      html += '<div class="ex"><div class="ex-top"><img src="'+ex[3]+'" alt="'+esc(ex[0])+'" data-img="'+ex[3]+'">'+
        '<div style="flex:1"><p class="ex-name"><bdi>'+esc(ex[0])+'</bdi>'+(all?' <span class="badge">خلصت</span>':'')+'</p><p class="ex-target">'+esc(ex[1])+'</p>'+
        '<div class="sets">';
      for(var j=0;j<ex[2];j++){
        html += '<button type="button" class="set'+(a[j]?' done':'')+'" data-set="'+i+','+j+'" aria-pressed="'+(a[j]?'true':'false')+'" aria-label="مجموعة '+(j+1)+' — '+esc(ex[0])+'">'+(a[j]?'✓':'')+' '+(j+1)+'</button>';
      }
      html += '</div></div></div></div>';
    });
    html += '<div class="note">المهارة الأول دايمًا وإنت فريش، وبعدها القوة، وبعدها المساعد. متوصلش المهارة للفشل — سيب محاولة في الطانك.</div>';
  }
  html += '<div class="plan-pick">'+D.filter(function(x){return !x.rest;}).map(function(x){
    return '<button type="button" data-pick="'+x.key+'" class="'+(day.key===x.key?'on':'')+'">'+esc(x.tag)+'<br><small>'+esc(x.title)+'</small></button>';
  }).join('')+'</div>';
  if(state.pick[dk]) html += '<button type="button" class="btn ghost" data-pick="">↩︎ رجّع جدول الأسبوع</button>';
  html += '</div>';
  return html;
}

/* ---------- السلالم ---------- */
function viewLadders(){
  var html = '<div class="card"><h2>سلالم التقدم</h2><p class="muted">التلات حركات دي مش محتاجة قوة أكتر من اللي عندك. الناقص الحركة نفسها، وممارسة منتظمة على الدرجة الصح. القاعدة: الدرجة اللي بتتحكم فيها أهم من اللي بعدها.</p>'+
    '<div class="note"><b>إزاي تحطها في الجلسة:</b> أول حاجة وإنت فريش، 10 دقايق لكل حركة، مش لحد الفشل، وراحة 90 ثانية إلى دقيقتين بين المجموعات. هاندستاند 3 مرات في الأسبوع، فرونت ليفر مرتين، مسل أب مرتين.</div></div>';
  L.forEach(function(lad){
    var cur = (state.stages[lad.key]!==undefined)? state.stages[lad.key] : (lad.start-1);
    html += '<details class="acc"><summary><span>'+esc(lad.title)+'</span><span class="badge">درجتك: '+(cur+1)+'</span></summary><div class="body">'+
      '<p class="muted">'+esc(lad.tagline)+'</p>'+
      '<h4>متطلبات الدخول</h4><ul class="clean">'+lad.entry.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>'+
      '<div class="note">'+esc(lad.startNote)+'</div>';
    lad.stages.forEach(function(st,i){
      html += '<div class="stage'+(i===cur?' cur':'')+'"><img src="'+st[1]+'" alt="'+esc(st[0])+'" data-img="'+st[1]+'">'+
        '<div style="flex:1"><p class="stnum">الدرجة '+(i+1)+(i===cur?' <span class="badge">إنت هنا</span>':'')+'</p><p class="nm"><bdi>'+esc(st[0])+'</bdi></p>'+
        '<p class="kv"><b>الشغل:</b> '+esc(st[2])+'</p>'+
        '<p class="kv"><b>المدة المتوقعة:</b> '+esc(st[3])+'</p>'+
        '<p class="kv"><b>بتنتقل لما:</b> '+esc(st[4])+'</p>'+
        (i===cur?'':'<button type="button" class="btn ghost" style="min-height:40px;font-size:14px;padding:6px" data-stage="'+lad.key+','+i+'">انتقلت للدرجة دي</button>')+
        '</div></div>';
    });
    html += '<h4 style="margin-top:14px">أخطاء بتوقف التقدم</h4><ul class="clean">'+lad.mistakes.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>';
    html += '</div></details>';
  });
  html += '<div class="warnbox">إنت رايح من 69 لـ78 كجم. كل كيلو زيادة بيصعّب الحركة شوية. لو أرقامك وقعت كيلو واحد مع زيادة الوزن، ده طبيعي.</div>';
  return html;
}

/* ---------- الأكل ---------- */
function viewFood(){
  var html = '<div class="card"><h2>الأكل: زيادة تدريجية لـ78 كجم</h2><p class="muted">'+esc(F.intro)+'</p><div class="kcal">'+
    '<div><b class="ltr">2600–2750</b><span>سعرة في اليوم</span></div><div><b class="ltr">140–160</b><span>جرام بروتين</span></div></div>'+
    '<table class="tbl">'+F.facts.map(function(f){return '<tr><th>'+esc(f[0])+'</th><td>'+esc(f[1])+'</td></tr>';}).join('')+'</table></div>';

  F.days.forEach(function(d){
    var k=0,p=0;
    d.meals.forEach(function(m){ m[1].forEach(function(it){ k+=it[2]; p+=it[3]; }); });
    html += '<details class="acc"><summary><span>'+esc(d.name)+'</span><span class="chip">'+k+' سعرة · '+p+' جم</span></summary><div class="body">';
    d.meals.forEach(function(m){
      var mk=0,mp=0; m[1].forEach(function(it){ mk+=it[2]; mp+=it[3]; });
      html += '<div class="meal"><h4>'+esc(m[0])+' — '+mk+' سعرة · '+mp+' جم بروتين</h4><table class="tbl">'+
        m[1].map(function(it){return '<tr><td>'+esc(it[0])+'<br><small>'+esc(it[1])+'</small></td><td class="num">'+it[2]+' سعرة<br>'+it[3]+' جم</td></tr>';}).join('')+'</table></div>';
    });
    html += '</div></details>';
  });

  html += '<details class="acc"><summary><span>قيم الحصص</span><span class="chip">'+F.foods.length+' صنف</span></summary><div class="body"><table class="tbl"><tr><th>الأكل</th><th>الحصة</th><th>سعرة</th><th>بروتين</th></tr>'+
    F.foods.map(function(f){return '<tr><td>'+esc(f[0])+'</td><td><small>'+esc(f[1])+'</small></td><td class="num">'+f[2]+'</td><td class="num">'+f[3]+' جم</td></tr>';}).join('')+
    '</table><p class="muted">القيم تقديرية لكل حصة، وممكن تفرق شوية حسب النوع والطبخ.</p></div></details>';

  var doneN = Object.keys(state.shop).filter(function(k){return state.shop[k];}).length;
  html += '<div class="card"><div class="hd"><h2>قايمة المشتريات</h2><span class="chip">'+doneN+' من '+F.shopping.length+'</span></div><p class="muted">كمية أسبوع واحد ليك لوحدك. '+esc(F.shoppingTotal)+'</p>'+
    '<table class="tbl">'+F.shopping.map(function(it,i){
      var on = state.shop[i];
      return '<tr><td style="width:44px"><button type="button" class="set'+(on?' done':'')+'" style="min-width:38px;height:38px" data-shop="'+i+'" aria-label="'+esc(it[0])+'">'+(on?'✓':'')+'</button></td><td'+(on?' style="opacity:.45;text-decoration:line-through"':'')+'>'+esc(it[0])+'<br><small>'+esc(it[1])+'</small></td><td class="num">'+esc(it[2])+'</td></tr>';
    }).join('')+'</table>'+
    '<p class="muted">'+esc(F.shoppingNote)+'</p><div class="note">'+esc(F.cheap)+'</div>'+
    '<button type="button" class="btn ghost" data-shopreset="1">امسح علامات القايمة (أسبوع جديد)</button></div>';

  html += '<div class="card"><h3>3 أرقام تراقبهم</h3><ul class="clean">'+F.tips.map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul></div>';
  return html;
}

/* ---------- التقدم ---------- */
function deltaTxt(cur, prev, unit, goodUp){
  if(prev===null||prev===undefined||isNaN(prev)) return '';
  var d = Math.round((cur-prev)*10)/10;
  if(d===0) return '<span class="delta flat">0</span>';
  var up = d>0, cls = (goodUp? up : !up) ? 'up' : 'down';
  return '<span class="delta '+cls+'">'+(up?'+':'')+d+' '+(unit||'')+'</span>';
}
function viewLog(){
  var es = state.entries.slice().sort(function(a,b){ return a.d<b.d?1:-1; });
  var html = '<div class="card"><h2>التقدم</h2><p class="muted">سجل مرة كل أسبوع: الوزن، أقصى عقلات بوزن الجسم، وأقصى ضغط. المتوسط أهم من رقم واحد.</p>';
  if(es.length){
    var last = es[0], first = es[es.length-1];
    html += '<div class="kcal">'+
      '<div><b>'+(last.w||'—')+'</b><span>كجم دلوقتي</span>'+(es[1]? '<div class="dl">'+deltaTxt(last.w, es[1].w,'كجم',true)+'</div>':'')+'</div>'+
      '<div><b>'+(last.pu||'—')+'</b><span>عقلة بوزن الجسم</span>'+(es[1]? '<div class="dl">'+deltaTxt(last.pu, es[1].pu,'عدّة',true)+'</div>':'')+'</div>'+
      '</div>';
    if(es.length>1){
      var dw=Math.round((last.w-first.w)*10)/10, dpu=last.pu-first.pu, dps=last.ps-first.ps;
      html += '<p class="muted">من أول تسجيل ('+fmtD(first.d)+') لآخر واحد ('+fmtD(last.d)+'): الوزن <bdi>'+(dw>=0?'+':'')+dw+'</bdi> كجم، العقلات <bdi>'+(dpu>=0?'+':'')+dpu+'</bdi>، الضغط <bdi>'+(dps>=0?'+':'')+dps+'</bdi>.</p>';
      var ws = es.slice(0,8).reverse(), mx = Math.max.apply(null, ws.map(function(x){return x.w||0;})), mn = Math.min.apply(null, ws.map(function(x){return x.w||999;}));
      var span = Math.max(1, mx-mn);
      html += '<div class="bars">'+ws.map(function(x){ var h = 20+((x.w-mn)/span)*80; return '<div class="b" style="height:'+h+'%"><span>'+x.w+'</span></div>'; }).join('')+'</div><p class="muted">آخر '+ws.length+' قياسات وزن</p>';
    }
  }
  html += '</div>';

  html += '<div class="card"><h3>تسجيل جديد</h3><form class="log" id="logForm">'+
    '<div><label class="f" for="lgD">التاريخ</label><input type="date" id="lgD" value="'+todayKey()+'" required></div>'+
    '<div class="row"><div><label class="f" for="lgW">الوزن (كجم)</label><input type="number" id="lgW" step="0.1" min="30" max="200" inputmode="decimal" placeholder="69" required></div>'+
    '<div><label class="f" for="lgPU">عقلات</label><input type="number" id="lgPU" step="1" min="0" max="100" inputmode="numeric" placeholder="9" required></div></div>'+
    '<div><label class="f" for="lgPS">ضغط</label><input type="number" id="lgPS" step="1" min="0" max="300" inputmode="numeric" placeholder="40" required></div>'+
    '<button class="btn primary" type="submit">احفظ التسجيل</button></form></div>';

  html += '<div class="card"><div class="hd"><h2>كل التسجيلات</h2><span class="chip">'+es.length+'</span></div><div class="entries">';
  if(!es.length) html += '<p class="muted">مفيش تسجيلات لسه. ابدأ بقياس واحد النهاردة.</p>';
  es.forEach(function(e,i){
    var prev = es[i+1];
    html += '<div class="entry"><div class="d">'+fmtD(e.d)+'</div><div class="v">'+e.w+' كجم '+deltaTxt(e.w, prev&&prev.w,'كجم',true)+'</div>'+
      '<div class="v">'+e.pu+' عقلة '+deltaTxt(e.pu, prev&&prev.pu,'',true)+'</div>'+
      '<div class="v">'+e.ps+' ضغط '+deltaTxt(e.ps, prev&&prev.ps,'',true)+'</div>'+
      '<button type="button" class="iconbtn" style="width:38px;height:38px;font-size:16px" data-del="'+e.d+'" aria-label="امسح">🗑</button></div>';
  });
  html += '</div></div>';
  return html;
}

/* ---------- render ---------- */
function render(){
  var html = state.tab==='today'? viewToday() : state.tab==='ladders'? viewLadders() : state.tab==='food'? viewFood() : viewLog();
  app.innerHTML = html;
  document.querySelectorAll('#tabbar button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-tab')===state.tab); });
  window.scrollTo(0,0);
}
function setTab(t){ state.tab=t; if(location.hash!=='#'+t) history.replaceState(null,'','#'+t); render(); }

/* ---------- events ---------- */
app.addEventListener('click', function(ev){
  var t = ev.target.closest('button, img');
  if(!t) return;
  if(t.hasAttribute('data-set')){
    var p = t.getAttribute('data-set').split(','), dk = todayKey(), day = dayFor(dk);
    toggleSet(dk, day.key, +p[0], +p[1]);
  } else if(t.hasAttribute('data-pick')){
    var v = t.getAttribute('data-pick'), dk2 = todayKey();
    if(v) state.pick[dk2]=v; else delete state.pick[dk2];
    save(); render();
  } else if(t.hasAttribute('data-stage')){
    var sp = t.getAttribute('data-stage').split(',');
    state.stages[sp[0]] = +sp[1]; save(); toast('تمام — درجتك اتحدثت'); render();
  } else if(t.hasAttribute('data-shop')){
    var si = t.getAttribute('data-shop'); state.shop[si] = !state.shop[si]; save(); render();
  } else if(t.hasAttribute('data-shopreset')){
    state.shop = {}; save(); render();
  } else if(t.hasAttribute('data-del')){
    var dk3 = t.getAttribute('data-del');
    if(confirm('تمسح تسجيل '+dk3+'؟')){ state.entries = state.entries.filter(function(e){return e.d!==dk3;}); save(); render(); }
  } else if(t.hasAttribute('data-img')){
    var lb = document.createElement('div'); lb.className='lightbox';
    lb.innerHTML = '<img src="'+t.getAttribute('data-img')+'" alt="">';
    lb.addEventListener('click', function(){ lb.remove(); });
    document.body.appendChild(lb);
  }
});
document.addEventListener('submit', function(ev){
  if(ev.target.id!=='logForm') return;
  ev.preventDefault();
  var d=$('lgD').value, w=parseFloat($('lgW').value), pu=parseInt($('lgPU').value,10), ps=parseInt($('lgPS').value,10);
  if(!d||isNaN(w)||isNaN(pu)||isNaN(ps)){ toast('كمّل الأرقام كلها'); return; }
  state.entries = state.entries.filter(function(e){return e.d!==d;});
  state.entries.push({d:d,w:w,pu:pu,ps:ps});
  save(); toast('اتسجل ✓'); render();
});
document.querySelectorAll('#tabbar button').forEach(function(b){ b.addEventListener('click', function(){ setTab(b.getAttribute('data-tab')); }); });

$('themeBtn').addEventListener('click', function(){
  state.theme = state.theme==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  this.textContent = state.theme==='dark'?'🌙':'☀️';
  document.querySelector('meta[name="theme-color"]').setAttribute('content', state.theme==='dark'?'#0e1116':'#f4f6f9');
  save();
});

/* ---------- init ---------- */
document.documentElement.setAttribute('data-theme', state.theme||'dark');
$('themeBtn').textContent = (state.theme||'dark')==='dark'?'🌙':'☀️';
var h = (location.hash||'').replace('#','');
if(['today','ladders','food','log'].indexOf(h)>=0) state.tab=h;
render();

var deferredPrompt=null;
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferredPrompt=e; $('installBtn').hidden=false; document.body.classList.add('hasinstall'); });
$('installBtn').addEventListener('click', function(){ if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt=null; } this.hidden=true; document.body.classList.remove('hasinstall'); });

if('serviceWorker' in navigator){ window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }
})();
