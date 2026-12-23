/* Calisthenics — offline app. All state in localStorage. UI in English, food content in Arabic. */
(function(){
'use strict';
var F = window.PLAN_FOOD, CALC = window.PLAN_CALC, MOVES = window.MOVES;
var WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var MO = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var KEY='calis1', APP_VER='v12';
var LVL = ['','Very beginner','Beginner','Beginner+','Novice','Intermediate','Advanced','Expert','Elite'];

var state = {
  tab:'today', theme:'dark',
  log:{}, pick:{}, stages:{}, entries:[], shop:{}, prog:{}, snap:{},
  sess:null, sessions:[],
  assess:null,        // { date, ans, goal, suggested, levels }
  levels:{},          // movement key -> level override
  ups:{},             // progression counters
  aw:null             // assessment wizard in progress { step, ans }
};
try{ var raw = localStorage.getItem(KEY); if(raw){ var s = JSON.parse(raw); for(var k in s){ if(s[k]!==undefined) state[k]=s[k]; } } }catch(e){}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} }

/* ---------- plan bootstrap ---------- */
var D=[], PROG={}, MAP={}, PLAN=null;
function assessInput(){
  var a = (state.assess && state.assess.ans) || {};
  var o = { weight:a.weight||70, height:a.height||170, age:a.age||30, pullups:a.pullups||0,
            pushups:a.pushups||0, dips:a.dips||0, handstand:a.handstand||'no',
            frontlever:a.frontlever||'no', days:a.days||5, goal:a.goal||'muscle',
            suggested:(state.assess&&state.assess.suggested)||'muscle', levels:state.levels };
  return o;
}
function rebuildPlan(){
  PLAN = CALC.buildPlan(assessInput());
  D = PLAN.days; PROG = PLAN.prog; MAP = PLAN.map;
}
rebuildPlan();

function todayKey(d){ d = d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function enDate(d){ return WD[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]; }
function fmtD(dk){ var a=String(dk).split('-'); if(a.length<3) return dk; return (+a[2])+' '+MO[(+a[1])-1]; }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function $(id){ return document.getElementById(id); }
var app = $('app');
function toast(msg){ var t=$('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('show');},1800); }
function daysBetween(a,b){ return Math.round((new Date(b+'T12:00:00') - new Date(a+'T12:00:00'))/86400000); }

/* ---------- video ---------- */
function vidOf(name){ var v=(window.EX_VIDEOS||{})[name]; if(!v) return null;
  if(typeof v === 'string') return { id:v, short:false }; return { id:v.id, short:!!v.short, st:v.st||0, en:v.en||0 }; }
function clipOf(name){ return (window.EX_CLIPS||{})[name] || null; }
function vidBtn(name, target){
  var hasClip = !!clipOf(name);
  if(!hasClip && !vidOf(name)) return '';
  var label = hasClip ? '▶ Watch the move' : '▶ Watch more on YouTube (online)';
  return '<button type="button" class="vidbtn" data-video="'+esc(name)+'" data-target="'+esc(target||'')+'">'+label+'</button>';
}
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
  var b = document.createElement('button'); b.type='button'; b.className='vidplay'; b.setAttribute('aria-label','Play video');
  b.innerHTML = '<span class="vidplayicon">▶</span><span class="vidplaytxt">Play the move</span>';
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
    ? '<div class="vidfoot"><span class="muted">Original clip: </span><a class="vidalt" href="'+esc(clip.from)+'" target="_blank" rel="noopener noreferrer">'+esc(clip.label||'source')+'</a></div>'
    : '<div class="vidfoot" id="vidFoot" hidden></div>';
  ov.innerHTML = '<div class="vidsheet" role="dialog" aria-modal="true" aria-label="Video '+esc(name)+'">'+
    '<div class="vidhead"><span class="vidtitle"><bdi>'+esc(name)+'</bdi></span><button type="button" class="vidclose" id="vidX" aria-label="Close">✕</button></div>'+
    (target? '<div class="vidtarget">'+esc(target)+'</div>':'')+
    media + foot + '</div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', function(e){ if(e.target === ov) closeVideo(); });
  ov.querySelector('#vidX').addEventListener('click', closeVideo);
  var showFoot = function(){
    var ft = ov.querySelector('#vidFoot'); if(!ft) return;
    ft.hidden = false;
    ft.innerHTML = '<span class="muted">Not playing? </span><a class="vidalt" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">Open on YouTube</a>';
  };
  var blocked = function(){
    var f = ov.querySelector('.vidframe'); if(!f) return;
    showFoot();
    f.innerHTML = '<div class="vidblocked"><div class="vidlock">🔒</div><p>This video does not allow playback inside other apps.</p>'+
      '<a class="btn primary" style="display:block;text-align:center;text-decoration:none;padding:14px" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">Open on YouTube</a></div>';
  };
  if(clip){ var vd = ov.querySelector('#vidVid'); if(vd){ try{ vd.play(); }catch(e){} } return; }
  loadYT().then(function(){
    ytPlayer = new window.YT.Player('vidFrame', {
      videoId: id,
      playerVars:(function(){ var pv={ autoplay:1, mute:1, rel:0, playsinline:1, modestbranding:1, origin:location.origin }; if(vst){ pv.start=vst; pv.end=ven; } return pv; })(),
      events:{
        onReady:function(e){ try{ e.target.playVideo(); }catch(err){}
          setTimeout(function(){ var st=-1; try{ st = e.target.getPlayerState(); }catch(err){}
            if(st !== 1 && ov.parentNode) showPlay(ov, e.target); }, 2000); },
        onStateChange:function(e){
          if(e.data === 1){ var pb = ov.querySelector('.vidplay'); if(pb) pb.parentNode.removeChild(pb); }
          if(e.data === 0 && vst && ov.parentNode){ try{ e.target.seekTo(vst, true); e.target.playVideo(); }catch(err){} } },
        onError:function(e){ if([2,5,100,101,150].indexOf(e.data)>=0) blocked(); else showFoot(); }
      }
    });
  }).catch(function(){
    var host = ov.querySelector('#vidFrame'); if(!host) return;
    host.innerHTML = '<iframe src="'+ytUrl(id, vst, ven)+'" title="'+esc(name)+'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen frameborder="0"></iframe>';
  });
}

/* ---------- form guidance ---------- */
function formKeyOf(name){ return (window.FORM_BY_NAME||{})[name] || null; }
function formOf(name){
  var lv = window.FORMS_BY_LEVEL ? window.FORMS_BY_LEVEL[name] : null;
  if(lv) return lv;
  var hf = window.HOME_FORMS ? window.HOME_FORMS[name] : null;
  if(hf) return hf;
  var k = formKeyOf(name);
  if(!k) return null;
  if((window.NO_FAMILY_FORM||[]).indexOf(name) >= 0) return null;
  return (window.FORMS||{})[k] || null;
}
function formBtn(name){
  if(!formOf(name)) return '';
  return '<button type="button" class="formbtn" data-form="'+esc(name)+'">📋 Form</button>';
}
function openForm(name){
  var f = formOf(name);
  if(!f) return;
  var ov = document.createElement('div'); ov.id='formOv'; ov.className='vidov';
  ov.innerHTML = '<div class="vidsheet" role="dialog" aria-modal="true" aria-label="Form '+esc(name)+'">'+
    '<div class="vidhead"><span class="vidtitle"><bdi>'+esc(name)+'</bdi></span><button type="button" class="vidclose" id="formX" aria-label="Close">✕</button></div>'+
    '<div class="formbody">'+
      '<p class="kv"><b>Set up:</b> '+esc(f.setup)+'</p>'+
      '<p class="kv"><b>Lowering:</b> '+esc(f.lower)+'</p>'+
      '<p class="kv"><b>Drive:</b> '+esc(f.drive)+'</p>'+
      '<h4>Common mistakes</h4><ul class="clean">'+f.mistakes.map(function(m){return '<li>'+esc(m)+'</li>';}).join('')+'</ul>'+
      '<div class="warnbox"><b>Injury note:</b> '+esc(f.injury)+'</div>'+
      '<p class="muted">Source: <a class="vidalt" href="'+esc(f.src.u)+'" target="_blank" rel="noopener noreferrer">'+esc(f.src.n)+'</a></p>'+
    '</div></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', function(e){ if(e.target===ov) ov.remove(); });
  ov.querySelector('#formX').addEventListener('click', function(){ ov.remove(); });
}

