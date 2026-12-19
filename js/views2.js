/* Views: drills list, plan, progress, mocks */
function render(html){$('#app').innerHTML=html;window.scrollTo({top:0});}

function viewDrills(){
  const rows=D.tasks.map(t=>{
    const p=S.progress[t.drill]||{};
    const n=countFor(t.drill);
    return `<a class="tcard" href="#/drill/${t.drill}">
      <div class="tnum">${t.n}</div>
      <div class="tbody"><b>${esc(t.ar)}</b><small>${escN(n)} مجموعة · ${escN(t.dur)}</small>
      <div class="progress"><i style="width:${p.best||0}%"></i></div></div>
      <div style="font-size:12px;color:var(--gold2);align-self:center">${p.best?p.best+'%':'ابدأ'}</div>
    </a>`;
  }).join('');
  render(`<div class="sec-title"><h2>التمارين</h2><span class="muted">${escN(allItemCount())} عنصر</span></div>
  <div class="card"><div class="muted">كل تمرين يعطيك النتيجة بعد الإرسال، ثم يعرض كل سؤال مع إجابتك والجواب الصحيح والشرح.</div></div>
  <a class="tcard" href="#/vocab"><div class="tnum">★</div><div class="tbody"><b>بنك الكلمات</b><small>${escN(D.vocab.length)} كلمة بنطق ومعنى ومثال</small></div></a>
  ${rows}`);
}

const LINKS=[['Read and Select','read-select'],['Fill in the Blanks','fill-blanks'],['Read and Complete','read-complete'],['Listen and Type','listen-type'],['Interactive Reading','int-reading'],['Interactive Listening','int-listening'],['Write About the Photo','write-photo'],['Interactive Writing','int-writing'],['Speak About the Photo','speak-photo'],['Read Then Speak','read-speak'],['Read, Then Speak','read-speak'],['Interactive Speaking','int-speaking'],['Writing Sample','writing-sample'],['Speaking Sample','speaking-sample'],['الكلمات','vocab'],['المحاكاة','mocks']];
function linkFor(t){
  for(const [k,v] of LINKS){if(t.indexOf(k)>=0)return v;}
  return null;
}
function taskLine(t,i,checked){
  const l=linkFor(t);
  return `<li style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" data-i="${i}" ${checked?'checked':''}><span style="flex:1">${esc(t)}</span>${l?`<a href="#/drill/${l}" style="font-size:11px;color:var(--gold2);white-space:nowrap;padding-top:4px">${l==='vocab'||l==='mocks'?'افتح':'تمرين'}</a>`:''}</li>`;
}
function viewPlan(){
  let h=`<div class="sec-title"><h2>خطة 28 يومًا</h2><span class="muted">حتى 15 يناير</span></div>
  <div class="card"><div class="muted">${esc(D.meta.scale_note)}</div></div>`;
  D.plan.weeks.forEach(w=>{
    h+=`<div class="week-h"><b>الأسبوع ${w.n} · ${esc(w.title)}</b><span>${esc(w.dates)}</span></div>
    <div class="muted" style="margin:0 2px 4px">${esc(w.goal)}</div>`;
    D.plan.days.filter(d=>d.w===w.n).forEach(d=>{
      const isToday=d.date===todayISO();
      const done=(S.plan[d.date]||[]).filter(Boolean).length;
      h+=`<div class="day ${isToday?'today':''} ${done===d.tasks.length&&done?'done':''}">
        <div class="dnum">${d.d}</div>
        <div style="flex:1"><b>${esc(d.title)}</b><small>${escN(d.date)} · ${escN(d.min)} دقيقة · ${escN(done+"/"+d.tasks.length)}</small>
        <ul>${d.tasks.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
      </div>`;
    });
  });
  render(h);
}

