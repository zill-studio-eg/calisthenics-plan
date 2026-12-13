// نطاقات التمارين للتعديل التلقائي: u=النوع (reps عدّات / sec ثواني / skill مهارة)،
// min و max نطاق الخطة، start رقم أول جلسة، w وزن البداية، ws زيادة الوزن
window.PLAN_PROG = {
  'd1#فرونت ليفر (مهارة)': {u:'skill', rest:120},
  'd1#عقلة بوزن': {u:'reps', min:3, max:5, start:3, w:22.5, ws:2.5, rest:180},
  'd1#عقلة بوزن الجسم': {u:'reps', min:8, max:10, start:8, rest:90},
  'd1#رفع رجلين معلق': {u:'reps', min:8, max:12, start:8, rest:90},
  'd1#T raise على الأرض': {u:'reps', min:12, max:12, start:12, rest:60},

  'd2#هاندستاند (مهارة)': {u:'skill', rest:120},
  'd2#متوازي بوزن': {u:'reps', min:5, max:8, start:5, w:10, ws:2.5, rest:180},
  'd2#Pike push-up': {u:'reps', min:8, max:12, start:8, rest:120},
  'd2#ضغط': {u:'reps', min:15, max:25, start:15, rest:90},
  'd2#Hollow hold': {u:'sec', min:30, max:45, start:30, rest:60},

  'd3#مسل أب (براكتس)': {u:'reps', min:1, max:2, start:1, rest:150},
  'd3#هاندستاند: محاولات وخروج من الحيطة': {u:'reps', min:3, max:3, start:3, rest:90},
  'd3#سكوات بلغاري': {u:'reps', min:8, max:10, start:8, rest:90},
  'd3#سكوات بوزن الجسم': {u:'reps', min:15, max:20, start:15, rest:60},
  'd3#RDL على رجل واحدة': {u:'reps', min:8, max:8, start:8, rest:60},
  'd3#L-sit': {u:'sec', min:15, max:25, start:15, rest:60},

  'd4#عقلة سهلة': {u:'reps', min:3, max:3, start:3, rest:60},
  'd4#تعليق على البار': {u:'sec', min:30, max:30, start:30, rest:60},
  'd4#هاندستاند على الحيطة': {u:'sec', min:30, max:30, start:30, rest:60},
  'd4#بلانك جانبي': {u:'sec', min:30, max:30, start:30, rest:45},

  'd5#عقلة بوزن الجسم': {u:'reps', min:6, max:8, start:6, rest:120},
  'd5#متوازي بوزن الجسم': {u:'reps', min:10, max:15, start:10, rest:120},
  'd5#سكوات بوزن الجسم': {u:'reps', min:20, max:20, start:20, rest:60},
  'd5#سكوات بلغاري': {u:'reps', min:10, max:10, start:10, rest:90},
  'd5#رفع رجلين معلق': {u:'reps', min:10, max:15, start:10, rest:60},
  'd5#بلانك جانبي': {u:'sec', min:30, max:30, start:30, rest:45}
};
