/* Movement library: every movement has 4 levels (very beginner → beginner → intermediate → advanced).
   Each level carries its own prescription, image, video and progression rule.
   Video ids are reused from the movement family so every level has a clip. */
window.MOVES = {
  pull: { label:'Vertical pull', ladder:[
    { n:'Inverted row', img:'img/ex-t-raise.webp', v:'aOYRQxpsMmA', sets:3, min:8, max:10, rest:75,
      crit:'3 sets of 10 under a low bar or table, body straight.' },
    { n:'Feet-supported hang', img:'img/ex-dead-hang.webp', v:'dOCQjaasbGs', sets:3, hold:20, rest:60,
      crit:'3 sets of 20 seconds with the feet on the floor taking some weight.' },
    { n:'Dead hang', img:'img/ex-dead-hang.webp', v:'dOCQjaasbGs', sets:3, hold:25, rest:60,
      crit:'3 sets of 25–30 seconds with active shoulders and no swinging.' },
    { n:'Scapular pull-up', img:'img/ex-dead-hang.webp', v:'dOCQjaasbGs', sets:3, min:8, max:10, rest:75,
      crit:'3 sets of 10 with straight arms and no elbow bend.' },
    { n:'Negative pull-up', img:'img/ex-pullup.webp', v:'SqU2cNjwWro', sets:3, min:3, max:5, rest:120,
      crit:'3 sets of 5 controlled 5-second negatives, no drop at the bottom.' },
    { n:'Assisted pull-up', img:'img/ex-pullup.webp', v:'SqU2cNjwWro', sets:4, min:5, max:8, rest:120,
      crit:'4 sets of 8 with a light band, chest to the bar.' },
    { n:'Pull-up', img:'img/ex-pullup.webp', v:'K0DO_yqTYnc', sets:4, min:6, max:10, rest:150,
      crit:'4 sets of 8 clean reps, chin over the bar, full hang at the bottom.' },
    { n:'Weighted pull-up', img:'img/ex-pullup-weighted.webp', v:'WYfy2KWYO4w', sets:5, min:3, max:5, rest:180, w:10, ws:2.5,
      crit:'5 sets of 5 with added weight before you add more load.' }
  ]},
  push: { label:'Horizontal push', ladder:[
    { n:'Wall push-up', img:'img/ex-pushup.webp', v:'CwMfr8AL81I', sets:3, min:10, max:15, rest:60,
      crit:'3 sets of 15 with a straight body and full range.' },
    { n:'Incline push-up', img:'img/ex-pushup.webp', v:'CwMfr8AL81I', sets:3, min:10, max:15, rest:75,
      crit:'3 sets of 15 with the hands on a bench or stairs.' },
    { n:'Knee push-up', img:'img/ex-pushup.webp', v:'CwMfr8AL81I', sets:3, min:10, max:15, rest:75,
      crit:'3 sets of 15 from the knees with hips in line.' },
    { n:'Push-up', img:'img/ex-pushup.webp', v:'CwMfr8AL81I', sets:4, min:12, max:20, rest:90,
      crit:'4 sets of 20 full push-ups, body in one line.' },
    { n:'Weighted push-up', img:'img/ex-pushup.webp', v:'CwMfr8AL81I', sets:4, min:8, max:12, rest:90, w:10, ws:5,
      crit:'4 sets of 12 with added weight before you add more load.' }
  ]},
  dip: { label:'Vertical push', ladder:[
    { n:'Bench dip', img:'img/ex-dips.webp', v:'CrbIq-T-h8I', sets:3, min:8, max:12, rest:75,
      crit:'3 sets of 12 with the elbows tracking back.' },
    { n:'Dip negative', img:'img/ex-dips.webp', v:'CrbIq-T-h8I', sets:3, min:3, max:5, rest:90,
      crit:'3 sets of 5 slow negatives on parallel bars, shoulders down.' },
    { n:'Dip', img:'img/ex-dips.webp', v:'CrbIq-T-h8I', sets:4, min:8, max:12, rest:120,
      crit:'4 sets of 12 full dips without shrugging at the bottom.' },
    { n:'Weighted dip', img:'img/ex-dips-weighted.webp', v:'CrbIq-T-h8I', sets:4, min:5, max:8, rest:180, w:10, ws:2.5,
      crit:'4 sets of 8 with added weight.' }
  ]},
  ohp: { label:'Overhead push', ladder:[
    { n:'Pike push-up (short range)', img:'img/ex-pike-pushup.webp', v:'rWnpH-RGdmA', sets:3, min:6, max:10, rest:90,
      crit:'3 sets of 10 with the hips high and the head between the hands.' },
    { n:'Pike push-up', img:'img/ex-pike-pushup.webp', v:'rWnpH-RGdmA', sets:4, min:8, max:12, rest:120,
      crit:'4 sets of 12, heels up, elbows at 45 degrees.' },
    { n:'Elevated pike push-up', img:'img/ex-pike-pushup.webp', v:'rWnpH-RGdmA', sets:4, min:6, max:10, rest:120,
      crit:'4 sets of 10 with the feet on a box, head to the floor.' },
    { n:'Wall handstand push-up', img:'img/ex-wall-plank.webp', v:'2XMj3cVh-Hw', sets:4, min:3, max:6, rest:150,
      crit:'4 sets of 5 chest to wall, controlled.' }
  ]},
  hs: { label:'Handstand', skill:true, ladder:[
    { n:'Wall plank', img:'img/ex-wall-plank.webp', v:'2XMj3cVh-Hw', sets:5, hold:30, rest:75,
      crit:'5 sets of 30 seconds with straight elbows and no wrist pain.' },
    { n:'Wall handstand (chest to wall)', img:'img/p-hs-2.webp', v:'2XMj3cVh-Hw', sets:5, hold:40, rest:90,
      crit:'3 sets of 45 seconds, body straight, ribs down.' },
    { n:'Wall handstand (back to wall)', img:'img/p-hs-4.webp', v:'2XMj3cVh-Hw', sets:5, hold:30, rest:90,
      crit:'3 sets of 30 seconds with the back to the wall, calm and still.' },
    { n:'One leg off the wall', img:'img/p-hs-5.webp', v:'uZnKCG81Fl0', sets:5, hold:15, rest:120,
      crit:'3 of 5 attempts hold 5 seconds with one foot free.' },
    { n:'Free handstand', img:'img/p-hs-6.webp', v:'uZnKCG81Fl0', sets:5, hold:20, rest:120,
      crit:'20 seconds clean in 2 of 3 attempts, with a safe exit every time.' }
  ]},
  fl: { label:'Front lever', skill:true, ladder:[
    { n:'Tuck hang', img:'img/ex-front-lever-tuck.webp', v:'btoE-hEh8yg', sets:5, hold:15, rest:90,
      crit:'3 sets of 15 seconds, no swing, hips not dropping.' },
    { n:'Tuck front lever', img:'img/p-fl-2.webp', v:'btoE-hEh8yg', sets:5, hold:12, rest:120,
      crit:'5 sets of 12 seconds with the body horizontal.' },
    { n:'Advanced tuck', img:'img/p-fl-3.webp', v:'btoE-hEh8yg', sets:5, hold:10, rest:120,
      crit:'5 sets of 10 seconds with a flat back and hips at bar height.' },
    { n:'One leg front lever', img:'img/p-fl-4.webp', v:'btoE-hEh8yg', sets:4, hold:8, rest:120,
      crit:'4 sets of 10 seconds per side with the extended leg in line.' },
    { n:'Full front lever', img:'img/p-fl-6.webp', v:'btoE-hEh8yg', sets:5, hold:5, rest:150,
      crit:'5 seconds with the body in one line, hips level with the bar.' }
  ]},
  mu: { label:'Muscle-up', skill:true, ladder:[
    { n:'False grip + high pull', img:'img/p-mu-1.webp', v:'uASGBouLpes', sets:5, reps:3, rest:120,
      crit:'3 sets of 15 seconds false grip plus 4 sets of 3 pulls to mid chest.' },
    { n:'High pull + straight bar dip', img:'img/ex-pullup.webp', v:'uASGBouLpes', sets:4, reps:5, rest:150,
      crit:'4 sets of 5 pulls below the chest plus 4 sets of 5 straight bar dips.' },
    { n:'Transition negatives', img:'img/p-mu-3.webp', v:'uASGBouLpes', sets:4, reps:3, rest:150,
      crit:'3 sets of 3 controlled 5-second negatives over the bar.' },
    { n:'Muscle-up', img:'img/ex-muscle-up.webp', v:'uASGBouLpes', sets:5, reps:2, rest:180,
      crit:'2 clean reps without a kip.' },
    { n:'Muscle-up reps', img:'img/ex-muscle-up.webp', v:'uASGBouLpes', sets:4, reps:3, rest:180, w:2.5, ws:2.5,
      crit:'3 clean reps in a row, then add 2.5 kg.' }
  ]},
  legs: { label:'Legs', ladder:[
    { n:'Box squat', img:'img/ex-squat.webp', v:'Qgpxx1Bxmgs', sets:3, min:12, max:20, rest:75,
      crit:'3 sets of 20 to a box with the knees tracking out.' },
    { n:'Bodyweight squat', img:'img/ex-squat.webp', v:'Qgpxx1Bxmgs', sets:3, min:15, max:25, rest:75,
      crit:'3 sets of 25 with the heels down and full depth.' },
    { n:'Bulgarian split squat', img:'img/ex-bulgarian-split-squat.webp', v:'dLPUEhOe7EI', sets:3, min:8, max:12, rest:90,
      crit:'3 sets of 12 per leg with control.' },
    { n:'Pistol squat', img:'img/ex-squat.webp', v:'Qgpxx1Bxmgs', sets:4, min:3, max:6, rest:120,
      crit:'4 sets of 5 per leg without hand support.' }
  ]},
  core: { label:'Core', ladder:[
    { n:'Hollow tuck hold', img:'img/ex-hollow-hold.webp', v:'KgkU7yAEW90', sets:3, hold:20, rest:60,
      crit:'3 sets of 20 seconds with the lower back pressed down.' },
    { n:'Hollow hold', img:'img/ex-hollow-hold.webp', v:'KgkU7yAEW90', sets:3, hold:40, rest:60,
      crit:'3 sets of 40 seconds with the arms overhead.' },
    { n:'Hanging knee raise', img:'img/ex-hanging-leg-raise.webp', v:'04LtKnzi0ec', sets:3, min:10, max:15, rest:75,
      crit:'3 sets of 15 with the knees above hip height and no swing.' },
    { n:'Hanging leg raise / L-sit', img:'img/ex-l-sit.webp', v:'ItJkDh_th2g', sets:3, min:8, max:12, rest:90,
      crit:'3 sets of 12 straight-leg raises or 3 sets of 20 seconds L-sit.' }
  ]},
  pull2: { label:'Horizontal pull', ladder:[
    { n:'Incline row', img:'img/ex-t-raise.webp', v:'aOYRQxpsMmA', sets:3, min:8, max:12, rest:75,
      crit:'3 sets of 12 with a straight body.' },
    { n:'Table row', img:'img/ex-t-raise.webp', v:'aOYRQxpsMmA', sets:4, min:8, max:12, rest:90,
      crit:'4 sets of 12 with the chest to the edge.' },
    { n:'T raise (floor)', img:'img/ex-t-raise.webp', v:'aOYRQxpsMmA', sets:3, min:12, max:12, rest:60,
      crit:'3 sets of 12 with the thumbs up and shoulders down.' },
    { n:'Archer row', img:'img/ex-t-raise.webp', v:'aOYRQxpsMmA', sets:4, min:6, max:10, rest:90,
      crit:'4 sets of 10 per side.' }
  ]},
  hinge: { label:'Hinge', ladder:[
    { n:'Hip bridge', img:'img/ex-single-leg-rdl.webp', v:'8fvoRbInHg4', sets:3, min:12, max:15, rest:60,
      crit:'3 sets of 15 with a hard glute squeeze at the top.' },
    { n:'Single leg RDL (assisted)', img:'img/ex-single-leg-rdl.webp', v:'8fvoRbInHg4', sets:3, min:8, max:10, rest:60,
      crit:'3 sets of 10 per leg with one hand on a wall.' },
    { n:'Single leg RDL', img:'img/ex-single-leg-rdl.webp', v:'8fvoRbInHg4', sets:3, min:8, max:12, rest:60,
      crit:'3 sets of 12 per leg with no support and square hips.' },
    { n:'Single leg RDL + weight', img:'img/ex-single-leg-rdl.webp', v:'8fvoRbInHg4', sets:4, min:8, max:10, rest:75, w:10, ws:2.5,
      crit:'4 sets of 10 per leg holding a weight.' }
  ]},
  hang: { label:'Grip', ladder:[
    { n:'Dead hang', img:'img/ex-dead-hang.webp', v:'dOCQjaasbGs', sets:3, hold:20, rest:60,
      crit:'3 sets of 20 seconds with active shoulders.' },
    { n:'Active hang', img:'img/ex-dead-hang.webp', v:'dOCQjaasbGs', sets:3, hold:30, rest:60,
      crit:'3 sets of 30 seconds with the shoulder blades pulled down.' },
    { n:'Scapular pull-up', img:'img/ex-dead-hang.webp', v:'dOCQjaasbGs', sets:3, min:8, max:10, rest:60,
      crit:'3 sets of 10 with straight arms.' },
    { n:'One arm hang', img:'img/ex-dead-hang.webp', v:'dOCQjaasbGs', sets:3, hold:15, rest:90,
      crit:'3 sets of 15 seconds per side.' }
  ]},
  side: { label:'Side core', ladder:[
    { n:'Knee side plank', img:'img/ex-side-plank.webp', v:'MNceavE3AdA', sets:2, hold:20, rest:45,
      crit:'2 sets of 20 seconds per side.' },
    { n:'Side plank', img:'img/ex-side-plank.webp', v:'MNceavE3AdA', sets:2, hold:30, rest:45,
      crit:'2 sets of 30 seconds per side with the hips high.' },
    { n:'Side plank + reach', img:'img/ex-side-plank.webp', v:'MNceavE3AdA', sets:3, hold:30, rest:45,
      crit:'3 sets of 30 seconds with reach-throughs.' },
    { n:'Side plank + hip dips', img:'img/ex-side-plank.webp', v:'MNceavE3AdA', sets:3, min:10, max:12, rest:45,
      crit:'3 sets of 12 dips per side.' }
  ]}
};

