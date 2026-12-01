/* محرك حساب رصيد الإجازات
   أساس المدة: السنة = 360 يوم والشهر = 30 يوم (نفس أساس الشيت، ومؤكد في الملف القانوني: حكم القضاء الإداري
   والقرار 386/33 لسنة 2011 "المبلغ المستحق الشهري ÷ 30 × عدد الأيام")
   سلّم الاستحقاق (قانون 47/1978 م65 كما نقله الملف): 15 يوم أول سنة، 21 يوم لكل سنة بعدها،
   30 يوم بعد 10 سنوات خدمة، 45 يوم بعد تجاوز سن الخمسين. */
function U(y,m,d){return Date.UTC(y,m,d);}
function parse(s){var p=s.split('-');return new Date(U(+p[0],+p[1]-1,+p[2]));}
function addDays(d,n){return new Date(d.getTime()+n*86400000);}
function dim(y,m){return new Date(Date.UTC(y,m+1,0)).getUTCDate();}
// فرق تواريخ زي دالة DATEDIF في إكسل: y / m / d
function datedif(a,b){
  if(b<a) return {y:0,m:0,d:0};
  var y=b.getUTCFullYear()-a.getUTCFullYear(), m=b.getUTCMonth()-a.getUTCMonth(), d=b.getUTCDate()-a.getUTCDate();
  if(d<0){m--; var pm=b.getUTCMonth()-1, py=b.getUTCFullYear(); if(pm<0){pm=11;py--;} d+=dim(py,pm);}
  if(m<0){y--; m+=12;}
  return {y:y,m:m,d:d};
}
function dm(o){return o.y*360+o.m*30+o.d;}
// أول 10 سنوات: 15 يوم للسنة الأولى + 21 يوم لكل سنة بعدها (204 يوم عند إتمام 10 سنوات)
function ladder(S,E){var d=datedif(S,E), yrs=d.y+d.m/12+d.d/360;
  return Math.min(yrs,1)*15+Math.max(yrs-1,0)*21;}

var CUT=parse('2016-11-01'); // آخر يوم قبل العمل بقانون الخدمة المدنية 81/2016 (2/11/2016)

function calc(startStr,birthStr,endStr){
  var S=parse(startStr),B=parse(birthStr),E=parse(endStr),notes=[],info=[],r={};
  if(E<S) return {error:'تاريخ استلام العمل بعد تاريخ نهاية الحساب'};
  var T10=addDays(S,3653), A50=addDays(B,18263);
  r.T10=T10; r.A50=A50; r.service=datedif(S,E); r.age=datedif(B,E);
  var seg1=0,seg3=0,seg4=0;
  if(A50<T10){
    seg1=ladder(S,A50); r.p1=datedif(S,A50);
    if(E>A50){r.p4=datedif(addDays(A50,1),E); seg4=dm(r.p4)*45/360;}
    notes.push('سن الخمسين قبل مرور 10 سنوات على استلام العمل: اتحسب أول الفترة (15 و21 يوم للسنة) لحد سن الخمسين، وبعدها 45 يوم للسنة. الحالة دي مش موجودة في الشيت — راجع النتيجة.');
  } else if(E>=T10){
    seg1=204; r.p1=datedif(S,T10);
    var e3=A50<E?A50:E;
    if(e3>T10){r.p3=datedif(T10,e3); seg3=dm(r.p3)*30/360;}
    if(E>A50){r.p4=datedif(addDays(A50,1),E); seg4=dm(r.p4)*45/360;}
  } else {
    seg1=ladder(S,E); r.p1=datedif(S,E);
    notes.push('مدة الخدمة أقل من 10 سنوات: اتحسبت بالتناسب (15 يوم للسنة الأولى و21 يوم لكل سنة بعدها). الشيت ما غطّاش الحالة دي — راجع النتيجة.');
  }
  if(E>CUT) info.push('التاريخ اللي حسبت عنده بعد العمل بقانون الخدمة المدنية (2/11/2016). الملف القانوني بيحدد الرصيد المستحق بالتاريخ ده، وأي رصيد بعد كده له قواعد تانية (المرحّل في حدود الثلث).');
  r.seg1=seg1; r.seg3=seg3; r.seg4=seg4; r.total=seg1+seg3+seg4; r.notes=notes; r.info=info;
  return r;
}

/* المعلمين: قاعدة شيت الإدارة (مش موجودة في الملف القانوني).
   أول 10 سنوات 204 يوم، وبعدها 30 يوم/سنة لحد 30/6/2007،
   ثم كتلة ثابتة من 1/10/2010 لـ 30/6/2016 (35 و35 و40 و40 و40 يوم + جزء 2015/10/1-2016/6/30) مقسومة على 3. */
function calcTeacher(startStr,rates,lastRate){
  rates=rates||[35,35,40,40,40]; if(lastRate==null) lastRate=40;
  var S=parse(startStr),notes=[],info=[],C12=parse('2007-06-30'),r={};
  var T10=addDays(S,3653),seg1=0,seg3=0,seg4=0;
  if(S>C12) return {error:'تاريخ استلام العمل بعد 30/6/2007: الشيت ما غطّاش الحالة دي'};
  if(T10<=C12){seg1=204; r.p1=datedif(S,T10); r.p3=datedif(T10,C12); seg3=dm(r.p3)*30/360;}
  else {seg1=ladder(S,C12); r.p1=datedif(S,C12);
    notes.push('مدة الخدمة حتى 30/6/2007 أقل من 10 سنوات: اتحسبت بالتناسب. الشيت ما غطّاش الحالة دي — راجع النتيجة.');}
  var last=dm(datedif(parse('2015-10-01'),parse('2016-06-30')));
  seg4=(rates.reduce(function(a,b){return a+b},0)+(last/360)*lastRate)/3;
  r.seg1=seg1; r.seg3=seg3; r.seg4=seg4; r.total=seg1+seg3+seg4;
  r.service=datedif(S,parse('2016-06-30'));
  r.notes=notes;
  info.push('أيام السنوات الخمس الأخيرة بتتكتب يدويًا حسب درجة المعلم (الافتراضي من الشيت: 35 و35 و40 و40 و40 والسنة الأخيرة 40)، ومجموعها ÷ 3. الملف القانوني ما بيتكلمش عنها، وما فيهوش قاعدة 45 يوم بعد سن الخمسين في وضع المعلمين.');
  r.info=info;
  return r;
}
// القيمة النقدية: المبلغ المستحق شهريًا ÷ 30 × عدد الأيام (طريقة الملف القانوني ص32)
function cash(wage,days){return (wage/30)*days;}
if(typeof module!=='undefined') module.exports={calc:calc,calcTeacher:calcTeacher,datedif:datedif,cash:cash};
