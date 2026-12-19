/* Views: home, task list, task detail */
function num(x){return '<span class="num">'+x+'</span>';}
function ringSVG(pct,label,sub){
  const r=44,c=2*Math.PI*r,off=c*(1-pct);
  return `<div class="ring"><svg width="104" height="104" viewBox="0 0 104 104">
    <circle cx="52" cy="52" r="${r}" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="8"/>
    <circle cx="52" cy="52" r="${r}" fill="none" stroke="url(#gr)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"/>
    <defs><linearGradient id="gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38d39b"/><stop offset="1" stop-color="#f0d38b"/></linearGradient></defs>
  </svg><div class="ring-c"><b>${num(label)}</b><span>${sub}</span></div></div>`;
}
function planDay(n){return D.plan.days.find(d=>d.d===n);}
function todayPlanDay(){
  const t=todayISO();let d=D.plan.days.find(x=>x.date===t);
  if(!d){const first=new Date(D.plan.days[0].date+'T00:00:00');const now=new Date(t+'T00:00:00');
    const diff=Math.round((now-first)/86400000);d=D.plan.days[Math.min(Math.max(diff,0),D.plan.days.length-1)];}
  return d;
}
function overallPct(){
  const total=allItemCount();let done=0;
  for(const k in S.progress)done+=Math.min(1,(S.progress[k].best||0)/100)*countFor(k);
  return total?Math.min(100,Math.round(done/total*100)):0;
}
function countFor(kind){
  if(kind==='read-select')return D.drills['read-select'].length;
  if(kind==='fill-blanks')return D.drills['fill-blanks'].length;
  if(kind==='read-complete')return D.drills['read-complete'].length;
  if(kind==='listen-type')return D.drills['listen-type'].length;
  if(kind==='int-reading')return D.drills['int-reading'].length;
  if(kind==='int-listening')return D.drills['int-listening'].length;
  if(kind==='write-photo')return D.drills['write-photo'].length;
  if(kind==='int-writing')return D.drills['int-writing'].length;
  if(kind==='speak-photo')return D.drills['speak-photo'].length;
  if(kind==='read-speak')return D.drills['read-speak'].length;
  if(kind==='int-speaking')return D.drills['int-speaking'].length;
  if(kind==='writing-sample')return D.drills['writing-sample'].length;
  if(kind==='speaking-sample')return D.drills['speaking-sample'].length;
  return 0;
}
function allItemCount(){let n=0;D.tasks.forEach(t=>n+=countFor(t.drill));return n;}

function viewHome(){
  const dd=daysToExam(),pct=overallPct(),day=todayPlanDay();
  const doneTasks=(S.plan[todayISO()]||[]).length;
  const ringPct=Math.max(0,Math.min(1,1-dd/28));
  const h=`
  <div class="hero">
    <h1>معسكر دولينجو</h1>
    <p>من B1+ إلى ${num('110–120')} قبل 15 يناير</p>
    <div class="hero-row">
      ${ringSVG(ringPct,'110–120','هدفك')}
      <div class="hero-stats">
        <div class="stat"><span>باقي للاختبار</span><b>${dd>0?num(dd)+' يومًا':'اليوم!'}</b></div>
        <div class="stat"><span>تقدّمك العام</span><b>${num(pct+'%')}</b></div>
        <div class="stat"><span>خطة اليوم</span><b>يوم ${num(day.d)}</b></div>
        <div class="stat"><span>مهام اليوم</span><b>${num(doneTasks+'/'+day.tasks.length)}</b></div>
      </div>
    </div>
    <div class="row"><button class="btn" onclick="location.hash='#/day/${day.d}'">ابدأ خطة اليوم</button></div>
  </div>

  <div class="sec-title"><h2>خطة اليوم · ${esc(day.title)}</h2><a href="#/plan">الخطة كاملة</a></div>
  <div class="card">
    <div class="muted">يوم ${escN(day.d)} · ${esc(D.plan.weeks[day.w-1].title)} · ${escN(day.min)} دقيقة</div>
    <ul class="checklist" id="home-plan">
      ${day.tasks.map((t,i)=>`<li><input type="checkbox" data-i="${i}" ${(S.plan[todayISO()]||[])[i]?'checked':''}><span>${esc(t)}</span></li>`).join('')}
    </ul>
  </div>

  <div class="sec-title"><h2>الأنواع الـ13</h2><a href="#/tasks">كل الأنواع</a></div>
  ${D.tasks.slice(0,4).map(t=>taskCard(t)).join('')}
  <div class="card center"><div class="muted">${escN(D.tasks.length)} نوع سؤال رسمي، مرتّبة بترتيب الاختبار</div>
  <div class="row"><button class="btn ghost" onclick="location.hash='#/tasks'">افتح القائمة كاملة</button></div></div>

  <div class="sec-title"><h2>بنك الكلمات</h2><a href="#/vocab">افتح البنك</a></div>
  <div class="card">
    <b>${escN(D.vocab.length)} كلمة عالية التكرار</b>
    <div class="muted">جلسة 20 كلمة، كل كلمة بنطق صوتي ومعناها بالعربي ومثال. الكلمات التي لا تعرفها تعود أولًا.</div>
    <div class="row"><button class="btn" onclick="startVocab(20)">ابدأ جلسة كلمات</button></div>
  </div>

  <div class="sec-title"><h2>المحاكاة</h2><a href="#/mocks">كل المحاكيات</a></div>
  <div class="card">
    <b>محاكاة سريعة · 12 دقيقة</b>
    <div class="muted">تسخين بنفس ترتيب الاختبار: كلمات، فراغات، استماع، قطعة.</div>
    <div class="row"><button class="btn gold" onclick="startMock('mock-a')">ابدأ الآن</button></div>
  </div>

  <div class="card">
    <b>ثبّت التطبيق على شاشتك</b>
    <div class="muted" style="margin-top:6px">آيفون: افتح الرابط في Safari ← زر المشاركة ← إضافة إلى الشاشة الرئيسية. أندرويد: قائمة المتصفح ← تثبيت التطبيق. بعد أول فتحة يعمل بدون إنترنت.</div>
  </div>

  <div class="card gold">
    <b>كيف تصل إلى 110–120؟</b>
    <div class="muted" style="margin-top:6px">110–115 = B2 قوي، و120 = بداية C1. الطريق الأسرع: مفردات + سرعة قراءة، ثم قوالب كتابة وتحدث ثابتة، ثم محاكاة بتوقيت حقيقي.</div>
    <div class="row"><button class="btn ghost" onclick="location.hash='#/progress'">تقدّمي وأخطائي</button></div>
  </div>`;
  render(h);
  $$('#home-plan input').forEach(cb=>cb.addEventListener('change',()=>{
    const k=todayISO();S.plan[k]=S.plan[k]||[];S.plan[k][cb.dataset.i]=cb.checked;save();
  }));
}