/* ---------- assessment ---------- */
var AW_STEPS = 10;
function awStart(fresh){
  state.aw = { step:0, ans: fresh ? {} : Object.assign({}, (state.assess&&state.assess.ans)||{}) };
  /* no prefilled values: nothing personal is shipped in the app */
  save(); render();
}
function awSet(k, v){ state.aw.ans[k] = v; save(); }
function awNext(){ if(state.aw.step < AW_STEPS-1){ state.aw.step++; save(); render(); } }
function awBack(){ if(state.aw.step>0){ state.aw.step--; save(); render(); } }
function awFinish(){
  var a = state.aw.ans;
  var L = CALC.levelsFrom(a);
  var rec = CALC.recommendGoal(a, L);
  var goal = a.goal==='suggest' ? rec.goal : a.goal;
  state.assess = { date:todayKey(), ans:a, goal:goal, chosen:a.goal, suggested:rec.goal, why:rec.why, levels:L };
  state.levels = {};
  state.ups = {};
  state.aw = null;
  rebuildPlan();
  save();
  toast('Plan built for '+goalName(goal));
  state.tab='plan'; render();
}
function goalName(k){ var g = CALC.GOALS.filter(function(x){return x.k===k;})[0]; return g? g.name : k; }
function goalIcon(k){ var g = CALC.GOALS.filter(function(x){return x.k===k;})[0]; return g? g.icon : '🎯'; }

function awCanNext(){
  var a = state.aw.ans, st = state.aw.step;
  return st===0 ? !!(a.weight && a.height && a.age) : (st>=1 && st<=3) ? true
       : st===4 ? !!a.hang : st===5 ? !!a.handstand : st===6 ? !!a.frontlever
       : st===7 ? !!(a.equip && a.equip.length) : st===8 ? !!a.days : !!a.goal;
}
function awView(){
  var a = state.aw.ans, st = state.aw.step;
  var head = '<div class="card"><div class="hd"><div><h2>Quick assessment</h2><div class="sub">Step '+(st+1)+' of '+AW_STEPS+'</div></div>'+
    (state.assess? '<button type="button" class="iconbtn" data-aw-cancel="1" aria-label="Cancel">✕</button>':'')+'</div>'+
    '<div class="progress"><i style="width:'+Math.round((st+1)/AW_STEPS*100)+'%"></i></div></div>';
  var body = '';
  function num(k, label, hint, min, max, step, unit){
    return '<div class="awfield'+(k==='age'?' wide':'')+'"><label class="f" for="aw_'+k+'">'+label+'</label>'+
      '<input type="number" id="aw_'+k+'" inputmode="decimal" min="'+min+'" max="'+max+'" step="'+step+'" value="'+(a[k]!==undefined?a[k]:'')+'" data-awk="'+k+'">'+
      (hint? '<p class="muted" style="margin-top:4px">'+hint+'</p>':'')+'</div>';
  }
  if(st===0){
    body = '<div class="card"><h3>Your body</h3>'+
      '<div class="awgrid">'+num('weight','Weight (kg)','',30,200,0.1)+
      num('height','Height (cm)','',120,230,1)+num('age','Age','',12,90,1)+'</div>'+
      '<p class="muted">Used for calories and progress checks only. It never leaves the phone.</p></div>';
  } else if(st===1){
    body = '<div class="card"><h3>Max pull-ups</h3><p class="muted">Clean reps, chin over the bar, full hang at the bottom. No kipping.</p>'+
      num('pullups','Reps','Put 0 if you cannot do one yet.',0,60,1)+'</div>';
  } else if(st===2){
    body = '<div class="card"><h3>Max push-ups</h3><p class="muted">Full range, body in one line, chest near the floor.</p>'+
      num('pushups','Reps','',0,150,1)+'</div>';
  } else if(st===3){
    body = '<div class="card"><h3>Max dips</h3><p class="muted">Parallel bars or rings, full depth, shoulders down.</p>'+
      num('dips','Reps','',0,100,1)+'</div>';
  } else if(st===4){
    body = '<div class="card"><h3>Bar hang</h3><p class="muted">How long can you hang from the bar with both hands?</p>'+
      '<div class="awopts">'+[['0','I cannot hang yet'],['lt5','Under 5 seconds'],['5to15','5 to 15 seconds'],['15to30','15 to 30 seconds'],['30plus','More than 30 seconds']].map(function(o){
        return '<button type="button" class="awopt'+(a.hang===o[0]?' on':'')+'" data-awpick="hang:'+o[0]+'">'+o[1]+'</button>';
      }).join('')+'</div><p class="muted">This decides where you start on the pulling ladder.</p></div>';
  } else if(st===5){
    body = '<div class="card"><h3>Handstand</h3><p class="muted">Can you hold a free handstand, away from the wall?</p>'+
      pick3('handstand', a.handstand, ['no','assisted','yes'], ['Not yet','With the wall / help','Yes, free standing'])+'</div>';
  } else if(st===6){
    body = '<div class="card"><h3>Front lever</h3><p class="muted">Can you hold a front lever, even tucked?</p>'+
      pick3('frontlever', a.frontlever, ['no','assisted','yes'], ['Not yet','Tuck or band only','Yes, full lever'])+'</div>';
  } else if(st===7){
    var eq = a.equip || ['nothing'];
    var opts = [['nothing','Nothing — bodyweight only'],['bar','Pull-up bar'],['bands','Resistance bands'],
                ['rings','Rings'],['dumbbells','Dumbbells'],['gym','Full gym']];
    body = '<div class="card"><h3>What do you have?</h3><p class="muted">Pick everything you can train with. The plan swaps any exercise you cannot do for a bodyweight version.</p>'+
      '<div class="awopts">'+opts.map(function(o){
        var on = eq.indexOf(o[0])>=0;
        return '<button type="button" class="awopt'+(on?' on':'')+'" data-awequip="'+o[0]+'">'+o[1]+'</button>';
      }).join('')+'</div>'+
      '<p class="muted">Picking “Nothing” gives you a full plan with only the floor, a wall and a chair.</p></div>';
  } else if(st===8){
    body = '<div class="card"><h3>Training days per week</h3><p class="muted">Days you can actually train, not the ideal number.</p>'+
      '<div class="awopts">'+[3,4,5,6].map(function(n){
        return '<button type="button" class="awopt'+(a.days===n?' on':'')+'" data-awdays="'+n+'">'+n+' days</button>';
      }).join('')+'</div></div>';
  } else {
    body = '<div class="card"><h3>What is your goal?</h3><p class="muted">Your plan is built from this. Pick what you actually want.</p>'+
      '<div class="awgoals">'+CALC.GOALS.map(function(g){
        return '<button type="button" class="awgoal'+(a.goal===g.k?' on':'')+'" data-awgoal="'+g.k+'">'+
          '<b>'+g.icon+' '+esc(g.name)+'</b><small>'+esc(g.blurb)+'</small></button>';
      }).join('')+
      '<button type="button" class="awgoal'+(a.goal==='suggest'?' on':'')+'" data-awgoal="suggest">'+
        '<b>🤔 Not sure — suggest one</b><small>We pick the goal your current numbers are closest to.</small></button></div></div>';
  }
  var canNext = awCanNext();
  var last = st===AW_STEPS-1;
  var nav = '<div class="card tight"><div class="row">'+
    (st>0? '<button type="button" class="btn ghost" data-aw-back="1">Back</button>':'')+
    '<button type="button" class="btn primary" data-aw-next="1"'+(canNext?'':' disabled')+'>'+(last? 'Build my plan':'Next')+'</button></div>'+
    (state.assess? '':'<button type="button" class="btn ghost" data-aw-skip="1" style="margin-top:8px">Skip — start with a general beginner plan</button>')+
    '</div>';
  return head + body + nav;
}
function pick3(k, cur, vals, labels){
  return '<div class="awopts">'+vals.map(function(v,i){
    return '<button type="button" class="awopt'+(cur===v?' on':'')+'" data-awpick="'+k+':'+v+'">'+labels[i]+'</button>';
  }).join('')+'</div>';
}

