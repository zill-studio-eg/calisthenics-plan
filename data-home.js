/* Home ("Nothing") library — every pattern covered with no equipment beyond a towel,
   a sturdy table, a chair and a closed door. Each level: prescription + form + warning where it matters. */
window.HOME_MOVES = {
  hpull: { label:'Pulling (home)', needs:'a table or a doorway', ladder:[
    { n:'Incline table row', img:'img/ex-t-raise.webp', sets:3, min:8, max:12, rest:75,
      crit:'3 sets of 12 under a table with a straight body.',
      form:{ setup:'Lie under a sturdy table, grip the edge with both hands, body straight, heels on the floor.',
             drive:'Pull the chest to the table edge, squeezing the shoulder blades, then lower under control.',
             mistakes:['Hips sagging.','Pulling with the neck.','Using a table that shifts — test it first.'],
             warn:'Use a table that cannot tip: push down on it hard before you start. Never use a glass table.' } },
    { n:'Table row', img:'img/ex-t-raise.webp', sets:4, min:8, max:12, rest:90,
      crit:'4 sets of 12 with the chest touching the edge.',
      form:{ setup:'Same position but with the body more horizontal, feet further forward.',
             drive:'Pull the chest to the edge, elbows close to the body, lower slowly.',
             mistakes:['Half reps.','Hips dropping.','Yanking instead of pulling.'],
             warn:'Test the table for wobble every session; stop if it moves.' } },
    { n:'Doorway row', img:'img/ex-t-raise.webp', sets:3, min:8, max:12, rest:90,
      crit:'3 sets of 12 holding the door frame, feet close to the frame.',
      form:{ setup:'Stand in an open doorway, grip both sides of the frame at chest height, feet close to the frame and body leaning back with straight arms.',
             drive:'Pull your chest toward the frame, keeping the body straight, then lean back slowly.',
             mistakes:['Standing too far back so the pull is short.','Bending the hips.','Pulling only with the arms.'],
             warn:'Grip the frame itself, not the door or the handle, and make sure your hands are dry.' } },
    { n:'Single arm doorway row', img:'img/ex-t-raise.webp', sets:3, min:6, max:10, rest:90,
      crit:'3 sets of 10 per arm with the feet closer to the frame.',
      form:{ setup:'Grip one side of the door frame with one hand, feet close, body leaning back.',
             drive:'Pull the chest toward the frame, keeping the shoulders square, lower slowly.',
             mistakes:['Twisting the torso.','Using the legs.','Short range.'],
             warn:'Wrist or shoulder strain: go back to the two-arm version.' } }
  ]},
  hpush: { label:'Pushing (home)', needs:'floor, chair or wall', ladder:[
    { n:'Wall push-up', img:'img/ex-pushup.webp', sets:3, min:10, max:15, rest:60,
      crit:'3 sets of 15 with a straight body.', form:null },
    { n:'Incline push-up', img:'img/ex-pushup.webp', sets:3, min:10, max:15, rest:75,
      crit:'3 sets of 15 with the hands on a chair seat or stair.', form:null },
    { n:'Knee push-up', img:'img/ex-pushup.webp', sets:3, min:10, max:15, rest:75,
      crit:'3 sets of 15 from the knees with the hips in line.', form:null },
    { n:'Push-up', img:'img/ex-pushup.webp', sets:4, min:12, max:20, rest:90,
      crit:'4 sets of 20 full push-ups.', form:null },
    { n:'Pike push-up', img:'img/ex-pike-pushup.webp', sets:4, min:8, max:12, rest:120,
      crit:'4 sets of 12 with the hips high.', form:null },
    { n:'Archer push-up', img:'img/ex-pushup.webp', sets:4, min:5, max:8, rest:120,
      crit:'4 sets of 8 per side with one arm straight.',
      form:{ setup:'Wide push-up position with the hands further apart than the shoulders.',
             drive:'Shift the weight to one arm and bend that elbow while the other arm stays straight, then press back and alternate.',
             mistakes:['Bending both arms.','Twisting the hips.','Half range.'],
             warn:'Shoulder pain: go back to normal push-ups.' } }
  ]},
  hdip: { label:'Dips (home)', needs:'two sturdy chairs', ladder:[
    { n:'Chair dip', img:'img/ex-dips.webp', sets:3, min:8, max:12, rest:75,
      crit:'3 sets of 12 between two chairs.',
      form:{ setup:'Place two chairs back to back with the seats facing out, hands on the seats, feet forward.',
             drive:'Lower the body by bending the elbows straight back, then press up.',
             mistakes:['Chairs sliding apart.','Going too deep.','Shrugging at the bottom.'],
             warn:'Put the chairs against a wall so they cannot slide, and check they hold your weight before you start. If you are not sure, use the floor bench-dip version instead.' } },
    { n:'Floor bench dip', img:'img/ex-dips.webp', sets:3, min:8, max:12, rest:75,
      crit:'3 sets of 12 with the hands on a low step.',
      form:{ setup:'Sit on a low step or a chair seat, hands next to the hips, slide the hips forward.',
             drive:'Bend the elbows straight back and lower, then press back up.',
             mistakes:['Rolling the shoulders forward.','Going too deep.','Bouncing.'],
             warn:'Front shoulder pinch: reduce the depth.' } }
  ]},
  hlegs: { label:'Legs (home)', needs:'chair', ladder:[
    { n:'Chair squat', img:'img/ex-squat.webp', sets:3, min:12, max:20, rest:75,
      crit:'3 sets of 20 touching a chair seat.',
      form:{ setup:'Stand in front of a chair with the feet about shoulder width and the arms forward.',
             drive:'Sit back and down until you lightly touch the seat, then stand up through the whole foot.',
             mistakes:['Dropping onto the chair instead of touching it.','Knees caving inward.','Heels lifting.'],
             warn:'Knee pain: use a higher seat so the range is smaller.' } },
    { n:'Bodyweight squat', img:'img/ex-squat.webp', sets:3, min:15, max:25, rest:75,
      crit:'3 sets of 25 with full depth.', form:null },
    { n:'Reverse lunge', img:'img/ex-bulgarian-split-squat.webp', sets:3, min:8, max:12, rest:90,
      crit:'3 sets of 12 per leg with control.',
      form:{ setup:'Stand tall with the feet hip width apart.',
             drive:'Step one foot back and lower until the front thigh is near parallel, then push through the front foot to stand.',
             mistakes:['Front knee caving in.','Leaning the torso far forward.','Short steps that crowd the knee.'],
             warn:'Knee pain: shorten the range.' } },
    { n:'Bulgarian split squat (chair)', img:'img/ex-bulgarian-split-squat.webp', sets:3, min:8, max:12, rest:90,
      crit:'3 sets of 12 per leg with the back foot on a chair.',
      form:{ setup:'Stand a stride in front of a chair and place the top of the back foot on the seat.',
             drive:'Lower straight down by bending the front knee, then push through the front foot to stand.',
             mistakes:['Standing too close to the chair.','Front knee collapsing inward.','Pushing with the back leg.'],
             warn:'Use a chair against a wall so it cannot slide back.' } },
    { n:'Pistol squat progression', img:'img/ex-squat.webp', sets:4, min:3, max:6, rest:120,
      crit:'4 sets of 5 per leg to a chair, no hand support.',
      form:{ setup:'Stand on one leg in front of a chair, arms forward, other leg extended.',
             drive:'Sit down slowly to the chair and stand back up on the same leg.',
             mistakes:['Heel lifting.','Collapsing onto the chair.','Knee caving in.'],
             warn:'Knee or ankle pain: keep the chair lower or hold a support.' } },
    { n:'Nordic curl (supported)', img:'img/ex-single-leg-rdl.webp', sets:3, min:3, max:6, rest:120,
      crit:'3 sets of 5 slow lowers with the feet held.',
      form:{ setup:'Kneel on something soft with the ankles held down by a heavy sofa leg or a partner.',
             drive:'Lower the torso forward as slowly as possible, catching yourself with the hands, then push back up.',
             mistakes:['Free-falling instead of resisting.','Hips bending so the hamstrings do nothing.','No hand catch.'],
             warn:'Hamstring strain risk is high: start with only 3 reps, keep the hands ready to catch, and stop at the first sharp pull.' } }
  ]},
  hcore: { label:'Core (home)', needs:'floor', ladder:[
    { n:'Dead bug', img:'img/ex-hollow-hold.webp', sets:3, min:8, max:10, rest:45,
      crit:'3 sets of 10 per side with the back flat.',
      form:{ setup:'Lie on your back with arms up and knees bent at 90 degrees.',
             drive:'Lower the opposite arm and leg slowly while pressing the lower back down, then return and switch.',
             mistakes:['Lower back arching.','Moving fast.','Holding the breath.'],
             warn:'Lower-back discomfort: shorten the range.' } },
    { n:'Hollow hold', img:'img/ex-hollow-hold.webp', sets:3, hold:40, rest:60,
      crit:'3 sets of 40 seconds with the back flat.', form:null },
    { n:'Plank', img:'img/ex-side-plank.webp', sets:3, hold:45, rest:45,
      crit:'3 sets of 45 seconds with the hips in line.',
      form:{ setup:'Forearms on the floor under the shoulders, feet back, body straight.',
             drive:'Brace the abs and glutes and hold without letting the hips drop or rise.',
             mistakes:['Hips sagging.','Head dropping.','Holding the breath.'],
             warn:'Lower-back pressure: raise the hips slightly or shorten the hold.' } },
    { n:'Lying leg raise', img:'img/ex-hanging-leg-raise.webp', sets:3, min:10, max:15, rest:60,
      crit:'3 sets of 15 with the lower back flat.',
      form:{ setup:'Lie on your back with the hands under the hips and legs straight.',
             drive:'Lift the legs to vertical, then lower slowly without letting the back arch.',
             mistakes:['Lower back lifting off the floor.','Dropping the legs fast.','Bending the knees to cheat.'],
             warn:'Lower-back pain: bend the knees or reduce the range.' } }
  ]},
  hhinge: { label:'Hinge (home)', needs:'floor', ladder:[
    { n:'Glute bridge', img:'img/ex-single-leg-rdl.webp', sets:3, min:12, max:15, rest:60,
      crit:'3 sets of 15 with a hard squeeze at the top.',
      form:{ setup:'Lie on your back with the knees bent and the feet flat, close to the hips.',
             drive:'Press through the feet and squeeze the glutes to lift the hips into a straight line, then lower slowly.',
             mistakes:['Arching the lower back instead of squeezing the glutes.','Pushing through the toes.','Rushing the reps.'],
             warn:'Lower-back pressure: lift only as high as you can hold without arching.' } },
    { n:'Single leg glute bridge', img:'img/ex-single-leg-rdl.webp', sets:3, min:8, max:12, rest:60,
      crit:'3 sets of 12 per side.',
      form:{ setup:'Lie on your back, one foot flat and the other leg extended.',
             drive:'Press through the flat foot to lift the hips, squeeze the glute, lower slowly.',
             mistakes:['Arching the lower back.','Pushing through the toes.','Letting the hips twist.'],
             warn:'Cramp in the hamstring is common: shorten the hold.' } },
    { n:'Good morning (bodyweight)', img:'img/ex-single-leg-rdl.webp', sets:3, min:10, max:12, rest:60,
      crit:'3 sets of 12 with the hands behind the head.',
      form:{ setup:'Stand with the feet hip width, hands behind the head, knees slightly soft.',
             drive:'Hinge at the hips, sending the hips back until the torso is near parallel, then stand by squeezing the glutes.',
             mistakes:['Rounding the back.','Bending the knees into a squat.','Going too deep too soon.'],
             warn:'Lower-back pain: reduce the depth and slow down.' } },
    { n:'Floor back extension', img:'img/ex-t-raise.webp', sets:3, min:10, max:12, rest:60,
      crit:'3 sets of 12 lifting the chest only.',
      form:{ setup:'Lie face down with the hands by the head.',
             drive:'Lift the chest a few centimetres by squeezing the back, hold a second, lower slowly.',
             mistakes:['Cranking the neck back.','Lifting the legs too.','Jerking up.'],
             warn:'Lower-back pain: lift less.' } }
  ]},
  hskill: { label:'Handstand (home)', skill:true, needs:'wall', ladder:[
    { n:'Wall plank', img:'img/ex-wall-plank.webp', sets:5, hold:30, rest:75,
      crit:'5 sets of 30 seconds with straight elbows.', form:null },
    { n:'Wall handstand (chest to wall)', img:'img/p-hs-2.webp', sets:5, hold:40, rest:90,
      crit:'3 sets of 45 seconds with the ribs down.', form:null },
    { n:'Wall handstand (back to wall)', img:'img/p-hs-4.webp', sets:5, hold:30, rest:90,
      crit:'3 sets of 30 seconds calm and still.', form:null },
    { n:'One leg off the wall', img:'img/p-hs-5.webp', sets:5, hold:15, rest:120,
      crit:'3 of 5 attempts hold 5 seconds with one foot free.', form:null },
    { n:'Free handstand', img:'img/p-hs-6.webp', sets:5, hold:20, rest:120,
      crit:'20 seconds clean in 2 of 3 attempts.', form:null }
  ]}
};

