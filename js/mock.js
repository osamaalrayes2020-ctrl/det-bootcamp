/* Timed mock runner */
let MOCK=null;
function startMock(id){
  const m=D.mocks.find(x=>x.id===id);if(!m)return;
  MOCK={m,step:0,results:[],t:null};
  document.body.classList.add('mock-on');
  $('#nav').classList.add('locked');
  drawMockStep();
}
function endMock(){
  if(MOCK&&MOCK.t)MOCK.t.stop();
  document.body.classList.remove('mock-on');
  const nav=$('#nav');if(nav)nav.classList.remove('locked');
  const res=MOCK.results;
  const obj=res.filter(r=>r.total);
  const pct=obj.length?Math.round(obj.reduce((a,b)=>a+(b.right/b.total),0)/obj.length*100):100;
  S.mocks.push({id:MOCK.m.id,name:MOCK.m.name,date:todayISO(),pct});
  save();
  const summary=res;
  MOCK=null;
  render(`<div class="card gold" style="margin-top:16px"><div class="center"><div class="muted">نتيجة المحاكاة</div>
    <div class="score-big">${pct}%</div><div class="muted">${obj.length?'الأقسام الموضوعية':'أقسام إنتاج فقط'}</div></div></div>
  <div class="card">${summary.map(r=>`<div class="kv"><span>${esc(r.label)}</span><b>${r.total?r.right+'/'+r.total:(r.done?'تم':'—')}</b></div>`).join('')}</div>
  <div class="card"><b>ماذا بعد؟</b><div class="muted" style="margin-top:6px">راجع أخطاءك في صفحة «تقدّمي»، ثم أعد القسم الأضعف في نفس اليوم.</div>
    <div class="row"><button class="btn" onclick="location.hash='#/progress'">تقدّمي</button><button class="btn ghost" onclick="location.hash='#/mocks'">محاكاة أخرى</button></div></div>`);
}
function mockHeader(step){
  return `<div class="q-card" style="margin-top:16px;border-color:var(--gold-dim)">
    <div class="q-head"><span>${esc(step.label)}</span><span class="timer" id="mtm">${fmt(step.sec)}</span></div>
    <div class="muted" style="font-size:12px">القسم ${MOCK.step+1} من ${MOCK.m.steps.length} · لا تنقل الصفحة</div></div>`;
}
function startStepTimer(step,onEnd){
  const t=makeTimer(step.sec,l=>{const e=$('#mtm');if(e){e.textContent=fmt(l);e.classList.toggle('warn',l<=15);}},onEnd);
  MOCK.t=t;t.start();
}
function drawMockStep(){
  const m=MOCK.m;if(MOCK.step>=m.steps.length){endMock();return;}
  const step=m.steps[MOCK.step];
  const kind=step.kind;
  if(kind==='read-select')return mockReadSelect(step);
  if(kind==='fill-blanks')return mockFill(step);
  if(kind==='read-complete')return mockReadComplete(step);
  if(kind==='listen-type')return mockListen(step);
  if(kind==='int-reading')return mockPassageQuiz(step);
  if(kind==='int-listening')return mockListening(step);
  if(kind==='write-photo')return mockWrite(step);
  if(kind==='int-writing')return mockIntWriting(step);
  if(kind==='writing-sample')return mockWrite(step);
  return mockSpeak(step);
}
function nextStep(){if(MOCK.t)MOCK.t.stop();MOCK.step++;drawMockStep();}
function getItem(kind,ref){return D.drills[kind].find(x=>x.id===ref);}
function mockReadSelect(step){
  const set=getItem('read-select',step.ref);const wordsArr=set.words;
  render(mockHeader(step)+`<div class="card"><div class="muted">اضغط الكلمات الحقيقية فقط، ثم أرسل.</div>
    <div class="words">${wordsArr.map((w,i)=>`<button class="wbtn" data-i="${i}">${esc(w.w)}</button>`).join('')}</div>
    <div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  const sel=new Set();
  $$('.wbtn').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(sel.has(i)){sel.delete(i);b.classList.remove('sel');}else{sel.add(i);b.classList.add('sel');}});
  startStepTimer(step,()=>submit());
  function submit(){
    let right=0;wordsArr.forEach((w,i)=>{const picked=sel.has(i);if(picked===!!w.r)right++;else addMistake({kind:'Read and Select',q:w.w,your:picked?'حقيقية':'لم تختَر',correct:w.r?'حقيقية':'مزيفة'});});
    MOCK.results.push({label:step.label,right,total:wordsArr.length});
    nextStep();
  }
  $('#sub').onclick=submit;
}
function mockFill(step){
  const items=step.ref.map(id=>getItem('fill-blanks',id));
  render(mockHeader(step)+`<div class="card">${items.map((it,i)=>`<div style="padding:8px 0;border-bottom:1px dashed var(--line2)">
    <div class="sent" style="font-size:15px">${i+1}. ${esc(it.pre)}<span class="blank"><input data-i="${i}" autocomplete="off" spellcheck="false"><span class="fixed">${esc(it.post)}</span></span></div></div>`).join('')}
    <div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  startStepTimer(step,()=>submit());
  function submit(){
    const ins=$$('input[data-i]');let right=0;
    items.forEach((it,i)=>{const v=(ins[i].value||'').trim().toLowerCase();if(v===it.ans.toLowerCase())right++;else addMistake({kind:'Fill in the Blanks',q:it.pre+'…',your:v||'(فارغ)',correct:it.ans});});
    MOCK.results.push({label:step.label,right,total:items.length});nextStep();
  }
  $('#sub').onclick=submit;
}
function mockReadComplete(step){
  const refs=Array.isArray(step.ref)?step.ref:[step.ref];
  const items=refs.map(id=>getItem('read-complete',id));
  let html='';
  items.forEach((it,k)=>{
    const parts=parseRC(it.text);let bi=0;
    html+=`<div style="margin-bottom:14px"><b style="font-size:13px;color:var(--gold2)">${esc(it.title)}</b>
      <div class="passage" style="margin-top:6px">${parts.map(p=>p.blank?`<span class="blank"><span class="fixed">${esc(p.pre)}</span><input data-k="${k}" data-b="${bi++}" style="width:${Math.max(46,p.ans.length*13+16)}px" autocomplete="off" spellcheck="false"><span class="fixed">${esc(p.post)}</span></span>`:esc(p.t)).join('')}</div></div>`;
  });
  render(mockHeader(step)+`<div class="card">${html}<div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  startStepTimer(step,()=>submit());
  function submit(){
    let right=0,total=0;
    items.forEach((it,k)=>{const blanks=parseRC(it.text).filter(p=>p.blank);const ins=$$(`input[data-k="${k}"]`);
      blanks.forEach((b,j)=>{total++;const v=(ins[j].value||'').trim().toLowerCase();if(v===b.ans.toLowerCase())right++;else addMistake({kind:'Read and Complete',q:it.title,your:v||'(فارغ)',correct:b.ans});});});
    MOCK.results.push({label:step.label,right,total});nextStep();
  }
  $('#sub').onclick=submit;
}
function parseRC(text){
  const parts=[];const re=/\[\[([^|\]]*)\|([^|\]]*)\|([^\]]*)\]\]/g;let last=0,m;
  while((m=re.exec(text))){if(m.index>last)parts.push({t:text.slice(last,m.index)});parts.push({blank:true,pre:m[1],ans:m[2],post:m[3]});last=re.lastIndex;}
  if(last<text.length)parts.push({t:text.slice(last)});
  return parts;
}
function mockListen(step){
  const items=step.ref.map(id=>getItem('listen-type',id));
  render(mockHeader(step)+`<div class="card">${items.map((it,i)=>`<div style="padding:10px 0;border-bottom:1px dashed var(--line2)">
    <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:12.5px">${i+1}</b><button class="btn ghost sm" data-i="${i}" style="width:auto;padding:6px 10px">${ICON.play}</button></div>
    <textarea data-i="${i}" style="min-height:64px;margin-top:6px" placeholder="Type what you hear"></textarea></div>`).join('')}
    <div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  $$('button[data-i]').forEach(b=>b.onclick=()=>{const a=new Audio(audioPath('lt-'+items[+b.dataset.i].id));a.play().catch(()=>{});});
  startStepTimer(step,()=>submit());
  function submit(){
    let right=0,total=0;
    items.forEach((it,i)=>{const ta=$(`textarea[data-i="${i}"]`);const target=words(it.t),given=words(ta.value);let pool=given.slice(),hit=0;
      target.forEach(w=>{const k=pool.indexOf(w);if(k>=0){pool.splice(k,1);hit++;}});
      total+=target.length;right+=hit;
      if(hit/target.length<0.8)addMistake({kind:'Listen and Type',q:it.t,your:ta.value||'(فارغ)',correct:it.t});});
    MOCK.results.push({label:step.label,right,total});nextStep();
  }
  $('#sub').onclick=submit;
}
function mockPassageQuiz(step){
  const set=getItem('int-reading',step.ref);
  const items=set.items.filter(x=>x.type!=='highlight');
  render(mockHeader(step)+`<div class="card"><div class="passage">${set.sentences.map(s=>esc(s)).join(' ')}</div></div>
    <div class="card">${items.map((it,i)=>`<div style="padding:10px 0;border-bottom:1px dashed var(--line2)">
      <div class="sent" style="font-size:14px">${i+1}. ${esc(it.sentence||it.before||'اختر الفكرة/العنوان')}</div>
      ${it.options.map((o,j)=>`<button class="opt" data-i="${i}" data-j="${j}" style="font-size:13.5px">${esc(o)}</button>`).join('')}</div>`).join('')}
    <div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  const sel={};
  $$('.opt').forEach(b=>b.onclick=()=>{const i=b.dataset.i;$$(`.opt[data-i="${i}"]`).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel[i]=+b.dataset.j;});
  startStepTimer(step,()=>submit());
  function submit(){
    let right=0;items.forEach((it,i)=>{if(sel[i]===it.a)right++;else addMistake({kind:'Interactive Reading',q:(it.sentence||it.before||'سؤال'),your:it.options[sel[i]]||'—',correct:it.options[it.a]});});
    MOCK.results.push({label:step.label,right,total:items.length});nextStep();
  }
  $('#sub').onclick=submit;
}
function mockListening(step){
  const set=getItem('int-listening',step.ref);
  const items=set.items.filter(x=>x.type!=='summary');
  render(mockHeader(step)+`<div class="card"><b>السيناريو</b>
    <div class="row"><button class="btn gold" id="all">${ICON.play} تشغيل المحادثة</button></div>
    ${set.turns.map((t,i)=>`<div class="kv" style="display:block"><b style="font-size:12px;color:var(--gold2)">${esc(t.who)}</b><button class="btn ghost sm" data-i="${i}" style="width:auto;padding:5px 9px">${ICON.play}</button></div>`).join('')}</div>
    <div class="card">${items.map((it,i)=>`<div style="padding:10px 0;border-bottom:1px dashed var(--line2)">
      <div class="sent" style="font-size:14px;direction:ltr;text-align:left">${i+1}. ${esc(it.q)}</div>
      ${it.type==='complete'?`<input data-i="${i}" style="width:100%;margin-top:6px;padding:9px;border-radius:10px;border:1px solid var(--line2);background:rgba(0,0,0,.2);color:#fff;direction:ltr">`
        :it.options.map((o,j)=>`<button class="opt" data-i="${i}" data-j="${j}" style="font-size:13.5px">${esc(o)}</button>`).join('')}</div>`).join('')}
    <div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  const sel={};
  $$('.opt').forEach(b=>b.onclick=()=>{const i=b.dataset.i;$$(`.opt[data-i="${i}"]`).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel[i]=+b.dataset.j;});
  $$('button[data-i]').filter(b=>!b.classList.contains('opt')).forEach(b=>b.onclick=()=>{const a=new Audio(audioPath('il-'+set.id+'-'+b.dataset.i));a.play().catch(()=>{});});
  $('#all').onclick=()=>{let i=0;const step2=()=>{if(i>=set.turns.length)return;const a=new Audio(audioPath('il-'+set.id+'-'+i));a.play().catch(()=>{});i++;setTimeout(step2,2600);};step2();};
  startStepTimer(step,()=>submit());
  function submit(){
    let right=0;items.forEach((it,i)=>{if(it.type==='complete'){const v=norm($(`input[data-i="${i}"]`).value);if(it.answers.some(a=>norm(a)===v||v.includes(norm(a))))right++;else addMistake({kind:'Interactive Listening',q:it.q,your:v||'(فارغ)',correct:it.answers[0]});}
      else{if(sel[i]===it.a)right++;else addMistake({kind:'Interactive Listening',q:it.q,your:it.options[sel[i]]||'—',correct:it.options[it.a]});}});
    MOCK.results.push({label:step.label,right,total:items.length});nextStep();
  }
  $('#sub').onclick=submit;
}
function mockWrite(step){
  const refs=Array.isArray(step.ref)?step.ref:[step.ref];
  const items=refs.map(id=>getItem(step.kind,id));
  render(mockHeader(step)+`<div class="card">${items.map((it,i)=>`<div style="padding:10px 0;border-bottom:1px dashed var(--line2)">
    ${it.scene?`<div class="scene" style="margin-bottom:8px">${sceneSVG(it.scene)}</div>`:''}
    <div class="sent" style="font-size:14px;direction:ltr;text-align:left">${esc(it.prompt||it.p)}</div>
    <textarea data-i="${i}" style="min-height:100px;margin-top:8px" placeholder="Write here…"></textarea></div>`).join('')}
    <div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  startStepTimer(step,()=>submit());
  function submit(){MOCK.results.push({label:step.label,done:true});nextStep();}
  $('#sub').onclick=submit;
}
function mockIntWriting(step){
  const it=getItem('int-writing',step.ref);
  render(mockHeader(step)+`<div class="card"><div class="sent" style="font-size:14px">${esc(it.p1)}</div>
    <textarea id="a1" style="min-height:120px;margin-top:8px" placeholder="In my opinion…"></textarea>
    <div class="hr"></div><div class="sent" style="font-size:14px">${esc(it.p2)}</div>
    <textarea id="a2" style="min-height:100px;margin-top:8px" placeholder="In my first response I said…"></textarea>
    <div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  startStepTimer(step,()=>submit());
  function submit(){MOCK.results.push({label:step.label,done:true});nextStep();}
  $('#sub').onclick=submit;
}
function mockSpeak(step){
  let items;
  if(step.kind==='int-speaking'){const set=getItem('int-speaking',step.ref);items=set.qs.map(q=>({prompt:q.q}));}
  else{const refs=Array.isArray(step.ref)?step.ref:[step.ref];items=refs.map(id=>getItem(step.kind,id));}
  render(mockHeader(step)+`<div class="card">${items.map((it,i)=>`<div style="padding:10px 0;border-bottom:1px dashed var(--line2)">
    ${it.scene?`<div class="scene" style="margin-bottom:8px">${sceneSVG(it.scene)}</div>`:''}
    <div class="sent" style="font-size:14px;direction:ltr;text-align:left">${esc(it.prompt||it.p)}</div>
    ${recBlock('r'+i)}</div>`).join('')}
    <div class="row"><button class="btn" id="sub">أرسل القسم</button></div></div>`);
  items.forEach((it,i)=>{
    const btn=$(`#r${i}-btn`),tm=$(`#r${i}-tm`);let t=null;
    btn.onclick=()=>{Rec.start(url=>{$(`#r${i}-out`).innerHTML=`<audio controls src="${url}"></audio>`;btn.textContent='أعد';},()=>toast('لا يوجد ميكروفون'));btn.innerHTML='■ أوقف';
      t=makeTimer(90,l=>{tm.textContent=fmt(l);},()=>Rec.stop());t.start();};
  });
  startStepTimer(step,()=>submit());
  function submit(){MOCK.results.push({label:step.label,done:true});nextStep();}
  $('#sub').onclick=submit;
}