/* ---------- plan / result view ---------- */
function viewPlan(){
  var A = state.assess; if(!A){ return '<div class="card"><h3>No plan yet</h3><p class="muted">Run the assessment to build one.</p>'+
    '<button type="button" class="btn primary" data-aw-start="1">Start assessment</button></div>'; }
  var K = PLAN.kcal, L = A.levels, days = PLAN.days.filter(function(x){return !x.rest;});
  var age = daysBetween(A.date, todayKey());
  var html = '<div class="card"><div class="hd"><div><h2>Your plan</h2><div class="sub">Goal: '+goalIcon(A.goal)+' '+esc(goalName(A.goal))+' · built '+fmtD(A.date)+'</div></div></div>';
  if(A.chosen==='suggest') html += '<div class="note"><b>Suggested for you:</b> '+esc(goalName(A.goal))+'. '+esc(A.why||'')+'</div>';
  html += '<div class="kcal3"><div><b>'+K.training+'</b><span>kcal training day</span></div>'+
    '<div><b>'+K.rest+'</b><span>kcal rest day</span></div><div><b>'+K.protein+' g</b><span>protein</span></div></div>'+
    '<p class="muted">'+(PLAN.home? 'Equipment: bodyweight only — every exercise is swapped for a home version.' : 'Equipment: '+((A.ans.equip||['nothing']).join(', ')))+'</p>'+
    '<p class="muted">Maintenance ≈ '+K.tdee+' kcal · '+K.days+' training days a week · carbs '+K.carbs+' g · fat '+K.fat+' g.</p>'+
    '<div class="row" style="margin-top:10px"><button type="button" class="btn ghost" data-aw-start="1">Redo assessment</button>'+
    '<button type="button" class="btn ghost" data-goal="1">Change goal</button></div>'+
    (age>=30? '<div class="warnbox">Monthly check-in: your last assessment was '+age+' days ago. Redo it so the plan matches your new numbers.</div>':'')+
    '</div>';
  html += '<div class="card"><h3>Starting levels</h3><div class="lvlist">';
  var lvKeys = PLAN.home ? ['hpull','hpush','hdip','hlegs','hcore','hhinge','hskill']
                         : ['pull','push','dip','ohp','hs','fl','mu','legs','core'];
  var lvLib = PLAN.home ? (window.HOME_MOVES||{}) : MOVES;
  var lvMap = PLAN.home ? {hpull:'pull',hpush:'push',hdip:'dip',hlegs:'legs',hcore:'core',hhinge:'hinge',hskill:'hs'} : null;
  lvKeys.forEach(function(k){
    var base = lvMap ? lvMap[k] : k;
    var lv = Math.min((state.levels[base]||L[base]||1), (lvLib[k]?lvLib[k].ladder.length:4));
    html += '<div class="lvrow"><span>'+esc(lvLib[k]?lvLib[k].label:k)+'</span><b class="lvb">'+LVL[lv]+'</b></div>';
  });
  html += '</div><p class="muted">Levels move up by themselves when you hit the top of the rep range three sessions in a row.</p></div>';
  html += '<div class="card"><h3>Weekly split</h3><div class="spl">'+days.map(function(d){
    return '<div class="splrow"><b>'+esc(d.tag)+'</b><span>'+esc(d.icon)+' '+esc(d.title)+'</span><small>'+d.ex.length+' exercises · '+
      d.ex.reduce(function(s,e){return s+e[2];},0)+' sets</small></div>';
  }).join('')+'</div></div>';
  return html;
}
function viewGoalPick(){
  var a = Object.assign({}, state.assess.ans);
  return '<div class="card"><h3>Change goal</h3><p class="muted">The plan is rebuilt from your last assessment and the goal you pick.</p>'+
    '<div class="awgoals">'+CALC.GOALS.map(function(g){
      return '<button type="button" class="awgoal'+(a.goal===g.k?' on':'')+'" data-goalpick="'+g.k+'"><b>'+g.icon+' '+esc(g.name)+'</b><small>'+esc(g.blurb)+'</small></button>';
    }).join('')+
    '<button type="button" class="awgoal'+(a.goal==='suggest'?' on':'')+'" data-goalpick="suggest"><b>🤔 Not sure — suggest one</b><small>Pick from my numbers.</small></button></div>'+
    '<button type="button" class="btn ghost" data-goal="1">Cancel</button></div>';
}