/* Optional extras — only shown when the user says they have these. Not part of the equipment-free path. */
window.HOME_EXTRAS = {
  towel: { label:'Towel', ladder:[
    { n:'Towel row (door)', img:'img/ex-t-raise.webp', sets:3, min:8, max:10, rest:90,
      crit:'3 sets of 10 with a towel looped around a closed door handle.',
      form:{ setup:'Loop a strong towel around a door handle on the hinge side, close the door fully, lean back holding both ends with straight arms.',
             drive:'Pull the chest toward the handle, body straight, then lean back slowly.',
             mistakes:['Using a door that is not latched.','Standing too upright.','A thin or torn towel.'],
             warn:'Serious risk if done wrong: use a door that opens toward you, fully closed and latched, and a thick towel with no tears. Pull toward the hinges, never sideways. If the door moves at all, stop.' } },
    { n:'Towel isometric pull', img:'img/ex-t-raise.webp', sets:4, hold:20, rest:60,
      crit:'4 sets of 20 seconds pulling hard against a fixed towel.',
      form:{ setup:'Loop the towel around a fixed post or a closed door handle and hold both ends.',
             drive:'Pull steadily against it for the hold without jerking.',
             mistakes:['Jerking.','Holding the breath.','Letting it slip.'],
             warn:'Same door check as the towel row.' } }
  ]},
  backpack: { label:'Backpack', ladder:[
    { n:'Backpack row', img:'img/ex-t-raise.webp', sets:3, min:10, max:12, rest:75,
      crit:'3 sets of 12 per arm with a loaded backpack.',
      form:{ setup:'Fill a backpack with books or bottles, hold the top handle with one hand, hinge forward with a flat back and the other hand on a chair.',
             drive:'Pull the backpack to your hip, elbow close to the body, lower slowly.',
             mistakes:['Rounding the back.','Swinging the weight.','Twisting.'],
             warn:'Check the handle and straps are not torn before loading it.' } }
  ]},
  bands: { label:'Resistance bands', ladder:[
    { n:'Band-assisted pull-up', img:'img/ex-pullup.webp', sets:4, min:5, max:8, rest:120,
      crit:'4 sets of 8 with a light band, chest to the bar.', form:null }
  ]}
};