function taskCard(t){
  const p=S.progress[t.drill]||null;
  return `<a class="tcard" href="#/task/${t.id}">
    <div class="tnum">${t.n}</div>
    <div class="tbody">
      <b>${esc(t.ar)}</b>
      <div class="en-name">${esc(t.en)}</div>
      <small>${esc(t.short)}</small>
      <div class="tags"><span class="tag g">${escN(t.dur)}</span><span class="tag">${escN(t.freq)}</span>${p?`<span class="tag">أفضل نتيجة ${escN(p.best+"%")}</span>`:''}</div>
    </div>
  </a>`;
}
function viewTasks(){
  render(`<div class="sec-title"><h2>أنواع الأسئلة الرسمية</h2><span class="muted">${D.tasks.length}</span></div>
  <div class="card"><div class="muted">هذه قائمة مركز دعم دولينجو الرسمي (تحديث ديسمبر 2026). كل نوع فيه شرح عربي بصوت، استراتيجية، أفخاخ، مثال، وتمرين.</div></div>
  ${D.tasks.map(t=>taskCard(t)).join('')}
  <div class="card"><b>ملاحظة مهمة</b><div class="muted" style="margin-top:6px">أنواع قديمة مثل Read Aloud وRead, Then Write وListen, Then Speak لم تعد في قائمة الاختبار الرسمية الحالية. ركّز على الـ13 نوعًا أعلاه، ولا تضيّع وقتك في تدريب أنواع مسحوبة.</div></div>`);
}