/* ---------- today ---------- */
function dayFor(dateKey){
  if(state.pick[dateKey]) { var p = D.filter(function(x){return x.key===state.pick[dateKey];})[0]; if(p) return p; }
  var now = new Date(dateKey+'T12:00:00');
  var key = MAP[now.getDay()];
  return D.filter(function(x){return x.key===key;})[0] || D[0];
}
function progKey(dayKey, ex){ return dayKey+'#'+ex[0]; }
function meta(dayKey, ex){ return PROG[progKey(dayKey,ex)] || null; }
function chain(dayKey, ex){
  var k = progKey(dayKey, ex), m = meta(dayKey, ex);
  if(!state.prog[k]) state.prog[k] = { v: m? (m.start||0) : 0, w: (m && m.w)? m.w : 0, why:'start', detail:'', since:null };
  return state.prog[k];
}
function presFor(dateKey, dayKey, ex){
  var k = progKey(dayKey, ex), c = chain(dayKey, ex);
  var day = state.snap[dateKey] || (state.snap[dateKey]={});
  if(!day[k]){ day[k] = { v:c.v, w:c.w }; save(); }
  return day[k];
}
function unitTxt(m, v){ return m.u==='sec' ? v+' sec' : v+' reps'; }
function presNow(m, s){ return m.w ? (s.v+' reps · '+s.w+' kg') : unitTxt(m, s.v); }
function presLine(dateKey, dayKey, ex, s){
  var m = meta(dayKey, ex); if(!m) return '';
  if(m.u==='skill') return 'Target comes from your skill level';
  var c = chain(dayKey, ex), now = presNow(m, s);
  if(c.why==='manual' && c.since===dateKey) return 'Today: '+now+' — you set this';
  if(c.since===dateKey) return 'Today: '+now+' · next session: '+presNow(m, c)+' — '+c.detail;
  if(c.since && c.since<dateKey) return 'Today: '+now+' — '+c.detail;
  return 'Today: '+now+' — first session';
}
function logsOf(dateKey, dayKey, i){
  var g = state.log[dateKey]||{}, rec = g[dayKey+':'+i];
  if(!rec) return {v:[], d:[]};
  if(Array.isArray(rec)){ return {v:[], d:rec.map(Boolean)}; }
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
  var below = vals.filter(function(x){ return x < m.min; }).length;
  var allMax = vals.every(function(x){ return x >= m.max; });
  var v = s.v, w = s.w, why='same', detail='holding';
  if(m.u==='sec'){
    if(vals.every(function(x){ return x >= s.v; })){ v = Math.min(90, s.v + 5); why='up'; detail='+5 sec, you hit the target in every set'; }
    else if(below >= 2){ v = Math.max(m.min, s.v - 5); why='down'; detail='-5 sec, you were under '+m.min+' sec in '+below+' sets'; }
  } else if(allMax){
    if(m.ws){ w = s.w + m.ws; why='up'; detail='+'+m.ws+' kg, you hit '+m.max+' in every set'; }
    else { v = s.v + 1; why='up'; detail='+1 rep, you hit '+m.max+' in every set'; }
  } else if(below >= 2){
    if(m.ws){ w = Math.max(0, s.w - m.ws); why='down'; detail='-'+m.ws+' kg, you were under '+m.min+' in '+below+' sets'; }
    else { v = Math.max(m.min, s.v - 1); why='down'; detail='-1 rep, you were under '+m.min+' in '+below+' sets'; }
  }
  if(v===s.v && w===s.w){ why='same'; detail='holding'; }
  state.prog[progKey(dayKey, ex)] = { v:v, w:w, why:why, detail:detail, since:dateKey };
  var k = progKey(dayKey, ex);
  if(why==='up' && m.mv){
    state.ups[k] = (state.ups[k]||0)+1;
    if(state.ups[k] >= 3) levelUp(m.mv);
  } else if (why==='down'){ state.ups[k] = 0; }
  save();
}
function levelUp(mvKey){
  var mv = MOVES[mvKey]; if(!mv) return;
  var cur = state.levels[mvKey] || PLAN.levels[mvKey] || 1;
  if(cur >= mv.ladder.length) return;
  state.levels[mvKey] = cur+1;
  state.ups = {};
  rebuildPlan();
  toast(mv.label+': level up → '+LVL[cur+1]);
}
function setManual(dateKey, dayKey, ex, val){
  var s = presFor(dateKey, dayKey, ex);
  s.v = Math.max(0, Math.min(500, val));
  state.prog[progKey(dayKey, ex)] = { v:s.v, w:s.w, why:'manual', detail:'you set this', since:dateKey };
  save(); render();
}
function viewToday(){
  var now = new Date(), dk = todayKey(now), day = dayFor(dk);
  var stale = state.assess ? daysBetween(state.assess.date, dk) : 0;
  var html = '';
  if(stale >= 30){
    html += '<div class="warnbox"><b>Monthly check-in due</b><br>Your assessment is '+stale+' days old. Redo it and the plan rebuilds on your new numbers.'+
      '<button type="button" class="btn primary" data-aw-start="1" style="margin-top:8px">Redo assessment</button></div>';
  }
  html += '<div class="card"><div class="hd"><div><h2>'+enDate(now)+'</h2><div class="sub">'+(day.rest?'Rest day':'Training day')+'</div></div><span class="chip">'+esc(day.tag)+'</span></div>';
  if(day.rest){
    html += '<div class="rest"><div class="big">😴</div><h3>'+esc(day.title)+'</h3><p class="muted">'+esc(day.note)+'</p></div>'+
      '<p class="muted">Want to train today anyway? Pick a day:</p>';
  } else {
    var total=0, done=0;
    day.ex.forEach(function(ex,i){ total+=ex[2]; var r=logsOf(dk,day.key,i); for(var j=0;j<ex[2];j++){ if(r.d[j]) done++; } });
    var pct = total? Math.round(done/total*100):0;
    html += '<div class="progress"><i style="width:'+pct+'%"></i></div><div class="sub">'+done+' of '+total+' sets'+(pct===100?' — done for today 💪':'')+'</div>';
    html += '<div class="restset">Rest between sets: '+[45,60,90,120,180].map(function(x){
      return '<button type="button" data-rest="'+x+'" class="'+(restDefault()===x?'on':'')+'">'+x+'s</button>';
    }).join('')+'</div>';
    html += '<button type="button" class="btn primary big" data-s-start="1">'+(done===total && total? 'Start another session ▶' : 'Start workout ▶')+'</button>';
    html += '<p class="muted" style="text-align:center;margin:2px 0 0">Guided: set by set, the rest timer runs itself.</p>';
    day.ex.forEach(function(ex,i){
      var m = meta(day.key, ex), s = m? presFor(dk, day.key, ex) : null;
      var r = logsOf(dk, day.key, i), all = true;
      for(var j=0;j<ex[2];j++){ if(!r.d[j]) all=false; }
      html += '<div class="ex"><div class="ex-top"><img src="'+ex[3]+'" alt="'+esc(ex[0])+'" data-img="'+ex[3]+'">'+
        '<div style="flex:1"><p class="ex-name"><bdi>'+esc(ex[0])+'</bdi>'+(all?' <span class="badge">Done</span>':'')+'</p><p class="ex-target">'+esc(ex[1])+'</p>';
      if(m){
        html += '<p class="pres'+(chain(day.key,ex).why==='up'?' up':(chain(day.key,ex).why==='down'?' down':''))+'">'+esc(presLine(dk, day.key, ex, s))+
          (m.u!=='skill'? ' <button type="button" class="editbtn" data-edit="'+i+'" aria-label="Edit target">✎</button>':'')+'</p>';
      }
      html += '<div class="setrows">';
      var skill = m && m.u==='skill';
      for(var j2=0;j2<ex[2];j2++){
        var dn = !!r.d[j2], val = r.v[j2] || (s? s.v : '');
        html += '<div class="setrow'+(dn?' done':'')+'"><span class="si">'+(j2+1)+'</span>'+
          (skill? '<div class="skilllbl">Attempt '+(j2+1)+'</div>'
                : '<div class="step"><button type="button" data-dec="'+i+','+j2+'" aria-label="Less">−</button><b>'+val+'</b><button type="button" data-inc="'+i+','+j2+'" aria-label="More">+</button></div>')+
          '<button type="button" class="tick'+(dn?' on':'')+'" data-set="'+i+','+j2+'" aria-pressed="'+(dn?'true':'false')+'" aria-label="Set '+(j2+1)+' — '+esc(ex[0])+'">'+(dn?'✓':'')+'</button></div>';
      }
      html += '</div><div class="btnrow">'+vidBtn(ex[0], ex[1])+formBtn(ex[0])+'</div></div></div></div>';
    });
    html += '<div class="note">Skills first while you are fresh, then strength, then accessories. Never take a skill to failure.</div>';
  }
  html += '<div class="plan-pick">'+D.filter(function(x){return !x.rest;}).map(function(x){
    return '<button type="button" data-pick="'+x.key+'" class="'+(day.key===x.key?'on':'')+'">'+esc(x.tag)+'<br><small>'+esc(x.title)+'</small></button>';
  }).join('')+'</div>';
  if(state.pick[dk]) html += '<button type="button" class="btn ghost" data-pick="">↩︎ Back to the weekly split</button>';
  html += '</div>';
  return html;
}