function viewProgress(){
  const pct=overallPct();
  const perSkill={Reading:0,Listening:0,Writing:0,Speaking:0};
  const map={'read-select':'Reading','fill-blanks':'Reading','read-complete':'Reading','int-reading':'Reading',
    'listen-type':'Listening','int-listening':'Listening',
    'write-photo':'Writing','int-writing':'Writing','writing-sample':'Writing',
    'speak-photo':'Speaking','read-speak':'Speaking','int-speaking':'Speaking','speaking-sample':'Speaking'};
  for(const k in S.progress){const sk=map[k];if(sk)perSkill[sk]=Math.max(perSkill[sk],S.progress[k].best||0);}
  const mistakes=S.mistakes.slice(0,40);
  render(`<div class="sec-title"><h2>تقدّمي</h2><span class="muted">${pct}%</span></div>
  <div class="card"><div class="progress"><i style="width:${pct}%"></i></div>
    <div class="kv"><span>عناصر مكتملة</span><b>${escN(Object.keys(S.progress).length+" / "+D.tasks.length)}</b></div>
    <div class="kv"><span>محاكيات مكتملة</span><b>${escN(S.mocks.length)}</b></div>
    <div class="kv"><span>أخطاء مسجلة</span><b>${escN(S.mistakes.length)}</b></div>
  </div>
  <div class="sec-title"><h2>المهارات الأربع</h2></div>
  <div class="card">${Object.keys(perSkill).map(k=>`<div style="margin-bottom:10px"><div class="stat"><span>${k}</span><b>${escN(perSkill[k]+"%")}</b></div><div class="progress"><i style="width:${perSkill[k]}%"></i></div></div>`).join('')}</div>
  <div class="sec-title"><h2>نتائج المحاكاة</h2></div>
  <div class="card">${S.mocks.length?S.mocks.slice().reverse().map(m=>`<div class="kv"><span>${esc(m.name)} · ${m.date}</span><b>${m.pct}%</b></div>`).join(''):'<div class="muted">لا محاكاة بعد. ابدأ بمحاكاة سريعة (12 دقيقة).</div>'}</div>
  <div class="sec-title"><h2>أخطائي</h2><span class="muted">آخر ${escN(40)}</span></div>
  <div class="card">${mistakes.length?mistakes.map(m=>`<div class="kv" style="display:block"><div style="font-size:13px"><b style="color:#f3b6b6">${esc(m.kind)}</b> · ${esc(m.q||'')}</div><div class="muted" style="font-size:12px">إجابتك: ${esc(m.your||'—')} · الصحيح: ${esc(m.correct||'—')}</div></div>`).join(''):'<div class="muted">لا أخطاء مسجلة بعد. أحسنت.</div>'}</div>
  <div class="row"><button class="btn ghost" onclick="resetProgress()">تصفير التقدم</button></div>`);
}
function resetProgress(){if(confirm('هل تريد تصفير كل التقدم والأخطاء؟')){S=JSON.parse(JSON.stringify(DEF));save();location.hash='#/';location.reload();}}

function viewMocks(){
  render(`<div class="sec-title"><h2>المحاكاة</h2><span class="muted">${D.mocks.length}</span></div>
  <div class="card gold"><div class="muted">في المحاكاة لا يمكنك التنقل بين الصفحات، والمؤقت يعمل. النتيجة تظهر في النهاية مع كل سؤال.</div></div>
  ${D.mocks.map(m=>`<div class="card">
    <b>${esc(m.name)} · ${m.min} دقيقة</b>
    <div class="muted" style="margin-top:6px">${esc(m.desc)}</div>
    <div class="pill-row">${m.steps.map(s=>`<span class="tag">${esc(s.label)}</span>`).join('')}</div>
    <div class="row"><button class="btn ${m.id==='mock-a'?'gold':''}" onclick="startMock('${m.id}')">ابدأ</button></div>
  </div>`).join('')}
  <div class="card"><b>نصيحة توقيت</b><div class="muted" style="margin-top:6px">في الاختبار الحقيقي: 5 دقائق إعداد + 45 دقيقة اختبار تكيفي + 10 دقائق عينات كتابة وتحدث. تدرّب على الجلوس ساعة كاملة دون توقف.</div></div>`);
}