function viewTask(id){
  const t=taskById(id);if(!t){render('<div class="card">غير موجود</div>');return;}
  let tab='narr';
  const h=`
  <div class="card gold" style="margin-top:14px">
    <div style="display:flex;gap:12px;align-items:center">
      <div class="tnum" style="width:44px;height:44px;font-size:17px">${t.n}</div>
      <div style="flex:1">
        <b style="font-size:18px">${esc(t.ar)}</b>
        <div class="en-name" style="text-align:right">${esc(t.en)}</div>
      </div>
    </div>
    <div class="pill-row"><span class="tag g">${escN(t.dur)}</span><span class="tag">${escN(t.freq)}</span>${t.subs.map(s=>`<span class="tag">${esc(s)}</span>`).join('')}</div>
  </div>
  <div class="tabs" id="tabs">
    <div class="tab on" data-t="narr">الشرح</div>
    <div class="tab" data-t="strat">الاستراتيجية</div>
    <div class="tab" data-t="traps">الأفخاخ</div>
    <div class="tab" data-t="model">مثال</div>
    <div class="tab" data-t="drill">تمرين</div>
  </div>
  <div id="tabbody"></div>`;
  render(h);
  const body=$('#tabbody');
  function draw(){
    if(tab==='narr'){
      const segs=t.narration.map((s,i)=>({...s,i}));
      body.innerHTML=`<div class="player" id="player">
        <button class="pp" id="p-toggle">${ICON.play}</button>
        <button id="p-prev">${ICON.prev}</button>
        <button id="p-next">${ICON.next}</button>
        <div class="pinfo"><b id="p-title">اضغط تشغيل للاستماع</b><div class="pbar"><i id="p-bar"></i></div></div>
        <button id="p-rate" style="font-size:12px;width:auto;padding:0 10px;border-radius:12px">1×</button>
      </div>
      <div class="nlabel">الشرح المكتوب</div>
      <div class="nar" id="nar">
        ${t.what.map(p=>`<div class="nseg">${esc(p)}</div>`).join('')}
        <div class="nlabel">الشرح الصوتي — جملة بجملة</div>
        ${segs.map((s,i)=>`<div class="nseg ${s.l==='en'?'ltr':''}" data-i="${i}">${esc(s.t)}</div>`).join('')}
      </div>
      <div class="card"><b>الملخص</b><div class="muted" style="margin-top:4px">${esc(t.what[0])}</div></div>
      <div class="row"><button class="btn" id="go-drill">تمرين على هذا النوع</button></div>`;
      const clips=segs.map((s,i)=>({file:'nar-'+t.id+'-'+i}));
      const segEls=()=>$$('#nar .nseg[data-i]');
      const highlight=i=>{segEls().forEach(e=>e.classList.toggle('on',+e.dataset.i===i));
        const e=segEls()[i];if(e)e.scrollIntoView({block:'center',behavior:'smooth'});};
      $('#p-toggle').onclick=()=>{if(Player.queue.length){Player.toggle();}else{Player.play(clips,0,highlight);}};
      $('#p-next').onclick=()=>Player.next();
      $('#p-prev').onclick=()=>Player.prev();
      $('#p-rate').onclick=e=>{const r=Player.rate===1?0.85:(Player.rate===0.85?1.15:1);Player.setRate(r);e.target.textContent=r+'×';};
      $('#go-drill').onclick=()=>location.hash='#/drill/'+t.drill;
      window.__cleanup=()=>Player.stop();
    } else if(tab==='strat'){
      body.innerHTML=`<div class="card">${t.strategy.map((s,i)=>`<div class="step"><div class="snum">${i+1}</div><div><b>${esc(s.t)}</b><p>${esc(s.b)}</p></div></div>`).join('')}</div>
      <div class="magic"><b>سرّك السريع: ${esc(t.magic.name)}</b><p>${esc(t.magic.text)}</p></div>
      <div class="row"><button class="btn" onclick="location.hash='#/drill/${t.drill}'">جرّب التمرين الآن</button></div>`;
    } else if(tab==='traps'){
      body.innerHTML=`<div class="card">${t.traps.map(x=>`<div class="trap"><i>✕</i><span>${esc(x)}</span></div>`).join('')}</div>
      <div class="card gold"><b>قاعدة ذهبية</b><div class="muted" style="margin-top:4px">${esc(t.magic.text)}</div></div>`;
    } else if(tab==='model'){
      if(t.model){
        body.innerHTML=`<div class="card"><b>السؤال</b><div class="muted" style="margin-top:4px">${esc(t.model.prompt)}</div></div>
        <div class="card"><b>نموذج إجابة</b><div class="model" style="margin-top:8px">${esc(t.model.answer)}</div>
        <div class="muted" style="margin-top:8px">${esc(t.model.note)}</div></div>
        <div class="row"><button class="btn ghost" onclick="speakModel(${JSON.stringify(t.model.answer).replace(/"/g,'&quot;')})">اسمع النموذج</button></div>`;
      } else body.innerHTML='<div class="card"><div class="muted">هذا النوع لا يحتاج نموذج إجابة؛ تدريبه في صفحة التمرين.</div></div>';
    } else {
      const n=countFor(t.drill),p=S.progress[t.drill];
      body.innerHTML=`<div class="card"><b>تمرين: ${esc(t.ar)}</b>
        <div class="muted" style="margin-top:6px">${n} مجموعة تدريب${p?` · أفضل نتيجة ${p.best}%`:''}</div>
        <div class="row"><button class="btn" onclick="location.hash='#/drill/${t.drill}'">ابدأ التمرين</button></div></div>`;
    }
  }
  draw();
  $$('#tabs .tab').forEach(x=>x.onclick=()=>{$$('#tabs .tab').forEach(y=>y.classList.remove('on'));x.classList.add('on');tab=x.dataset.t;draw();});
}

function speakModel(text){
  try{const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=0.95;speechSynthesis.cancel();speechSynthesis.speak(u);}
  catch(e){toast('الصوت غير متاح على هذا المتصفح');}
}