/* ---------- rest timer ---------- */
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
      '<div class="tlbl">Rest — next set</div>'+
      '<div class="trow"><button type="button" id="tPlus">+30 sec</button><button type="button" id="tSkip">Skip</button></div></div>';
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
    num.textContent = 'Done ✓';
    setTimeout(function(){ if(state.timer && state.timer.done) stopTimer(); }, 2500);
  }
}
setInterval(function(){ if(state.timer) paintTimer(); if(state.sess && state.sess.restEnd) paintSessRest(); var se=$('sElapsed'); if(se && state.sess) se.textContent = fmtSec((Date.now()-state.sess.start)/1000); }, 400);

/* ---------- ladders ---------- */
function viewLadders(){
  var A = state.assess;
  var homeMode = !!(PLAN && PLAN.home);
  var html = '<div class="card"><h2>Skill and strength ladders</h2><p class="muted">Every movement has four levels: very beginner, beginner, intermediate, advanced. You move up when you own the level, not before.</p>'+
    '<div class="note"><b>How to use it:</b> put skills first in the session while fresh, 10 minutes per skill, never to failure, 90 seconds to 2 minutes between attempts.</div></div>';
  var order = homeMode ? ['hskill','hpull','hpush','hdip','hlegs','hcore','hhinge']
                       : ['hs','fl','mu','pull','push','dip','ohp','legs','core','pull2','hinge','hang','side'];
  var LIB = homeMode ? (window.HOME_MOVES||{}) : MOVES;
  order.forEach(function(k){
    var mv = LIB[k]; if(!mv) return;
    var cur = (state.levels[k]!==undefined) ? state.levels[k] : ((A && A.levels[k]) || 1);
    cur = Math.min(cur, mv.ladder.length);
    html += '<details class="acc"'+((k==='hs'||k==='hskill')?' open':'')+'><summary><span>'+esc(mv.label)+'</span><span class="badge">'+LVL[cur]+'</span></summary><div class="body">';
    mv.ladder.forEach(function(lv,i){
      var n = i+1, isCur = n===cur;
      html += '<div class="stage'+(isCur?' cur':'')+'"><img src="'+lv.img+'" alt="'+esc(lv.n)+'" data-img="'+lv.img+'">'+
        '<div style="flex:1"><p class="stnum">Level '+n+(isCur?' <span class="badge">You are here</span>':'')+'</p><p class="nm"><bdi>'+esc(lv.n)+'</bdi></p>'+
        '<div class="btnrow">'+vidBtn(lv.n, '')+formBtn(lv.n)+'</div>'+
        '<p class="kv"><b>Work:</b> '+esc(presText(lv))+'</p>'+
        '<p class="kv"><b>Move up when:</b> '+esc(lv.crit)+'</p>'+
        (isCur? '':'<button type="button" class="btn ghost" style="min-height:40px;font-size:14px;padding:6px" data-lvl="'+k+','+n+'">I am at this level</button>')+
        '</div></div>';
    });
    html += '</div></details>';
  });
  return html;
}
function presText(lv){
  var s = lv.sets || 3;
  if (lv.hold) return s+' sets × '+lv.hold+' sec · rest '+lv.rest+'s';
  if (lv.reps) return s+' sets × '+lv.reps+' reps · rest '+lv.rest+'s';
  if (lv.w) return s+' sets × '+lv.min+'–'+lv.max+' reps · +'+lv.w+' kg · rest '+Math.round(lv.rest/60)+' min';
  return s+' sets × '+lv.min+'–'+lv.max+' reps · rest '+lv.rest+'s';
}

/* ---------- food (Arabic content, English chrome) ---------- */
function viewFood(){
  var K = PLAN ? PLAN.kcal : CALC.calories(assessInput(), {});
  var T = F.totals || {}, S = F.supps || [];
  var html = '<div class="card"><h2>Daily totals</h2>'+
    '<div class="kcal3"><div><b>'+K.training+'</b><span>training day</span></div>'+
    '<div><b>'+K.rest+'</b><span>rest day</span></div><div><b>'+K.protein+' g</b><span>protein</span></div></div>'+
    '<p class="muted">Built from your weight, height, age and training days. Goal: '+esc(goalName(K.goal))+'. Carbs '+K.carbs+' g · fat '+K.fat+' g.</p>'+
    (F.cooking? '<div class="cookrow"><span dir="rtl">'+esc(F.cooking.label)+'</span><b class="ltr">'+F.cooking.kcal+'</b></div><p class="muted" style="margin-top:2px">Already counted <b>inside</b> the daily total above.</p>':'')+
    '</div>';
  html += '<div class="card"><h2>The food plan</h2><p class="muted" dir="rtl">'+esc(F.intro)+'</p>'+
    '<table class="tbl" dir="rtl">'+F.facts.map(function(f){return '<tr><th>'+esc(f[0])+'</th><td>'+esc(f[1])+'</td></tr>';}).join('')+'</table></div>';
  if(S.length){
    html += '<div class="card"><h2>Supplements</h2><div class="supps">'+S.map(function(x){
      return '<div class="supp"><div class="sup-nm"><bdi>'+esc(x.name)+'</bdi></div><div class="sup-dose" dir="rtl">'+esc(x.dose)+'</div><div class="sup-when" dir="rtl">'+esc(x.when)+'</div></div>';
    }).join('')+'</div>'+(F.suppTotal? '<div class="note" dir="rtl">'+esc(F.suppTotal)+'</div>':'')+
    '<p class="muted">Supplements top up the food, they do not replace it.</p></div>';
  }
  F.days.forEach(function(d){
    var k=0,p=0;
    d.meals.forEach(function(m){ m[1].forEach(function(it){ k+=it[2]; p+=it[3]; }); });
    html += '<details class="acc"><summary><span dir="rtl">'+esc(d.name)+'</span><span class="chip">'+k+' kcal · '+p+' g</span></summary><div class="body" dir="rtl">';
    d.meals.forEach(function(m){
      var mk=0,mp=0; m[1].forEach(function(it){ mk+=it[2]; mp+=it[3]; });
      html += '<div class="meal"><h4>'+esc(m[0])+' — '+mk+' سعرة · '+mp+' جم بروتين</h4><table class="tbl">'+
        m[1].map(function(it){return '<tr><td>'+esc(it[0])+'<br><small>'+esc(it[1])+'</small></td><td class="num">'+it[2]+' سعرة<br>'+it[3]+' جم</td></tr>';}).join('')+'</table></div>';
    });
    html += '</div></details>';
  });
  html += '<details class="acc"><summary><span>Portion values</span><span class="chip">'+F.foods.length+' items</span></summary><div class="body" dir="rtl"><table class="tbl"><tr><th>الأكل</th><th>الحصة</th><th>سعرة</th><th>بروتين</th></tr>'+
    F.foods.map(function(f){return '<tr><td>'+esc(f[0])+'</td><td><small>'+esc(f[1])+'</small></td><td class="num">'+f[2]+'</td><td class="num">'+f[3]+' جم</td></tr>';}).join('')+
    '</table><p class="muted">القيم تقديرية لكل حصة.</p></div></details>';
  var doneN = Object.keys(state.shop).filter(function(k){return state.shop[k];}).length;
  html += '<div class="card"><div class="hd"><h2>Shopping list</h2><span class="chip">'+doneN+' of '+F.shopping.length+'</span></div><p class="muted" dir="rtl">'+esc(F.shoppingTotal)+'</p>'+
    '<table class="tbl" dir="rtl">'+F.shopping.map(function(it,i){
      var on = state.shop[i];
      return '<tr><td style="width:44px"><button type="button" class="set'+(on?' done':'')+'" style="min-width:38px;height:38px" data-shop="'+i+'" aria-label="'+esc(it[0])+'">'+(on?'✓':'')+'</button></td><td'+(on?' style="opacity:.45;text-decoration:line-through"':'')+'>'+esc(it[0])+'<br><small>'+esc(it[1])+'</small></td><td class="num">'+esc(it[2])+'</td></tr>';
    }).join('')+'</table>'+
    '<p class="muted" dir="rtl">'+esc(F.shoppingNote)+'</p><div class="note" dir="rtl">'+esc(F.cheap)+'</div>'+
    '<button type="button" class="btn ghost" data-shopreset="1">Clear the list (new week)</button></div>';
  html += '<div class="card"><h3>3 numbers to watch</h3><ul class="clean" dir="rtl">'+F.tips.map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul></div>';
  return html;
}

