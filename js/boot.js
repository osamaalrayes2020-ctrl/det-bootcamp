/* Router + nav + init */
const NAV=[
 {h:'#/',t:'البيت',i:'home'},
 {h:'#/tasks',t:'الأنواع',i:'grid'},
 {h:'#/drills',t:'التمارين',i:'pen'},
 {h:'#/mocks',t:'المحاكاة',i:'timer'},
 {h:'#/plan',t:'الخطة',i:'cal'}
];
function buildNav(){
  const n=$('#nav');n.innerHTML=`<div class="nav-in">${NAV.map(x=>`<a href="${x.h}" data-h="${x.h}">${ICON[x.i]}<span>${x.t}</span></a>`).join('')}</div>`;
}
function setActive(h){
  $$('#nav a').forEach(a=>a.classList.toggle('on',h===a.dataset.h||(a.dataset.h==='#/tasks'&&h.startsWith('#/task/'))||(a.dataset.h==='#/drills'&&h.startsWith('#/drill/'))));
}
function viewDay(n){
  const d=planDay(+n)||todayPlanDay();
  const done=(S.plan[d.date]||[]);
  render(`<div style="display:flex;align-items:center;gap:10px;margin-top:14px">
    <button class="btn ghost sm" onclick="location.hash='#/'">→</button>
    <div><b style="font-size:17px">يوم ${d.d} · ${esc(d.title)}</b><div class="muted" style="font-size:12px">${d.date} · ${d.min} دقيقة</div></div></div>
  <div class="card"><ul class="checklist" id="daylist">${d.tasks.map((t,i)=>`<li><input type="checkbox" data-i="${i}" ${done[i]?'checked':''}><span>${esc(t)}</span></li>`).join('')}</ul>
  <div class="row"><button class="btn" onclick="location.hash='#/drills'">ابدأ التمارين</button></div></div>
  <div class="card gold"><b>قاعدة اليوم</b><div class="muted" style="margin-top:4px">لا تخرج من الجلسة قبل أن تكتب خطأً واحدًا فهمته. الخطأ المكتوب لا يعود.</div></div>`);
  $$('#daylist input').forEach(cb=>cb.addEventListener('change',()=>{S.plan[d.date]=S.plan[d.date]||[];S.plan[d.date][cb.dataset.i]=cb.checked;save();}));
}
const DRILLS={'read-select':drillReadSelect,'fill-blanks':drillFillBlanks,'read-complete':drillReadComplete,'listen-type':drillListenType,'int-reading':drillIntReading,'int-listening':drillIntListening,'write-photo':drillWritePhoto,'int-writing':drillIntWriting,'speak-photo':drillSpeakPhoto,'read-speak':drillReadSpeak,'int-speaking':drillIntSpeaking,'writing-sample':drillWritingSample,'speaking-sample':drillSpeakingSample};
function route(){
  const h=location.hash||'#/';
  clearView();setActive(h);
  const parts=h.replace(/^#\//,'').split('/');
  try{
    if(h==='#/'||h==='')viewHome();
    else if(parts[0]==='tasks')viewTasks();
    else if(parts[0]==='task')viewTask(parts[1]);
    else if(parts[0]==='drills')viewDrills();
    else if(parts[0]==='drill'){const f=DRILLS[parts[1]];if(f)f();else viewDrills();}
    else if(parts[0]==='mocks')viewMocks();
    else if(parts[0]==='plan')viewPlan();
    else if(parts[0]==='progress')viewProgress();
    else if(parts[0]==='vocab')viewVocab();
    else if(parts[0]==='day')viewDay(parts[1]);
    else viewHome();
  }catch(e){console.error(e);render('<div class="card">حدث خطأ في العرض. <button class="btn" onclick="location.hash=\'#/\';location.reload()">رجوع</button></div>');}
}
window.addEventListener('hashchange',route);
window.addEventListener('DOMContentLoaded',()=>{
  buildNav();route();
  const dd=daysToExam();const tc=$('#topcount');if(tc)tc.textContent=dd>0?('باقي '+dd+' يومًا'):'اليوم';
  const t=todayISO();
  if(S.lastVisit!==t){
    const y=new Date(Date.now()-86400000).toISOString().slice(0,10);
    S.streak=(S.lastVisit===y)?(S.streak||0)+1:1;
    S.lastVisit=t;save();
  }
  if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});}
});
window.addEventListener('beforeunload',()=>{Rec.release();});
