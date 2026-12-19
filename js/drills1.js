/* Drill engines part 1: read-select, fill-blanks, read-complete, listen-type */
function drillHeader(kind,title,extra){
  return `<div style="display:flex;align-items:center;gap:10px;margin-top:14px">
    <button class="btn ghost sm" onclick="location.hash='#/task/${kind}'" style="width:auto">→</button>
    <div style="flex:1"><b style="font-size:16px">${esc(title)}</b><div class="muted" style="font-size:12px">${esc(extra||'')}</div></div>
  </div>`;
}
function norm(s){return String(s||'').toLowerCase().replace(/[.,!?;:"'’“”()\-]/g,' ').replace(/\s+/g,' ').trim();}
function words(s){return norm(s).split(' ').filter(Boolean);}
function levensh(a,b){
  const m=a.length,n=b.length;if(!m)return n;if(!n)return m;
  let prev=Array.from({length:n+1},(_,i)=>i),cur=new Array(n+1);
  for(let i=1;i<=m;i++){cur[0]=i;for(let j=1;j<=n;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));}[prev,cur]=[cur,prev];}
  return prev[n];
}
function nearestReal(w,set){let best=null,bd=99;set.forEach(x=>{if(!x.r)return;const d=levensh(w,x.w);if(d<bd){bd=d;best=x.w;}});return bd<=4?best:null;}

/* ---------- READ AND SELECT ---------- */
function drillReadSelect(){
  const sets=D.drills['read-select'];
  let si=0;
  function start(i){
    si=i;const set=sets[i];const list=set.words.slice();
    let idx=0,answers=[],timer=null;
    const total=set.words.length;
    function draw(){
      const w=list[idx];
      render(drillHeader('read-select','اقرأ واختَر',set.title)+`
      <div class="q-card">
        <div class="q-head"><span>${escN((idx+1)+" / "+total)}</span><span class="timer" id="tm">0:05</span></div>
        <div class="bigword">${esc(w.w)}</div>
        <div class="yn">
          <button class="yes" id="yes">نعم، كلمة حقيقية</button>
          <button class="no" id="no">لا، مزيفة</button>
        </div>
      </div>
      <div class="card"><div class="muted">خمس ثوانٍ فقط. الشك = لا. لا تترك كلمة بلا جواب.</div></div>`);
      const t=makeTimer(5,l=>{const e=$('#tm');if(e){e.textContent='0:'+String(Math.max(0,l)).padStart(2,'0');e.classList.toggle('warn',l<=2);}},()=>answer(null));
      timer=t;t.start();
      const answer=v=>{
        if(timer){timer.stop();timer=null;}
        answers.push({w:w.w,real:!!w.r,gave:v});
        idx++;
        if(idx<total)draw();else finish();
      };
      $('#yes').onclick=()=>answer(true);
      $('#no').onclick=()=>answer(false);
      window.__cleanup=()=>{if(timer)timer.stop();};
    }
    function finish(){
      const right=answers.filter(a=>a.gave===a.real).length;
      answers.forEach(a=>{if(a.gave!==a.real)addMistake({kind:'Read and Select',q:a.w,your:a.gave===null?'بلا جواب':(a.gave?'حقيقية':'مزيفة'),correct:a.real?'حقيقية':'مزيفة'});});
      markDone('read-select',right,total);
      render(drillHeader('read-select','النتيجة',set.title)+`
      <div class="card center"><div class="score-big">${Math.round(right/total*100)}%</div><div class="muted">${right} من ${total}</div></div>
      <div class="card">${answers.map(a=>`<div class="kv"><span style="direction:ltr;font-weight:600">${esc(a.w)}</span>
        <b style="color:${a.gave===a.real?'#8fe6c4':'#f3b6b6'}">${a.real?'حقيقية':'مزيفة'}${a.gave===a.real?' ✓':' ✕'}</b></div>
        ${(!a.real&&nearestReal(a.w,set.words))?`<div class="muted" style="font-size:12px;margin-bottom:6px">الصحيح: <span class="ltr">${esc(nearestReal(a.w,set.words))}</span></div>`:''}`).join('')}</div>
      <div class="row"><button class="btn" id="again">أعد المجموعة</button><button class="btn ghost" id="nextset">${si+1<sets.length?'المجموعة التالية':'رجوع'}</button></div>`);
      $('#again').onclick=()=>start(si);
      $('#nextset').onclick=()=>{if(si+1<sets.length)start(si+1);else location.hash='#/tasks';};
    }
    draw();
  }
  start(0);
}

/* ---------- FILL IN THE BLANKS ---------- */
function drillFillBlanks(){
  const items=D.drills['fill-blanks'];let i=0;const res=[];
  function draw(){
    const it=items[i];
    render(drillHeader('fill-blanks','أكمل الكلمة الناقصة','20 ثانية لكل جملة')+`
    <div class="q-card">
      <div class="q-head"><span>${escN((i+1)+" / "+items.length)}</span><span class="timer" id="tm">0:20</span></div>
      <div class="sent">${esc(it.pre)}<span class="blank"><input id="in" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="14"><span class="fixed">${esc(it.post)}</span></span></div>
      <div class="row"><button class="btn" id="sub">تحقق</button></div>
      <div id="fb"></div>
    </div>`);
    const inp=$('#in');inp.focus();
    let done=false;
    const t=makeTimer(20,l=>{const e=$('#tm');if(e){e.textContent='0:'+String(Math.max(0,l)).padStart(2,'0');e.classList.toggle('warn',l<=5);}},()=>submit(true));
    t.start();
    function submit(timeout){
      if(done)return;done=true;t.stop();
      const val=(inp.value||'').trim().toLowerCase();
      const ok=val===it.ans.toLowerCase();
      const full=it.pre+it.ans+it.post;
      res.push({q:it.pre+'___'+it.post,your:val,correct:it.ans,ok});
      if(!ok)addMistake({kind:'Fill in the Blanks',q:it.pre+'…',your:val||'(فارغ)',correct:it.ans});
      inp.disabled=true;
      $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}">${ok?'صحيح ✓':'الصحيح: <b class="ltr">'+esc(it.ans)+'</b>'}<div class="muted" style="margin-top:4px">${esc(it.ar)}</div><div class="muted" style="margin-top:2px">الجملة: <span class="ltr">${esc(full)}</span></div></div>
      <div class="row"><button class="btn" id="nx">${i+1<items.length?'التالي':'النتيجة'}</button></div>`;
      $('#nx').onclick=()=>{i++;if(i<items.length)draw();else finish();};
    }
    $('#sub').onclick=()=>submit(false);
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')submit(false);});
    window.__cleanup=()=>t.stop();
  }
  function finish(){
    const right=res.filter(r=>r.ok).length;
    markDone('fill-blanks',right,items.length);
    render(drillHeader('fill-blanks','النتيجة','')+`
    <div class="card center"><div class="score-big">${Math.round(right/items.length*100)}%</div><div class="muted">${right} من ${items.length}</div></div>
    <div class="card">${res.map(r=>`<div class="kv"><span style="direction:ltr">${esc(r.correct)}</span><b style="color:${r.ok?'#8fe6c4':'#f3b6b6'}">${r.ok?'✓':'✕ '+esc(r.your||'—')}</b></div>`).join('')}</div>
    <div class="row"><button class="btn" onclick="location.hash='#/drill/fill-blanks';location.reload()">أعد التمرين</button><button class="btn ghost" onclick="location.hash='#/tasks'">رجوع</button></div>`);
  }
  draw();
}

/* ---------- READ AND COMPLETE ---------- */
function drillReadComplete(){
  const items=D.drills['read-complete'];let i=0;
  function parse(text){
    const parts=[];const re=/\[\[([^|\]]*)\|([^|\]]*)\|([^\]]*)\]\]/g;let last=0,m;
    while((m=re.exec(text))){if(m.index>last)parts.push({t:text.slice(last,m.index)});parts.push({blank:true,pre:m[1],ans:m[2],post:m[3]});last=re.lastIndex;}
    if(last<text.length)parts.push({t:text.slice(last)});
    return parts;
  }
  function draw(){
    const it=items[i];const parts=parse(it.text);let bi=0;
    const html=parts.map(p=>p.blank?`<span class="blank"><span class="fixed">${esc(p.pre)}</span><input data-b="${bi++}" data-w="${p.ans.length}" style="width:${Math.max(46,p.ans.length*13+16)}px" autocomplete="off" spellcheck="false" maxlength="12"><span class="fixed">${esc(p.post)}</span></span>`:esc(p.t)).join('');
    render(drillHeader('read-complete','أكمل النص',it.title)+`
    <div class="q-card"><div class="q-head"><span>${escN((i+1)+" / "+items.length)}</span><span class="timer" id="tm">3:00</span></div>
      <div class="passage">${html}</div>
      <div class="row"><button class="btn" id="sub">أرسل</button></div>
    </div>`);
    const inputs=$$('.q-card input');
    const t=makeTimer(180,l=>{const e=$('#tm');if(e){e.textContent=fmt(l);e.classList.toggle('warn',l<=20);}},()=>submit());
    t.start();
    function submit(){
      t.stop();
      const blanks=parts.filter(p=>p.blank);let right=0;
      blanks.forEach((b,k)=>{const v=(inputs[k].value||'').trim().toLowerCase();const ok=v===b.ans.toLowerCase();if(ok)right++;else addMistake({kind:'Read and Complete',q:it.title,your:v||'(فارغ)',correct:b.ans});});
      markDone('read-complete',right,blanks.length);
      render(drillHeader('read-complete','النتيجة',it.title)+`
      <div class="card center"><div class="score-big">${Math.round(right/blanks.length*100)}%</div><div class="muted">${right} من ${blanks.length}</div></div>
      <div class="card"><b>النص كاملًا</b><div class="passage" style="margin-top:8px">${parts.map(p=>p.blank?`<b style="color:#8fe6c4">${esc(p.pre+p.ans+p.post)}</b>`:esc(p.t)).join('')}</div></div>
      <div class="row"><button class="btn" id="nx">${i+1<items.length?'القطعة التالية':'رجوع'}</button></div>`);
      $('#nx').onclick=()=>{i++;if(i<items.length)draw();else location.hash='#/tasks';};
    }
    $('#sub').onclick=submit;
    window.__cleanup=()=>t.stop();
  }
  draw();
}

/* ---------- LISTEN AND TYPE ---------- */
function drillListenType(){
  const items=D.drills['listen-type'];let i=0;const res=[];
  function draw(){
    const it=items[i];let plays=0;
    render(drillHeader('listen-type','اسمع واكتب','ثلاث مرات سماع · دقيقة واحدة')+`
    <div class="q-card">
      <div class="q-head"><span>${escN((i+1)+" / "+items.length)}</span><span class="timer" id="tm">1:00</span></div>
      <button class="btn gold" id="play" style="margin-bottom:12px">${ICON.play} تشغيل الجملة <span class="ltr" style="opacity:.7;font-size:12px">(0/3)</span></button>
      <textarea id="ta" placeholder="اكتب ما تسمعه هنا…"></textarea>
      <div class="row"><button class="btn" id="sub">أرسل</button></div>
      <div id="fb"></div>
    </div>`);
    const audio=new Audio(audioPath('lt-'+it.id));
    const btn=$('#play');
    btn.onclick=()=>{if(plays>=3){toast('انتهت مرات السماع الثلاث');return;}plays++;audio.currentTime=0;audio.play().catch(()=>toast('تعذر التشغيل'));btn.innerHTML=`${ICON.play} تشغيل الجملة <span class="ltr" style="opacity:.7;font-size:12px">(${plays}/3)</span>`;};
    const ta=$('#ta');ta.focus();
    const t=makeTimer(60,l=>{const e=$('#tm');if(e){e.textContent=fmt(l);e.classList.toggle('warn',l<=10);}},()=>submit());
    t.start();
    let done=false;
    function submit(){
      if(done)return;done=true;t.stop();audio.pause();
      const target=words(it.t),given=words(ta.value);
      let pool=given.slice(),hit=0;const marks=target.map(w=>{const k=pool.indexOf(w);if(k>=0){pool.splice(k,1);hit++;return {w,ok:true};}return {w,ok:false};});
      const extra=pool;
      const pct=Math.round(hit/target.length*100);
      const ok=pct>=80;
      res.push({ok,pct,target:it.t});
      if(!ok)addMistake({kind:'Listen and Type',q:it.t,your:ta.value||'(فارغ)',correct:it.t});
      ta.disabled=true;
      $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}">${pct}% من الكلمات الصحيحة
        <div class="diff" style="margin-top:8px">${marks.map(m=>m.ok?`<span class="ok">${esc(m.w)}</span>`:`<span class="miss">${esc(m.w)}</span>`).join(' ')}${extra.length?` <span class="extra">(+ ${esc(extra.join(' '))})</span>`:''}</div>
        <div class="muted" style="margin-top:8px">${esc(it.ar)}</div></div>
      <div class="row"><button class="btn" id="nx">${i+1<items.length?'التالي':'النتيجة'}</button></div>`;
      $('#nx').onclick=()=>{i++;if(i<items.length)draw();else finish();};
    }
    $('#sub').onclick=submit;
    window.__cleanup=()=>{t.stop();audio.pause();};
  }
  function finish(){
    const avg=Math.round(res.reduce((a,b)=>a+b.pct,0)/res.length);
    markDone('listen-type',avg,100);
    render(drillHeader('listen-type','النتيجة','')+`
    <div class="card center"><div class="score-big">${avg}%</div><div class="muted">متوسط دقة الكلمات</div></div>
    <div class="card">${res.map((r,k)=>`<div class="kv"><span style="font-size:12px;direction:ltr">${esc(r.target)}</span><b style="color:${r.ok?'#8fe6c4':'#f3b6b6'}">${r.pct}%</b></div>`).join('')}</div>
    <div class="row"><button class="btn" onclick="location.hash='#/drill/listen-type';location.reload()">أعد التمرين</button><button class="btn ghost" onclick="location.hash='#/tasks'">رجوع</button></div>`);
  }
  draw();
}