/* ---------- progress ---------- */
function deltaTxt(cur, prev, unit, goodUp){
  if(prev===null||prev===undefined||isNaN(prev)) return '';
  var d = Math.round((cur-prev)*10)/10;
  if(d===0) return '<span class="delta flat">0</span>';
  var up = d>0, cls = (goodUp? up : !up) ? 'up' : 'down';
  return '<span class="delta '+cls+'">'+(up?'+':'')+d+' '+(unit||'')+'</span>';
}
function viewLog(){
  var es = state.entries.slice().sort(function(a,b){ return a.d<b.d?1:-1; });
  var html = '<div class="card"><h2>Progress</h2><p class="muted">Log once a week: weight, max bodyweight pull-ups, max push-ups. The average matters more than one number.</p>';
  if(es.length){
    var last = es[0], first = es[es.length-1];
    html += '<div class="kcal">'+
      '<div><b>'+(last.w||'—')+'</b><span>kg now</span>'+(es[1]? '<div class="dl">'+deltaTxt(last.w, es[1].w,'kg',true)+'</div>':'')+'</div>'+
      '<div><b>'+(last.pu||'—')+'</b><span>pull-ups</span>'+(es[1]? '<div class="dl">'+deltaTxt(last.pu, es[1].pu,'',true)+'</div>':'')+'</div></div>';
    if(es.length>1){
      var dw=Math.round((last.w-first.w)*10)/10, dpu=last.pu-first.pu, dps=last.ps-first.ps;
      html += '<p class="muted">From '+fmtD(first.d)+' to '+fmtD(last.d)+': weight <bdi>'+(dw>=0?'+':'')+dw+'</bdi> kg, pull-ups <bdi>'+(dpu>=0?'+':'')+dpu+'</bdi>, push-ups <bdi>'+(dps>=0?'+':'')+dps+'</bdi>.</p>';
      var ws = es.slice(0,8).reverse(), mx = Math.max.apply(null, ws.map(function(x){return x.w||0;})), mn = Math.min.apply(null, ws.map(function(x){return x.w||999;}));
      var span = Math.max(1, mx-mn);
      html += '<div class="bars">'+ws.map(function(x){ var h = 20+((x.w-mn)/span)*80; return '<div class="b" style="height:'+h+'%"><span>'+x.w+'</span></div>'; }).join('')+'</div><p class="muted">Last '+ws.length+' weight entries</p>';
    }
  }
  html += '</div>';
  html += '<div class="card"><h3>New entry</h3><form class="log" id="logForm">'+
    '<div><label class="f" for="lgD">Date</label><input type="date" id="lgD" value="'+todayKey()+'" required></div>'+
    '<div class="row"><div><label class="f" for="lgW">Weight (kg)</label><input type="number" id="lgW" step="0.1" min="30" max="200" inputmode="decimal" required></div>'+
    '<div><label class="f" for="lgPU">Pull-ups</label><input type="number" id="lgPU" step="1" min="0" max="100" inputmode="numeric" required></div></div>'+
    '<div><label class="f" for="lgPS">Push-ups</label><input type="number" id="lgPS" step="1" min="0" max="300" inputmode="numeric" required></div>'+
    '<button class="btn primary" type="submit">Save entry</button></form></div>';
  html += '<div class="card"><div class="hd"><h2>All entries</h2><span class="chip">'+es.length+'</span></div><div class="entries">';
  if(!es.length) html += '<p class="muted">No entries yet. Take one measurement today.</p>';
  es.forEach(function(e,i){
    var prev = es[i+1];
    html += '<div class="entry"><div class="d">'+fmtD(e.d)+'</div><div class="v">'+e.w+' kg '+deltaTxt(e.w, prev&&prev.w,'kg',true)+'</div>'+
      '<div class="v">'+e.pu+' pu '+deltaTxt(e.pu, prev&&prev.pu,'',true)+'</div>'+
      '<div class="v">'+e.ps+' push '+deltaTxt(e.ps, prev&&prev.ps,'',true)+'</div>'+
      '<button type="button" class="iconbtn" style="width:38px;height:38px;font-size:16px" data-del="'+e.d+'" aria-label="Delete">🗑</button></div>';
  });
  html += '</div></div>';
  html += '<div class="card"><h3>About and privacy</h3>'+
    '<p class="muted">All your data — assessment, plan, numbers, workout and food history — is stored only on this phone. No account, no server, no analytics, and nothing is shared between devices.</p>'+
    '<p class="muted">Videos: short silent clips are built into the app and work offline. For a move with no built-in clip, the button says “Watch more on YouTube (online)” and only then does a YouTube player load from Google.</p>'+
    '<p class="muted">AB Thenics · v1.0 · offline-first</p></div>';
  html += '<div class="card tight"><div class="verline"><span>App version: <b class="ltr">'+APP_VER+'</b></span></div></div>';
  return html;
}

/* ---------- guided session ---------- */
function fmtSec(t){ t=Math.max(0,Math.round(t)); var h=Math.floor(t/3600), m=Math.floor((t%3600)/60), sec=t%60;
  return (h? h+':'+String(m).padStart(2,'0') : String(m))+':'+String(sec).padStart(2,'0'); }