(function(){
  var idx = {}, extra = {};
  function walk(lib, into){
    for (var k in lib){ (lib[k].ladder||[]).forEach(function(lv){ if (lv.form) into[lv.n] = lv.form; }); }
  }
  walk(window.HOME_MOVES, idx);
  walk(window.HOME_EXTRAS, idx);
  window.HOME_FORMS = idx;
})();

/* Verified home videos: every id was resolved through YouTube oEmbed and its title matches the exact
   exercise (not the family). Anything that did not match was left without a video on purpose. */
(function(){
  var HV = {
    'Incline table row': 'jjSaYXeKiNk', 'Table row': 'kOqMZRfUIvE', 'Doorway row': 'w9M7m0ztUXo',
    'Single arm doorway row': 'dzX_Ks1E5tY', 'Wall push-up': 'wIPJvBQs7RA', 'Incline push-up': 'cfns5VDVVvk',
    'Knee push-up': 'lFR1GWy1Dcs', 'Push-up': 'CwMfr8AL81I', 'Pike push-up': 'rWnpH-RGdmA',
    'Archer push-up': 'MxVbNel13Ek', 'Chair dip': '1mRpK_-d_H4', 'Floor bench dip': 'O5esIqFBoRU',
    'Chair squat': 'OViE2ghEop0', 'Bodyweight squat': 'Qgpxx1Bxmgs', 'Reverse lunge': 'Ry-wqegeKlE',
    'Bulgarian split squat (chair)': 'dLPUEhOe7EI', 'Pistol squat progression': 'HWcsKiBME-M',
    'Nordic curl (supported)': '3-4pKUhkzoQ', 'Dead bug': 'GbSC02oU3To', 'Hollow hold': 'KgkU7yAEW90',
    'Plank': 'xe2MXatLTUw', 'Lying leg raise': 'Wp4BlxcFTkE', 'Glute bridge': 'R6n608M3czU',
    'Single leg glute bridge': 'n1IZ168x2Bw', 'Good morning (bodyweight)': 'YJH_HWBfRlg',
    'Floor back extension': '4K72dv6liRU', 'Wall plank': 'T-bfBQXfL-I',
    'Wall handstand (chest to wall)': '2XMj3cVh-Hw', 'Wall handstand (back to wall)': '2XMj3cVh-Hw',
    'One leg off the wall': 'Jb2zadJHOTc', 'Free handstand': 'uZnKCG81Fl0'
  };
  window.EX_VIDEOS = window.EX_VIDEOS || {};
  for (var k in HV) window.EX_VIDEOS[k] = { id: HV[k], short:true, st:12, en:30 };
})();