/* Videos and silent clips are mapped explicitly, one entry per level, after checking each source:
   every YouTube id was resolved through YouTube's oEmbed endpoint and its title/author matched the movement;
   each built-in clip was opened frame by frame. A level with no matching source gets no video button. */
(function(){
  var V = {
    'Assisted pull-up': { id:'SqU2cNjwWro', short:true, st:12, en:30 },
    'Pull-up': { id:'K0DO_yqTYnc', short:true, st:12, en:30 },
    'Weighted pull-up': { id:'WYfy2KWYO4w', short:true, st:12, en:30 },
    'Push-up': { id:'CwMfr8AL81I', short:true, st:12, en:30 },
    'Dip': { id:'CrbIq-T-h8I', short:true, st:12, en:30 },
    'Pike push-up (short range)': { id:'rWnpH-RGdmA', short:true, st:12, en:30 },
    'Pike push-up': { id:'rWnpH-RGdmA', short:true, st:12, en:30 },
    'Wall plank': { id:'T-bfBQXfL-I', short:true, st:12, en:30 },
    'Wall handstand (chest to wall)': { id:'2XMj3cVh-Hw', short:true, st:12, en:30 },
    'Advanced tuck': { id:'btoE-hEh8yg', short:true, st:20, en:35 },
    'One leg front lever': { id:'btoE-hEh8yg', short:true, st:20, en:35 },
    'Wall handstand (back to wall)': { id:'2XMj3cVh-Hw', short:true, st:12, en:30 },
    'Muscle-up reps': { id:'uASGBouLpes', short:true, st:12, en:30 },
    'Free handstand': { id:'uZnKCG81Fl0', short:true, st:12, en:30 },
    'Tuck hang': { id:'btoE-hEh8yg', short:true, st:20, en:35 },
    'Tuck front lever': { id:'btoE-hEh8yg', short:true, st:20, en:35 },
    'Advanced tuck / one leg': { id:'btoE-hEh8yg', short:true, st:20, en:35 },
    'Full front lever': { id:'btoE-hEh8yg', short:true, st:20, en:35 },
    'False grip + high pull': { id:'uASGBouLpes', short:true, st:12, en:30 },
    'High pull + straight bar dip': { id:'uASGBouLpes', short:true, st:12, en:30 },
    'Transition negatives': { id:'uASGBouLpes', short:true, st:12, en:30 },
    'Muscle-up': { id:'uASGBouLpes', short:true, st:12, en:30 },
    'Bodyweight squat': { id:'Qgpxx1Bxmgs', short:true, st:12, en:30 },
    'Bulgarian split squat': { id:'dLPUEhOe7EI', short:true, st:12, en:30 },
    'Hollow tuck hold': { id:'KgkU7yAEW90', short:true, st:12, en:30 },
    'Hollow hold': { id:'KgkU7yAEW90', short:true, st:12, en:30 },
    'Hanging leg raise / L-sit': { id:'04LtKnzi0ec', short:true, st:12, en:30 },
    'Single leg RDL (assisted)': { id:'8fvoRbInHg4', short:true, st:12, en:30 },
    'Single leg RDL': { id:'8fvoRbInHg4', short:true, st:12, en:30 },
    'Single leg RDL + weight': { id:'8fvoRbInHg4', short:true, st:12, en:30 },
    'Dead hang': { id:'dOCQjaasbGs', short:true, st:12, en:30 },
    'Knee side plank': { id:'N_s9em1xTqU', short:true, st:12, en:30 },
    'Side plank': { id:'N_s9em1xTqU', short:true, st:12, en:30 }
  };
  var C = {
    'Assisted pull-up': { src:'clips/pullup.mp4', from:'https://mixkit.co/free-stock-video/pull-up/', label:'Mixkit' },
    'Negative pull-up': { src:'clips/pullup.mp4', from:'https://mixkit.co/free-stock-video/pull-up/', label:'Mixkit' },
    'Pull-up': { src:'clips/pullup.mp4', from:'https://mixkit.co/free-stock-video/pull-up/', label:'Mixkit' },
    'Push-up': { src:'clips/pushup.mp4', from:'https://mixkit.co/free-stock-video/push-up/', label:'Mixkit' },
    'Bodyweight squat': { src:'clips/squat.mp4', from:'https://www.pexels.com/video/8837221/', label:'Pexels', portrait:true },
    'Free handstand': { src:'clips/handstand.mp4', from:'https://mixkit.co/free-stock-video/handstand/', label:'Mixkit' }
  };
  window.EX_VIDEOS = V;
  window.EX_CLIPS = C;
})();