function sessDay(key){ return D.filter(function(x){ return x.key===key; })[0]; }
function sessTotal(day){ var t=0; day.ex.forEach(function(ex){ t+=ex[2]; }); return t; }
function sessDone(dk, day){
  var n=0;
  day.ex.forEach(function(ex,i){ var r=logsOf(dk, day.key, i); for(var j=0;j<ex[2];j++){ if(r.d[j]) n++; } });
  return n;
}
function sessNext(day, ei, si){
  if(si+1 < day.ex[ei][2]) return { ei:ei, si:si+1 };
  if(ei+1 < day.ex.length) return { ei:ei+1, si:0 };
  return null;
}
function sessFirstOpen(dk, day){
  for(var i=0;i<day.ex.length;i++){ var r=logsOf(dk, day.key, i);
    for(var j=0;j<day.ex[i][2];j++){ if(!r.d[j]) return { ei:i, si:j }; } }
  return null;
}
function sessWord(m){ return (m && m.u==='skill') ? 'Attempt' : 'Set'; }
function sessTarget(m, s){
  if(!m) return '';
  if(m.u==='skill') return 'Attempt';
  if(m.u==='sec') return s.v+' <small>sec</small>';
  return s.w ? (s.v+' <small>reps · '+s.w+' kg</small>') : (s.v+' <small>reps</small>');
}
function startSession(){
  var dk = todayKey(), day = dayFor(dk);
  if(!day || day.rest){ toast('Rest day — pick a training day first'); return; }
  var pos = sessFirstOpen(dk, day) || { ei:0, si:0 };
  state.timer = null;
  state.sess = { dk:dk, day:day.key, start:Date.now(), ei:pos.ei, si:pos.si, restEnd:0, restTotal:0, end:0 };
  save(); render();
}
function sessMark(){
  var S = state.sess; if(!S || S.end) return;
  var day = sessDay(S.day), ex = day.ex[S.ei]; if(!ex) return;
  var rec = logsOf(S.dk, day.key, S.ei), s = presFor(S.dk, day.key, ex);
  rec.d[S.si] = true;
  if(rec.v[S.si]===undefined) rec.v[S.si] = s.v;
  saveLogs(S.dk, day.key, S.ei, rec);
  var all = true; for(var j=0;j<ex[2];j++){ if(!rec.d[j]) all = false; }
  if(all) advance(S.dk, day.key, ex, S.ei, rec);
  var nx = sessNext(day, S.ei, S.si);
  if(!nx){ endSession(); return; }
  var rest = restFor(day.key, ex);
  S.ei = nx.ei; S.si = nx.si;
  S.restEnd = Date.now() + rest*1000; S.restTotal = rest*1000;
  save(); render();
}
function endSession(){
  var S = state.sess; if(!S) return;
  var day = sessDay(S.day);
  S.end = Date.now(); S.restEnd = 0; S.restTotal = 0;
  state.sessions = state.sessions || [];
  state.sessions.push({ dk:S.dk, day:S.day, start:S.start, end:S.end, sets: day? sessDone(S.dk, day) : 0 });
  if(state.sessions.length>60) state.sessions = state.sessions.slice(-60);
  if(navigator.vibrate) navigator.vibrate([160,80,160,80,240]);
  save(); render();
}
function closeSession(){ state.sess = null; save(); render(); }
function paintSessRest(){
  var S = state.sess; if(!S || !S.restEnd) return;
  var left = Math.max(0, S.restEnd - Date.now());
  var num = $('sNum'), bar = $('sBar');
  if(num) num.textContent = fmtSec(left/1000);
  if(bar) bar.style.width = (S.restTotal? Math.max(0, Math.min(100, left/S.restTotal*100)) : 0)+'%';
  if(left<=0){
    S.restEnd = 0; S.restTotal = 0; save();
    if(navigator.vibrate) navigator.vibrate([200,90,200]);
    render();
  }
}
function nextTrainingInfo(dk){
  for(var i=1;i<=8;i++){
    var dd = new Date(dk+'T12:00:00'); dd.setDate(dd.getDate()+i);
    var dy = dayFor(todayKey(dd));
    if(dy && !dy.rest) return { title:'Next: '+enDate(dd)+' — '+dy.title, detail: dy.ex.length+' exercises · '+sessTotal(dy)+' sets' };
  }
  return { title:'No training day soon', detail:'Check your weekly split in the plan tab.' };
}
function viewSession(){
  var S = state.sess, day = sessDay(S.day);
  if(!day){ closeSession(); return ''; }
  var total = sessTotal(day), done = sessDone(S.dk, day);
  var pct = total? Math.round(done/total*100) : 0;
  var head = '<div class="card sess"><div class="hd"><div><h2>Workout</h2><div class="sub">'+esc(day.tag)+' · '+esc(day.title)+'</div></div>'+
    '<button type="button" class="iconbtn" data-s-close="1" aria-label="Close workout">✕</button></div>'+
    '<div class="progress"><i style="width:'+pct+'%"></i></div>'+
    '<div class="sessmeta"><span>Done <b>'+done+'</b> of '+total+' sets</span><span>Time <b id="sElapsed">'+fmtSec((Date.now()-S.start)/1000)+'</b></span></div>';
  if(S.end){
    var secs = Math.max(0, Math.round((S.end - S.start)/1000)), t = nextTrainingInfo(S.dk);
    return head + '<div class="sum"><div class="big">💪</div><h3>Workout done</h3>'+
      '<div class="sumgrid"><div><b>'+done+'</b><span>sets completed</span></div><div><b>'+fmtSec(secs)+'</b><span>time</span></div></div>'+
      '<p class="muted">'+esc(day.tag)+' · '+esc(day.title)+' — '+done+' of '+total+' sets.</p>'+
      '<div class="note"><b>'+esc(t.title)+'</b><br>'+esc(t.detail)+'</div>'+
      '<button type="button" class="btn primary" data-s-finish="1">Close workout</button></div></div>';
  }
  var ex = day.ex[S.ei], m = meta(day.key, ex), s = presFor(S.dk, day.key, ex);
  var nx = sessNext(day, S.ei, S.si), nextTxt = '';
  if(nx){ var nex = day.ex[nx.ei];
    nextTxt = '<bdi>'+esc(nex[0])+'</bdi> — '+sessWord(meta(day.key, nex))+' '+(nx.si+1)+' of '+nex[2]; }
  var curTxt = '<bdi>'+esc(ex[0])+'</bdi> — '+sessWord(m)+' '+(S.si+1)+' of '+ex[2];
  if(S.restEnd && S.restEnd > Date.now()){
    return head + '<div class="sessrest"><p class="rlbl">REST</p>'+
      '<div class="rnum" id="sNum">'+fmtSec((S.restEnd-Date.now())/1000)+'</div>'+
      '<div class="rbar"><i id="sBar" style="width:'+(S.restTotal? (S.restEnd-Date.now())/S.restTotal*100 : 0)+'%"></i></div>'+
      '<div class="srow"><button type="button" data-s-plus="1">+30 sec</button><button type="button" class="pri" data-s-skip="1">Skip rest</button></div>'+
      '<p class="muted" style="margin-top:14px">Next: '+curTxt+'</p></div></div>';
  }
  return head + '<div class="sessnow">'+
    (ex[3]? '<img class="sthumb" src="'+ex[3]+'" alt="'+esc(ex[0])+'">':'')+
    '<p class="sex"><bdi>'+esc(ex[0])+'</bdi></p>'+
    '<p class="sset">'+sessWord(m)+' '+(S.si+1)+' of '+ex[2]+'</p>'+
    '<div class="starget">'+sessTarget(m, s)+'</div>'+
    (m && m.u==='skill'? '<p class="muted">One full attempt — stop short of failure.</p>':'')+
    '<button type="button" class="btn primary big" data-s-done="1">Done — '+(m && m.u==='skill'?'attempt':'set')+' ✓</button>'+
    (nx? '<p class="muted" style="margin-top:12px">Then: '+nextTxt+'</p>' : '<p class="muted" style="margin-top:12px">Last set of the workout.</p>')+
    '</div></div>';
}

/* ---------- welcome ---------- */
function viewWelcome(){
  return '<div class="card"><h2>AB Thenics</h2><p class="muted">A short assessment builds your plan: level, goal, weekly split, sets and reps, and calories. Everything stays on the phone.</p>'+
    '<button type="button" class="btn primary big" data-aw-start="1">Start assessment</button>'+
    '<button type="button" class="btn ghost" data-aw-skip="1" style="margin-top:8px">Skip — start with a general beginner plan</button></div>';
}

/* ---------- render ---------- */
function render(){
  var html;
  if(state.aw) html = awView();
  else if(state.sess) html = viewSession();
  else if(!state.assess) html = viewWelcome();
  else html = state.tab==='today'? viewToday() : state.tab==='plan'? (state.goalPick? viewGoalPick() : viewPlan())
            : state.tab==='ladders'? viewLadders() : state.tab==='food'? viewFood() : viewLog();
  app.innerHTML = html;
  var tb = $('tabbar'); if(tb) tb.hidden = !!state.sess || !!state.aw;
  document.body.classList.toggle('insession', !!state.sess);
  document.querySelectorAll('#tabbar button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-tab')===state.tab); });
  window.scrollTo(0,0);
}
function setTab(t){ state.tab=t; state.goalPick=false; if(location.hash!=='#'+t) history.replaceState(null,'','#'+t); render(); }

