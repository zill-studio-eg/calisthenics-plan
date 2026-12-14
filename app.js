/* خطة الكالستينكس — تطبيق أوفلاين، كل حاجة في localStorage */
(function(){
'use strict';
var D = window.PLAN_DAYS, L = window.PLAN_LADDERS, F = window.PLAN_FOOD;
var WD = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var MO = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var MAP = {6:'d1',0:'d2',1:'rest1',2:'d3',3:'d4',4:'d5',5:'rest2'};
var KEY='calis1';
var APP_VER='v10';
if('serviceWorker' in navigator){ try{ navigator.serviceWorker.getRegistrations().then(function(rs){ for(var i=0;i<rs.length;i++){ try{ rs[i].update(); }catch(e){} } }); }catch(e){} }
/* فيديو الشرح: window.EX_VIDEOS[اسم التمرين] = 'YouTubeID' */
function vidOf(name){
  var v=(window.EX_VIDEOS||{})[name]; if(!v) return null;
  if(typeof v === 'string') return { id:v, short:false };
  return { id:v.id, short:!!v.short, st:v.st||0, en:v.en||0 };
}
function clipOf(name){ return (window.EX_CLIPS||{})[name] || null; }
function vidBtn(name, target){
  if(!vidOf(name) && !clipOf(name)) return '';
  return '<button type="button" class="vidbtn" data-video="'+esc(name)+'" data-target="'+esc(target||'')+'">▶ شوف الحركة</button>';
}

/* ---------- فيديو جوه التطبيق ---------- */
var ytLoading=null, ytPlayer=null;
function loadYT(){
  if(window.YT && window.YT.Player) return Promise.resolve();
  if(ytLoading) return ytLoading;
  ytLoading = new Promise(function(res, rej){
    var t = setTimeout(function(){ rej(new Error('timeout')); }, 8000);
    window.onYouTubeIframeAPIReady = function(){ clearTimeout(t); res(); };
    var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api';
    sc.onerror = function(){ clearTimeout(t); rej(new Error('load')); };
    document.head.appendChild(sc);
  });
  return ytLoading;
}
function ytUrl(id, st, en){ return 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1&modestbranding=1'+(st?'&start='+st+'&end='+en:''); }
function closeVideo(){
  var ov = $('vidOv'); if(!ov) return;
  try{ if(ytPlayer && ytPlayer.destroy){ ytPlayer.destroy(); } }catch(e){}
  ytPlayer = null;
  var vs = ov.querySelectorAll('video'); for(var v=0;v<vs.length;v++){ try{ vs[v].pause(); vs[v].removeAttribute('src'); vs[v].load(); }catch(e){} }
  var fr = ov.querySelectorAll('iframe'); for(var i=0;i<fr.length;i++){ try{ fr[i].src='about:blank'; }catch(e){} fr[i].parentNode && fr[i].parentNode.removeChild(fr[i]); }
  ov.parentNode && ov.parentNode.removeChild(ov);
}
function showPlay(ov, player){
  var f = ov.querySelector('.vidframe'); if(!f || f.querySelector('.vidplay')) return;
  var b = document.createElement('button'); b.type='button'; b.className='vidplay'; b.setAttribute('aria-label','شغّل الفيديو');
  b.innerHTML = '<span class="vidplayicon">▶</span><span class="vidplaytxt">شغّل الحركة</span>';
  b.addEventListener('click', function(ev){ ev.stopPropagation(); try{ player.playVideo(); }catch(e){} b.parentNode && b.parentNode.removeChild(b); });
  f.appendChild(b);
}
function openVideo(name, target){
  var vid = vidOf(name), clip = clipOf(name), id = vid? vid.id : '';
  var vst = (vid && vid.st)? vid.st : 0, ven = (vid && vid.en)? vid.en : 0;
  if(!id && !clip) return;
  closeVideo();
  var ov = document.createElement('div'); ov.id='vidOv'; ov.className='vidov';
  var media = clip
    ? '<div class="vidframe'+(clip.portrait?' portrait':'')+'"><video id="vidVid" autoplay loop muted playsinline preload="metadata" src="'+esc(clip.src)+'"></video></div>'
    : '<div class="vidframe'+(vid && vid.short?' short':'')+'"><div id="vidFrame"></div></div>';
  var foot = clip
    ? '<div class="vidfoot"><span class="muted">الفيديو الأصلي: </span><a class="vidalt" href="'+esc(clip.from)+'" target="_blank" rel="noopener noreferrer">'+esc(clip.label||'المصدر')+'</a></div>'
    : '<div class="vidfoot" id="vidFoot" hidden></div>';
  ov.innerHTML = '<div class="vidsheet" role="dialog" aria-modal="true" aria-label="فيديو '+esc(name)+'">'+
    '<div class="vidhead"><span class="vidtitle"><bdi>'+esc(name)+'</bdi></span><button type="button" class="vidclose" id="vidX" aria-label="إغلاق">✕</button></div>'+
    (target? '<div class="vidtarget">'+esc(target)+'</div>':'')+
    media + foot + '</div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', function(e){ if(e.target === ov) closeVideo(); });
  ov.querySelector('#vidX').addEventListener('click', closeVideo);
  var showFoot = function(){
    var ft = ov.querySelector('#vidFoot'); if(!ft) return;
    ft.hidden = false;
    ft.innerHTML = '<span class="muted">مش شغال؟ </span><a class="vidalt" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">افتح في يوتيوب</a>';
  };
  var blocked = function(){
    var f = ov.querySelector('.vidframe'); if(!f) return;
    showFoot();
    f.innerHTML = '<div class="vidblocked"><div class="vidlock">🔒</div><p>الفيديو ده صاحبه مانع تشغيله جوه تطبيقات تانية، فمش هيشتغل هنا.</p>'+
      '<a class="btn primary" style="display:block;text-align:center;text-decoration:none;padding:14px" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">افتحه في يوتيوب</a></div>';
  };
  if(clip){
    var vd = ov.querySelector('#vidVid');
    if(vd){ try{ vd.play(); }catch(e){} }
    return;
  }
  loadYT().then(function(){
    ytPlayer = new window.YT.Player('vidFrame', {
      videoId: id,
      playerVars:(function(){ var pv={ autoplay:1, mute:1, rel:0, playsinline:1, modestbranding:1, origin:location.origin }; if(vst){ pv.start=vst; pv.end=ven; } return pv; })(),
      events:{
        onReady:function(e){
          window.__lastVideoReady = true;
          try{ e.target.playVideo(); }catch(err){}
          setTimeout(function(){
            var st = -1; try{ st = e.target.getPlayerState(); }catch(err){}
            if(st !== 1 && ov.parentNode) showPlay(ov, e.target);
          }, 2000);
        },
        onStateChange:function(e){
          if(e.data === 1){ var pb = ov.querySelector('.vidplay'); if(pb) pb.parentNode.removeChild(pb); }
          if(e.data === 0 && vst && ov.parentNode){ try{ e.target.seekTo(vst, true); e.target.playVideo(); }catch(err){} }
        },
        onError:function(e){ window.__lastVideoError = e.data; if([2,5,100,101,150].indexOf(e.data)>=0) blocked(); else showFoot(); }
      }
    });
  }).catch(function(){
    var host = ov.querySelector('#vidFrame'); if(!host) return;
    host.innerHTML = '<iframe src="'+ytUrl(id, vst, ven)+'" title="'+esc(name)+'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen frameborder="0"></iframe>';
  });
}

var state = {
  tab:'today',
  theme:'dark',
  log:{},        // { '2026-12-14': { 'd1:0':[true,false,...] } }
  pick:{},       // { '2026-12-14': 'd3' }
  stages:{},     // { handstand: 1 }
  entries:[],    // [{d:'2026-12-14', w:69, pu:9, ps:40}]
  shop:{},       // { 0:true }
  prog:{},       // { 'd1#اسم': {v,w,why,detail,since} }  سلسلة التعديل التلقائي
  snap:{}        // { '2026-12-14': { 'd1#اسم': {v,w} } }  الرقم المثبت لكل يوم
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
function progKey(dayKey, ex){ return dayKey+'#'+ex[0]; }
function meta(dayKey, ex){ return (window.PLAN_PROG||{})[progKey(dayKey,ex)] || null; }
function chain(dayKey, ex){
  var k = progKey(dayKey, ex), m = meta(dayKey, ex);
  if(!state.prog[k]) state.prog[k] = { v: m? m.start : 0, w: (m && m.w)? m.w : 0, why:'start', detail:'', since:null };
  return state.prog[k];
}
function presFor(dateKey, dayKey, ex){
  var k = progKey(dayKey, ex), c = chain(dayKey, ex);
  var day = state.snap[dateKey] || (state.snap[dateKey]={});
  if(!day[k]){ day[k] = { v:c.v, w:c.w }; save(); }
  return day[k];
}
function unitTxt(m, v){ return m.u==='sec' ? v+' ثانية' : v+' عدّة'; }
function presNow(m, s){ return m.w ? (s.v+' عدّات · '+s.w+' كجم') : unitTxt(m, s.v); }
function presLine(dateKey, dayKey, ex, s){
  var m = meta(dayKey, ex); if(!m) return '';
  if(m.u==='skill') return 'الرقم بيتحدد من سلّم التقدم';
  var c = chain(dayKey, ex), now = presNow(m, s);
  if(c.why==='manual' && c.since===dateKey) return 'النهاردة: '+now+' — عدّلتها بنفسك';
  if(c.since===dateKey) return 'النهاردة: '+now+' · الجلسة الجاية: '+presNow(m, c)+' — '+c.detail;
  if(c.since && c.since<dateKey) return 'النهاردة: '+now+' — '+c.detail;
  return 'النهاردة: '+now+' — أول جلسة';
}
function logsOf(dateKey, dayKey, i){
  var g = state.log[dateKey]||{}, rec = g[dayKey+':'+i];
  if(!rec) return {v:[], d:[]};
  if(Array.isArray(rec)){ var d=rec.map(Boolean); return {v:[], d:d}; }  // توافق مع النسخة القديمة
  return {v:rec.v||[], d:rec.d||[]};
}
function saveLogs(dateKey, dayKey, i, rec){
  var g = state.log[dateKey]||(state.log[dateKey]={});
  g[dayKey+':'+i] = {v:rec.v, d:rec.d}; save();
}
function toggleSet(dateKey, dayKey, ex, i, j){
  var rec = logsOf(dateKey, dayKey, i), s = presFor(dateKey, dayKey, ex);
  rec.d[j] = !rec.d[j];
  if(rec.d[j] && !rec.v[j]) rec.v[j] = s.v;
  saveLogs(dateKey, dayKey, i, rec);
  if(rec.d.slice(0,ex[2]).every(Boolean)) advance(dateKey, dayKey, ex, i, rec);
  render();
}
function bumpSet(dateKey, dayKey, ex, i, j, delta){
  var rec = logsOf(dateKey, dayKey, i), s = presFor(dateKey, dayKey, ex);
  var cur = +rec.v[j] || s.v;
  rec.v[j] = Math.max(0, Math.min(500, cur + delta));
  saveLogs(dateKey, dayKey, i, rec); render();
}
function advance(dateKey, dayKey, ex, i, rec){
  var m = meta(dayKey, ex); if(!m || m.u==='skill') return;
  var c = chain(dayKey, ex); if(c.since === dateKey) return;
  var s = presFor(dateKey, dayKey, ex);
  var vals = []; for(var j=0;j<ex[2];j++){ vals.push(+rec.v[j] || s.v); }
  var mx = Math.max.apply(null, vals), below = vals.filter(function(x){ return x < m.min; }).length;
  var allMax = vals.every(function(x){ return x >= m.max; });
  var v = s.v, w = s.w, why='same', detail='ثابت';
  if(m.u==='sec'){
    if(vals.every(function(x){ return x >= s.v; })){ v = Math.min(60, s.v + 5); why='up'; detail='زوّدنا 5 ثواني لأنك كمّلت الهدف كامل في كل المجموعات'; }
    else if(below >= 2){ v = Math.max(m.min, s.v - 5); why='down'; detail='نزّلنا 5 ثواني لأنك جبت أقل من '+m.min+' ثانية في '+below+' مجموعات'; }
  } else if(allMax){
    if(m.ws){ w = s.w + m.ws; why='up'; detail='زوّدنا '+m.ws+' كجم لأنك جبت '+m.max+' في كل المجموعات'; }
    else { v = s.v + 1; why='up'; detail='زوّدنا لأنك جبت '+m.max+' في كل المجموعات'; }
  } else if(below >= 2){
    if(m.ws){ w = Math.max(0, s.w - m.ws); why='down'; detail='نزّلنا '+m.ws+' كجم لأنك جبت أقل من '+m.min+' في '+below+' مجموعات'; }
    else { v = Math.max(m.min, s.v - 1); why='down'; detail='نزّلنا لأنك جبت أقل من '+m.min+' في '+below+' مجموعات'; }
  }
  if(v===s.v && w===s.w){ why='same'; detail='ثابت'; }
  state.prog[progKey(dayKey, ex)] = { v:v, w:w, why:why, detail:detail, since:dateKey };
  save();
}
function setManual(dateKey, dayKey, ex, val){
  var m = meta(dayKey, ex), s = presFor(dateKey, dayKey, ex);
  s.v = Math.max(0, Math.min(500, val));
  state.prog[progKey(dayKey, ex)] = { v:s.v, w:s.w, why:'manual', detail:'عدّلتها بنفسك', since:dateKey };
  save(); render();
}
function viewToday(){
  var now = new Date(), dk = todayKey(now), day = dayFor(dk);
  var html = '<div class="card"><div class="hd"><div><h2>'+arDate(now)+'</h2><div class="sub">'+(day.rest?'يوم راحة':'يوم تمرين')+'</div></div><span class="chip">'+esc(day.tag)+'</span></div>';

  if(day.rest){
    html += '<div class="rest"><div class="big">😴</div><h3>'+esc(day.title)+'</h3><p class="muted">'+esc(day.note)+'</p></div>';
    html += '<p class="muted">لو عايز تمرّن النهاردة بدل الراحة، اختار يوم:</p>';
  } else {
    var total=0, done=0;
    day.ex.forEach(function(ex,i){ total+=ex[2]; var r=logsOf(dk,day.key,i); for(var j=0;j<ex[2];j++){ if(r.d[j]) done++; } });
    var pct = total? Math.round(done/total*100):0;
    html += '<div class="progress"><i style="width:'+pct+'%"></i></div><div class="sub">'+done+' من '+total+' مجموعة'+(pct===100?' — خلصت النهاردة 💪':'')+'</div>';
    html += '<div class="restset">راحة بين المجموعات: '+[60,90,120,180].map(function(x){
      return '<button type="button" data-rest="'+x+'" class="'+(restDefault()===x?'on':'')+'">'+x+'ث</button>';
    }).join('')+'</div>';
    day.ex.forEach(function(ex,i){
      var m = meta(day.key, ex), s = m? presFor(dk, day.key, ex) : null;
      var r = logsOf(dk, day.key, i), all = true;
      for(var j=0;j<ex[2];j++){ if(!r.d[j]) all=false; }
      html += '<div class="ex"><div class="ex-top"><img src="'+ex[3]+'" alt="'+esc(ex[0])+'" data-img="'+ex[3]+'">'+
        '<div style="flex:1"><p class="ex-name"><bdi>'+esc(ex[0])+'</bdi>'+(all?' <span class="badge">خلصت</span>':'')+'</p><p class="ex-target">'+esc(ex[1])+'</p>';
      if(m){
        html += '<p class="pres'+(chain(day.key,ex).why==='up'?' up':(chain(day.key,ex).why==='down'?' down':''))+'">'+esc(presLine(dk, day.key, ex, s))+
          (m.u!=='skill'? ' <button type="button" class="editbtn" data-edit="'+i+'" aria-label="عدّل الرقم">✎</button>':'')+'</p>';
      }
      html += '<div class="setrows">';
      var skill = m && m.u==='skill';
      for(var j=0;j<ex[2];j++){
        var dn = !!r.d[j], val = r.v[j] || (s? s.v : '');
        html += '<div class="setrow'+(dn?' done':'')+'"><span class="si">'+(j+1)+'</span>'+
          (skill? '<div class="skilllbl">محاولة '+(j+1)+'</div>'
                : '<div class="step"><button type="button" data-dec="'+i+','+j+'" aria-label="قلل">−</button><b>'+val+'</b><button type="button" data-inc="'+i+','+j+'" aria-label="زوّد">+</button></div>')+
          '<button type="button" class="tick'+(dn?' on':'')+'" data-set="'+i+','+j+'" aria-pressed="'+(dn?'true':'false')+'" aria-label="مجموعة '+(j+1)+' — '+esc(ex[0])+'">'+(dn?'✓':'')+'</button></div>';
      }
      html += '</div>'+vidBtn(ex[0], ex[1])+'</div></div></div>';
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

/* ---------- تايمر الراحة ---------- */
function restDefault(){ return state.restDef || 90; }
function restFor(dayKey, ex){ var m = meta(dayKey, ex); return (m && m.rest) ? m.rest : restDefault(); }
function startTimer(sec){
  state.timer = { end: Date.now() + sec*1000, total: sec*1000 };
  save(); paintTimer();
}
function stopTimer(){ state.timer = null; save(); var el=$('timerOv'); if(el) el.remove(); }
function paintTimer(){
  var el = $('timerOv');
  if(!state.timer){ if(el) el.remove(); return; }
  if(!el){
    el = document.createElement('div'); el.id='timerOv'; el.className='timerov';
    el.innerHTML = '<div class="tbox"><div class="tcircle"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="54"/><circle class="fg" id="tArc" cx="60" cy="60" r="54"/></svg><div class="tnum" id="tNum">0:00</div></div>'+
      '<div class="tlbl">راحة — المجموعة الجاية</div>'+
      '<div class="trow"><button type="button" id="tPlus">+30 ثانية</button><button type="button" id="tSkip">تخطي</button></div></div>';
    document.body.appendChild(el);
    el.querySelector('#tPlus').addEventListener('click', function(){ state.timer.end += 30000; state.timer.total += 30000; save(); paintTimer(); });
    el.querySelector('#tSkip').addEventListener('click', stopTimer);
  }
  var left = Math.max(0, state.timer.end - Date.now());
  var mm = Math.floor(left/60000), ss = Math.ceil((left % 60000)/1000);
  if(ss===60){ mm++; ss=0; }
  var num = el.querySelector('#tNum');
  if(left>0){ num.textContent = mm + ':' + String(ss).padStart(2,'0'); }
  var arc = el.querySelector('#tArc'), C = 2*Math.PI*54;
  arc.style.strokeDasharray = C;
  arc.style.strokeDashoffset = C * (1 - (state.timer.total? Math.min(1, left/state.timer.total) : 0));
  if(left<=0 && !state.timer.done){
    state.timer.done = true;
    if(navigator.vibrate) navigator.vibrate([200,100,200]);
    num.textContent = 'خلصت ✓';
    setTimeout(function(){ if(state.timer && state.timer.done) stopTimer(); }, 2500);
  }
}
setInterval(function(){ if(state.timer) paintTimer(); }, 500);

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
        '<div style="flex:1"><p class="stnum">الدرجة '+(i+1)+(i===cur?' <span class="badge">إنت هنا</span>':'')+'</p><p class="nm"><bdi>'+esc(st[0])+'</bdi></p>'+vidBtn(st[0], '')+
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
  var T = F.totals || {}, S = F.supps || [];
  var html = '<div class="card"><h2>الإجمالي اليومي</h2>'+
    '<div class="kcal3">'+
      '<div><b class="ltr">2900–3000</b><span>أيام التمرين</span></div>'+
      '<div><b class="ltr">2600–2700</b><span>أيام الراحة</span></div>'+
      '<div><b class="ltr">150–160</b><span>جرام بروتين</span></div>'+
    '</div>'+
    '<p class="muted" style="margin-top:6px">'+esc(T.training||'')+' في أيام التمرين · '+esc(T.rest||'')+' في أيام الراحة · '+esc(T.protein||'')+' في اليومين.</p>'+
    (F.cooking? '<div class="cookrow"><span>'+esc(F.cooking.label)+'</span><b class="ltr">'+F.cooking.kcal+'</b></div><p class="muted" style="margin-top:2px">البند ده محسوب <b>جوّه</b> الإجمالي اليومي فوق، مش زيادة عليه.</p><p class="muted">'+esc(F.cooking.note)+'</p>':'')+
    '</div>';
  html += '<div class="card"><h2>الأكل: زيادة تدريجية لـ78 كجم</h2><p class="muted">'+esc(F.intro)+'</p>'+
    '<table class="tbl">'+F.facts.map(function(f){return '<tr><th>'+esc(f[0])+'</th><td>'+esc(f[1])+'</td></tr>';}).join('')+'</table></div>';
  if(S.length){
    html += '<div class="card"><h2>المكملات</h2><div class="supps">'+S.map(function(x){
      return '<div class="supp"><div class="sup-nm"><bdi>'+esc(x.name)+'</bdi></div><div class="sup-dose">'+esc(x.dose)+'</div><div class="sup-when">'+esc(x.when)+'</div></div>';
    }).join('')+'</div>'+(F.suppTotal? '<div class="note">'+esc(F.suppTotal)+'</div>':'')+'<p class="muted">المكملات دي مكمّلة للأكل، مش بديل عنه. لو مش متوفرة، الأكل لوحده كفاية.</p></div>';
  }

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

  html += '<div class="card tight"><div class="verline"><span>نسخة التطبيق: <b class="ltr">'+APP_VER+'</b></span>'+
    '<button type="button" class="btn ghost" style="width:auto;margin:0;min-height:40px;padding:0 14px;font-size:14px" data-update="1">تحقق من تحديث</button></div></div>';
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
    var ex = day.ex[+p[0]]; if(!ex) return;
    var wasDone = !!logsOf(dk, day.key, +p[0]).d[+p[1]];
    toggleSet(dk, day.key, ex, +p[0], +p[1]);
    if(!wasDone) startTimer(restFor(day.key, ex));
  } else if(t.hasAttribute('data-inc') || t.hasAttribute('data-dec')){
    var q = t.getAttribute(t.hasAttribute('data-inc')?'data-inc':'data-dec').split(',');
    var dk2 = todayKey(), day2 = dayFor(dk2), ex2 = day2.ex[+q[0]]; if(!ex2) return;
    bumpSet(dk2, day2.key, ex2, +q[0], +q[1], t.hasAttribute('data-inc')? 1 : -1);
  } else if(t.hasAttribute('data-edit')){
    var dk3 = todayKey(), day3 = dayFor(dk3), ex3 = day3.ex[+t.getAttribute('data-edit')]; if(!ex3) return;
    var mm = meta(day3.key, ex3), ss = presFor(dk3, day3.key, ex3);
    var unit = mm.u==='sec' ? 'ثانية' : 'عدّة';
    var ans = prompt('الرقم المقترح للجلسة ('+unit+'):', String(ss.v));
    if(ans!==null && ans.trim()!=='' && !isNaN(+ans)) setManual(dk3, day3.key, ex3, Math.round(+ans));
  } else if(t.hasAttribute('data-video')){
    openVideo(t.getAttribute('data-video'), t.getAttribute('data-target'));
  } else if(t.hasAttribute('data-update')){
    toast('بنتأكد من التحديث…');
    if(navigator.serviceWorker && navigator.serviceWorker.getRegistration){
      navigator.serviceWorker.getRegistration().then(function(r){ if(r) r.update(); }).catch(function(){});
    }
  } else if(t.hasAttribute('data-rest')){
    state.restDef = +t.getAttribute('data-rest'); save(); render();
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
(function timerInit(){ if(state.timer && state.timer.end && state.timer.end > Date.now()) paintTimer(); else if(state.timer){ state.timer=null; save(); } })();
(function migrate(){ var ch=false; for(var d in state.log){ for(var k in state.log[d]){ if(Array.isArray(state.log[d][k])){ state.log[d][k] = {v:[], d: state.log[d][k].map(Boolean)}; ch=true; } } } if(ch) save(); })();
document.documentElement.setAttribute('data-theme', state.theme||'dark');
$('themeBtn').textContent = (state.theme||'dark')==='dark'?'🌙':'☀️';
var h = (location.hash||'').replace('#','');
if(['today','ladders','food','log'].indexOf(h)>=0) state.tab=h;
render();

var deferredPrompt=null;
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferredPrompt=e; $('installBtn').hidden=false; document.body.classList.add('hasinstall'); });
$('installBtn').addEventListener('click', function(){ if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt=null; } this.hidden=true; document.body.classList.remove('hasinstall'); });

if('serviceWorker' in navigator){ window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js?v=10').catch(function(){}); }); }
})();
