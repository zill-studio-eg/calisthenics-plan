/* Assessment scoring + plan generation. Everything runs offline and is deterministic. */
window.PLAN_CALC = (function(){
  var MV = window.MOVES;

  var GOALS = [
    { k:'handstand', name:'Handstand', icon:'🤸', blurb:'Balance skill. Push strength plus wrist and shoulder work.' },
    { k:'frontlever', name:'Front lever', icon:'🪜', blurb:'Straight-arm pulling skill. Needs back, lats and hollow body.' },
    { k:'muscleup', name:'Muscle-up', icon:'💪', blurb:'Explosive pull into a dip. Needs strong pull plus dip and the transition.' },
    { k:'muscle', name:'Build muscle', icon:'🏋️', blurb:'Add size with volume and a small calorie surplus.' },
    { k:'cut', name:'Lose fat', icon:'🔥', blurb:'Keep strength while dropping fat with circuits and a deficit.' },
    { k:'fitness', name:'General fitness', icon:'🌿', blurb:'Balanced full body training, no skill required.' }
  ];

  function clamp(n,a,b){ return Math.max(a, Math.min(b, n)); }
  function band(v, a, b, c, d){ return v<=a?1 : v<=b?2 : v<=c?3 : v<=(d===undefined?c:d)?4 : 5; }

  function pullFromHang(a){
    var h = a.hang || '0';
    if (h==='0') return 1;        // inverted row
    if (h==='lt5') return 2;      // feet-supported hang
    if (h==='5to15') return 3;    // dead hang
    if (h==='15to30') return 4;   // scapular pull-up
    return 5;                     // negative pull-up
  }
  function pullFromReps(n){
    n = +n || 0;
    if (n <= 0) return 1;
    if (n <= 2) return 5;         // negatives
    if (n <= 5) return 6;         // assisted
    if (n <= 11) return 7;        // pull-up
    return 8;                     // weighted
  }
  function levelsFrom(a){
    var L = {};
    L.pull = Math.max(pullFromHang(a), pullFromReps(a.pullups));
    L.push = band(+a.pushups||0, 5, 10, 20, 34);
    L.dip  = band(+a.dips||0, 2, 5, 10, 15);
    L.hs   = a.handstand==='yes'?5 : a.handstand==='assisted'?3 : 1;
    L.fl   = a.frontlever==='yes'?5 : a.frontlever==='assisted'?3 : 1;
    L.mu   = clamp(Math.min(L.pull-2, L.dip+1), 1, 5);
    L.legs = clamp(Math.round((L.push + L.dip)/2), 1, 4);
    L.core = clamp(Math.round(L.pull/2), 1, 4);
    L.pull2 = clamp(Math.round(L.pull/2)+1, 1, 4); L.hinge = L.legs; L.side = L.core; L.ohp = L.push;
    L.hang = clamp(L.pull-2, 1, 4);
    return L;
  }

  function readiness(L){
    return {
      handstand: (L.hs-1)/3 * 0.85 + (L.push-1)/3 * 0.15,
      frontlever: (L.pull-1)/3 * 0.6 + (L.fl-1)/3 * 0.4,
      muscleup: (L.pull-1)/3 * 0.45 + (L.dip-1)/3 * 0.45 + (L.mu-1)/3 * 0.1
    };
  }

  function bmi(a){ var h=(+a.height||0)/100; return h? (+a.weight)/(h*h) : 0; }

  function recommendGoal(a, L){
    var r = readiness(L), best = 'handstand', score = -1;
    for (var k in r){ if (r[k] > score){ score = r[k]; best = k; } }
    if (score >= 0.5) return { goal:best, why:'You are closest to '+best+' of the three skills, so it is the fastest win.' };
    if (bmi(a) && bmi(a) < 21) return { goal:'muscle', why:'Your BMI is '+bmi(a).toFixed(1)+', so adding muscle is the best base for every skill later.' };
    return { goal:'fitness', why:'No skill is close yet, so balanced full body training builds the base first.' };
  }

  function calories(a, L){
    var w=+a.weight||70, h=+a.height||170, age=+a.age||25, days=+a.days||3;
    var bmr = 10*w + 6.25*h - 5*age + 5;
    var act = days<=3 ? 1.375 : days<=5 ? 1.55 : 1.725;
    var tdee = Math.round(bmr*act);
    var goal = a.goal==='suggest' ? (a.suggested||'fitness') : a.goal;
    var adj = goal==='muscle' ? 350 : goal==='cut' ? -450 : (bmi(a) && bmi(a)<19 ? 200 : 0);
    var kcal = Math.round((tdee+adj)/10)*10;
    var pPerKg = goal==='cut' ? 2.2 : goal==='muscle' ? 2.0 : 1.8;
    var protein = Math.round(w*pPerKg);
    var fat = Math.round(w*0.8);
    var carbs = Math.max(80, Math.round((kcal - protein*4 - fat*9)/4));
    return { bmr:Math.round(bmr), tdee:tdee, kcal:kcal, protein:protein, fat:fat, carbs:carbs,
             training:kcal, rest:Math.round((kcal-200)/10)*10, goal:goal, days:days };
  }

  /* ---- day templates: slots are movement keys, 'skill' marks the skill block ---- */
  var SPLITS = {
    3:[ {t:'Full body A', ic:'🏋️', s:['skill','pull','push','legs','core']},
        {t:'Full body B', ic:'🤸', s:['skill','dip','pull2','legs','side']},
        {t:'Full body C', ic:'🔥', s:['skill','ohp','pull','hinge','core']} ],
    4:[ {t:'Upper push', ic:'🤸', s:['skill','dip','ohp','push','core']},
        {t:'Lower body', ic:'🦵', s:['legs','hinge','side','core']},
        {t:'Upper pull', ic:'💪', s:['skill','pull','pull2','hang','core']},
        {t:'Full body', ic:'🔥', s:['pull','push','legs','core']} ],
    5:[ {t:'Push', ic:'🤸', s:['skill','dip','ohp','push','core']},
        {t:'Pull', ic:'💪', s:['skill','pull','pull2','hang','core']},
        {t:'Legs and core', ic:'🦵', s:['legs','hinge','side','core']},
        {t:'Skills', ic:'🎯', s:['skill','skill2','core','hang']},
        {t:'Full body', ic:'🔥', s:['pull','dip','legs','core']} ],
    6:[ {t:'Push', ic:'🤸', s:['skill','dip','ohp','push','core']},
        {t:'Pull', ic:'💪', s:['skill','pull','pull2','hang','core']},
        {t:'Legs', ic:'🦵', s:['legs','hinge','side','core']},
        {t:'Skills', ic:'🎯', s:['skill','skill2','core']},
        {t:'Full body', ic:'🔥', s:['pull','dip','legs','core']},
        {t:'Conditioning', ic:'⚡', s:['pull','push','legs','core']} ]
  };
  var WEEK = {
    3:['rest1','d1','rest1','d2','rest1','d3','rest1'],
    4:['d1','rest1','d2','rest1','d3','rest1','d4'],
    5:['d1','d2','rest1','d3','d4','d5','rest1'],
    6:['d1','d2','d3','d4','d5','d6','rest1']
  };

  function goalSkill(goal, L){
    if (goal==='handstand') return { a:'hs', b:'fl' };
    if (goal==='frontlever') return { a:'fl', b:'hs' };
    if (goal==='muscleup') return { a:'mu', b:'hs' };
    if (goal==='fitness') return { a:'hs', b:'fl' };
    return null;
  }
  function levelOf(L, key, override){ var mv=MV[key]; var max=mv? mv.ladder.length : 5; return clamp((override && override[key]) || L[key] || 1, 1, max); }

  /* Which library a plan draws from. Without a bar everything comes from the home library. */
  var HOME_MAP = { pull:'hpull', push:'hpush', dip:'hdip', ohp:'hpush', hs:'hskill', fl:'hskill',
                   mu:'hskill', legs:'hlegs', core:'hcore', pull2:'hcore', hinge:'hhinge', hang:'hcore', side:'hcore' };
  function libFor(equip){
    var e = equip || [];
    var hasBar = e.indexOf('bar') >= 0 || e.indexOf('gym') >= 0 || e.indexOf('rings') >= 0;
    return hasBar ? { lib:MV, map:null } : { lib:window.HOME_MOVES, map:HOME_MAP };
  }
  function moveFor(key, L, override, set){
    var lib = set.lib, realKey = set.map ? (set.map[key] || key) : key;
    var mv = lib[realKey]; if (!mv) { mv = MV[key]; realKey = key; }
    if (!mv) return null;
    var want = levelOf(L, key, override);
    var li = clamp(want, 1, mv.ladder.length) - 1;
    var lv = mv.ladder[li] || mv.ladder[0];
    return { key:realKey, lv:lv, li:li, skill:!!mv.skill, label:mv.label };
  }

  function buildPlan(a){
    var L = levelsFrom(a);
    var goal = a.goal==='suggest' ? (a.suggested||recommendGoal(a,L).goal) : a.goal;
    var days = clamp(+a.days||3, 3, 6);
    var ov = a.levels || {};
    var gs = goalSkill(goal, L);
    if (homeOnly && gs && (gs.a==='fl' || gs.a==='mu' || gs.b==='fl')) gs = { a:'hs', b:'hs' };
    var hipert = goal==='muscle', cut = goal==='cut';
    var split = SPLITS[days], out = [], prog = {};
    var set = libFor(a.equip);
    var homeOnly = !!set.map;

    split.forEach(function(tpl, di){
      var dk = 'd'+(di+1), ex = [], used = {};
      tpl.s.forEach(function(slot){
        var key = slot;
        if (slot==='skill'){ if (!gs) key = di%2? 'pull' : 'push'; else key = gs.a; }
        if (slot==='skill2'){ key = gs ? gs.b : 'core'; }
        var m = moveFor(key, L, ov, set); if (!m) return;
        /* two slots can land on the same home ladder; bump to the next level instead of repeating */
        var guard = 0;
        while (used[m.lv.n] && guard < 6){
          var nx = m.li + 1 + guard;
          var lad = (set.lib[m.key] && set.lib[m.key].ladder) || [];
          if (nx >= lad.length){ m = null; break; }
          m = { key:m.key, lv:lad[nx], li:nx, skill:m.skill, label:m.label };
          guard++;
        }
        if (!m) return;
        used[m.lv.n] = true;
        var lv = m.lv, u, min, max, start, sets = lv.sets || 3, rest = lv.rest || 90;
        if (m.skill){ u='skill'; sets = lv.sets || 5; rest = lv.rest || 120; }
        else if (lv.hold){ u='sec'; min = lv.hold; max = lv.hold + (lv.hold>=30?10:5); start = lv.hold; }
        else { u='reps'; min = lv.min; max = lv.max; start = lv.min; }
        if (hipert && u!=='skill'){ sets = Math.min(5, sets+1); rest = Math.max(60, rest-15); }
        if (cut){ rest = Math.min(rest, 60); }
        var detail;
        if (u==='skill') detail = sets+' attempts · hold the level you own · rest '+Math.round(rest/60)+' min';
        else if (u==='sec') detail = sets+' sets × '+start+'–'+max+' sec · rest '+rest+'s';
        else if (lv.w) detail = sets+' sets × '+min+'–'+max+' reps · +'+lv.w+' kg · rest '+Math.round(rest/60)+' min';
        else detail = sets+' sets × '+min+'–'+max+' reps · rest '+rest+'s';
        var name = lv.n;
        ex.push([name, detail, sets, lv.img]);
        var pk = dk+'#'+name;
        var meta = { u:u, rest:rest };
        if (u==='skill'){ meta.moveKey = key; }
        else { meta.min = min; meta.max = max; meta.start = start; if (lv.w){ meta.w = lv.w; meta.ws = lv.ws || 2.5; } }
        meta.mv = key;
        prog[pk] = meta;
      });
      out.push({ key:dk, tag:'Day '+(di+1), title:tpl.t, icon:tpl.ic, ex:ex });
    });

    var map = {};
    var wk = WEEK[days];
    for (var i=0;i<7;i++){ map[i] = wk[i]==='rest1' ? 'rest1' : wk[i]; }
    out.push({ key:'rest1', tag:'Rest', title:'Rest day', icon:'😴', rest:true,
      note:'Full rest. A 20–30 minute walk or light stretching is enough. If you missed a training day, run it today instead.' });

    return { days:out, prog:prog, map:map, levels:L, goal:goal, kcal:calories(a, L),
             home:homeOnly, equip:(a.equip||[]).slice() };
  }

  return { GOALS:GOALS, levelsFrom:levelsFrom, recommendGoal:recommendGoal, buildPlan:buildPlan,
           calories:calories, readiness:readiness, bmi:bmi };
})();