/* ---------- events ---------- */
app.addEventListener('click', function(ev){
  var t = ev.target.closest('button, img');
  if(!t) return;
  if(t.hasAttribute('data-aw-start')){ awStart(true); }
  else if(t.hasAttribute('data-aw-skip')){
    state.aw = { step:AW_STEPS-1, ans:{ weight:70, height:170, age:30, pullups:0, pushups:0, dips:0,
      handstand:'no', frontlever:'no', hang:'0', days:3, goal:'fitness', equip:['nothing'] } };
    awFinish();
  }
  else if(t.hasAttribute('data-aw-next')){
    if(state.aw.step >= AW_STEPS-1) awFinish(); else awNext();
  }
  else if(t.hasAttribute('data-aw-back')){ awBack(); }
  else if(t.hasAttribute('data-aw-cancel')){ state.aw=null; save(); render(); }
  else if(t.hasAttribute('data-awpick')){
    var pk = t.getAttribute('data-awpick').split(':'); awSet(pk[0], pk[1]); render();
  }
  else if(t.hasAttribute('data-awequip')){
    var v = t.getAttribute('data-awequip'), cur = state.aw.ans.equip || ['nothing'];
    if (v==='nothing'){ cur = ['nothing']; }
    else {
      cur = cur.filter(function(x){ return x!=='nothing'; });
      if (cur.indexOf(v) >= 0) cur = cur.filter(function(x){ return x!==v; }); else cur.push(v);
      if (!cur.length) cur = ['nothing'];
    }
    state.aw.ans.equip = cur; save(); render();
  }
  else if(t.hasAttribute('data-awdays')){ awSet('days', +t.getAttribute('data-awdays')); render(); }
  else if(t.hasAttribute('data-awgoal')){ awSet('goal', t.getAttribute('data-awgoal')); render(); }
  else if(t.hasAttribute('data-goal')){ state.goalPick = !state.goalPick; render(); }
  else if(t.hasAttribute('data-goalpick')){
    var g = t.getAttribute('data-goalpick');
    var A = state.assess; A.ans.goal = g;
    var rec = CALC.recommendGoal(A.ans, CALC.levelsFrom(A.ans));
    A.chosen = g; A.suggested = rec.goal; A.why = rec.why;
    A.goal = g==='suggest' ? rec.goal : g;
    state.levels = {}; state.ups = {};
    state.goalPick = false; rebuildPlan(); save();
    toast('Plan rebuilt for '+goalName(A.goal)); render();
  }
  else if(t.hasAttribute('data-lvl')){
    var lp = t.getAttribute('data-lvl').split(',');
    state.levels[lp[0]] = +lp[1]; state.ups = {}; rebuildPlan(); save();
    toast(MOVES[lp[0]].label+' → '+LVL[+lp[1]]); render();
  }
  else if(t.hasAttribute('data-set')){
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
    var unit = mm.u==='sec' ? 'seconds' : 'reps';
    var ans = prompt('Target for this session ('+unit+'):', String(ss.v));
    if(ans!==null && ans.trim()!=='' && !isNaN(+ans)) setManual(dk3, day3.key, ex3, Math.round(+ans));
  } else if(t.hasAttribute('data-form')){
    openForm(t.getAttribute('data-form'));
  } else if(t.hasAttribute('data-video')){
    openVideo(t.getAttribute('data-video'), t.getAttribute('data-target'));
  } else if(t.hasAttribute('data-rest')){
    state.restDef = +t.getAttribute('data-rest'); save(); render();
  } else if(t.hasAttribute('data-pick')){
    var v = t.getAttribute('data-pick'), dk4 = todayKey();
    if(v) state.pick[dk4]=v; else delete state.pick[dk4];
    save(); render();
  } else if(t.hasAttribute('data-shop')){
    var si = t.getAttribute('data-shop'); state.shop[si] = !state.shop[si]; save(); render();
  } else if(t.hasAttribute('data-shopreset')){
    state.shop = {}; save(); render();
  } else if(t.hasAttribute('data-del')){
    var dkd = t.getAttribute('data-del');
    if(confirm('Delete the entry for '+dkd+'?')){ state.entries = state.entries.filter(function(e){return e.d!==dkd;}); save(); render(); }
  } else if(t.hasAttribute('data-s-start')){ startSession();
  } else if(t.hasAttribute('data-s-done')){ sessMark();
  } else if(t.hasAttribute('data-s-plus')){
    if(state.sess && state.sess.restEnd){ state.sess.restEnd += 30000; state.sess.restTotal += 30000; save(); render(); }
  } else if(t.hasAttribute('data-s-skip')){
    if(state.sess){ state.sess.restEnd = 0; state.sess.restTotal = 0; save(); render(); }
  } else if(t.hasAttribute('data-s-close')){
    if(confirm('Leave the workout? Everything you ticked is saved.')) closeSession();
  } else if(t.hasAttribute('data-s-finish')){ closeSession();
  } else if(t.hasAttribute('data-img')){
    var lb = document.createElement('div'); lb.className='lightbox';
    lb.innerHTML = '<img src="'+t.getAttribute('data-img')+'" alt="">';
    lb.addEventListener('click', function(){ lb.remove(); });
    document.body.appendChild(lb);
  }
});
document.addEventListener('input', function(ev){
  var el = ev.target;
  if(el && el.hasAttribute && el.hasAttribute('data-awk')){
    var v = el.value===''? '' : +el.value;
    state.aw.ans[el.getAttribute('data-awk')] = v;
    save();
    var nb = document.querySelector('[data-aw-next]');
    if(nb) nb.disabled = !awCanNext();
  }
});
document.addEventListener('submit', function(ev){
  if(ev.target.id!=='logForm') return;
  ev.preventDefault();
  var d=$('lgD').value, w=parseFloat($('lgW').value), pu=parseInt($('lgPU').value,10), ps=parseInt($('lgPS').value,10);
  if(!d||isNaN(w)||isNaN(pu)||isNaN(ps)){ toast('Fill in all the numbers'); return; }
  state.entries = state.entries.filter(function(e){return e.d!==d;});
  state.entries.push({d:d,w:w,pu:pu,ps:ps});
  save(); toast('Saved ✓'); render();
});
document.querySelectorAll('#tabbar button').forEach(function(b){ b.addEventListener('click', function(){ setTab(b.getAttribute('data-tab')); }); });
$('themeBtn').addEventListener('click', function(){
  state.theme = state.theme==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  this.textContent = state.theme==='dark'?'🌙':'☀️';
  var mt = document.querySelector('meta[name="theme-color"]'); if(mt) mt.setAttribute('content', state.theme==='dark'?'#0e1116':'#f4f6f9');
  save();
});

/* ---------- init ---------- */
(function timerInit(){ if(state.timer && state.timer.end && state.timer.end > Date.now()) paintTimer(); else if(state.timer){ state.timer=null; save(); } })();
(function sessInit(){ if(state.sess && state.sess.dk !== todayKey()){ state.sess = null; save(); } if(!state.sessions) state.sessions = []; })();
(function migrate(){ var ch=false; for(var d in state.log){ for(var k in state.log[d]){ if(Array.isArray(state.log[d][k])){ state.log[d][k] = {v:[], d: state.log[d][k].map(Boolean)}; ch=true; } } } if(ch) save(); })();
document.documentElement.setAttribute('data-theme', state.theme||'dark');
$('themeBtn').textContent = (state.theme||'dark')==='dark'?'🌙':'☀️';
var h = (location.hash||'').replace('#','');
if(['today','plan','ladders','food','log'].indexOf(h)>=0) state.tab=h;
render();
})();
