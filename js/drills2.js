/* Drill engines part 2: int-reading, int-listening, write-photo, int-writing */
function drillIntReading(){
  const sets=D.drills['int-reading'];let si=0;
  function start(k){
    si=k;const set=sets[k];let ii=0;const res=[];let picked=null;
    function draw(){
      const it=set.items[ii];
      let body='';
      if(it.type==='choose'){
        body=`<div class="q-card"><div class="q-head"><span>أكمل الجملة بالكلمة الصحيحة</span><span class="muted">${escN((ii+1)+"/"+set.items.length)}</span></div>
          <div class="sent" style="direction:ltr;text-align:left">${esc(it.sentence)}</div>
          ${it.options.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>`;
      } else if(it.type==='sentence'){
        body=`<div class="q-card"><div class="q-head"><span>اختر الجملة التي تكمل النص</span><span class="muted">${escN((ii+1)+"/"+set.items.length)}</span></div>
          <div class="muted" style="direction:ltr;text-align:left">… ${esc(it.before)} <b style="color:var(--gold2)">[ ؟ ]</b> ${esc(it.after)} …</div>
          ${it.options.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>`;
      } else if(it.type==='highlight'){
        body=`<div class="q-card"><div class="q-head"><span>ظلّل الجواب داخل النص</span><span class="muted">${escN((ii+1)+"/"+set.items.length)}</span></div>
          <div class="sent" style="margin-bottom:10px">${esc(it.q)}</div>
          <div class="passage" id="pass">${set.sentences.map((s,j)=>`<span class="sent" data-j="${j}">${esc(s)} </span>`).join('')}</div></div>`;
      } else {
        const q=it.type==='idea'?'اختر الفكرة الموجودة في النص':'اختر أفضل عنوان للنص';
        body=`<div class="q-card"><div class="q-head"><span>${q}</span><span class="muted">${escN((ii+1)+"/"+set.items.length)}</span></div>
          ${it.options.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>`;
      }
      render(drillHeader('int-reading','القراءة التفاعلية',set.title)+`
      <div class="card"><div class="passage scrolly">${set.sentences.map(s=>esc(s)).join(' ')}</div><div class="muted" style="font-size:11px;margin-top:6px">النص كامل — مرّر للأسفل</div></div>
      ${body}
      <div id="fb"></div>
      <div class="row"><button class="btn" id="sub" disabled>تحقق</button></div>`);
      picked=null;
      $$('.opt').forEach(b=>b.onclick=()=>{$$('.opt').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');picked=+b.dataset.j;$('#sub').disabled=false;});
      if(it.type==='highlight'){
        $$('#pass .sent').forEach(s=>s.onclick=()=>{$$('#pass .sent').forEach(x=>x.classList.remove('hl'));s.classList.add('hl');picked=+s.dataset.j;$('#sub').disabled=false;});
      }
      $('#sub').onclick=()=>{
        if(picked==null)return;
        const correct=it.type==='highlight'?it.a_s:it.a;
        const ok=picked===correct;
        res.push(ok);
        if(!ok)addMistake({kind:'Interactive Reading',q:it.type==='highlight'?it.q:(it.sentence||it.before||'سؤال'),your:(it.options||set.sentences)[picked],correct:(it.options||set.sentences)[correct]});
        if(it.options){$$('.opt').forEach(b=>{b.disabled=true;if(+b.dataset.j===correct)b.classList.add('right');else if(+b.dataset.j===picked)b.classList.add('wrong');});}
        if(it.type==='highlight'){$$('#pass .sent').forEach(s=>{if(+s.dataset.j===correct)s.classList.add('hl');});}
        $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}">${ok?'صحيح ✓':'غير صحيح'}<div class="muted" style="margin-top:4px">${esc(it.why||'')}</div></div>
        <div class="row"><button class="btn" id="nx">${ii+1<set.items.length?'السؤال التالي':'النتيجة'}</button></div>`;
        $('#nx').onclick=()=>{ii++;if(ii<set.items.length)draw();else finish();};
        $('#sub').disabled=true;
      };
    }
    function finish(){
      const right=res.filter(Boolean).length;
      markDone('int-reading',right,res.length);
      render(drillHeader('int-reading','النتيجة',set.title)+`
      <div class="card center"><div class="score-big">${Math.round(right/res.length*100)}%</div><div class="muted">${right} من ${res.length}</div></div>
      <div class="card"><div class="muted">القاعدة: اقرأ القطعة مرة واحدة، ثم لكل سؤال جملة واحدة فقط. التظليل الزائد يُحسب خطأ.</div></div>
      <div class="row"><button class="btn" id="nx">${si+1<sets.length?'المجموعة التالية':'رجوع'}</button></div>`);
      $('#nx').onclick=()=>{if(si+1<sets.length)start(si+1);else location.hash='#/tasks';};
    }
    draw();
  }
  start(0);
}

function drillIntListening(){
  const sets=D.drills['int-listening'];let si=0;
  function start(k){
    si=k;const set=sets[k];let ii=0;const res=[];
    function scenarioView(){
      render(drillHeader('int-listening','الاستماع التفاعلي',set.title)+`
      <div class="card"><b>السيناريو</b><div class="muted" style="margin-top:4px">استمع لكل سطر، ويمكنك الإعادة كما تشاء. بعدها ستجيب أسئلة الإكمال، ثم تختار الردود، ثم تكتب ملخصًا.</div>
        <div class="row"><button class="btn gold" id="playall">${ICON.play} تشغيل المحادثة كاملة</button></div>
      </div>
      <div class="card" id="turns">${set.turns.map((t,i)=>`<div class="kv" style="display:block">
        <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px;color:var(--gold2)">${esc(t.who)}</b>
        <button class="btn ghost sm" data-i="${i}" style="width:auto;padding:6px 10px">${ICON.play}</button></div>
        <div class="muted" style="font-size:12.5px" id="tx-${i}">اضغط للتشغيل ثم اقرأ السطر</div></div>`).join('')}</div>
      <div class="row"><button class="btn" id="go">إلى الأسئلة</button></div>`);
      const play=i=>{const a=new Audio(audioPath('il-'+set.id+'-'+i));a.play().catch(()=>toast('تعذر التشغيل'));
        const tx=$('#tx-'+i);if(tx)tx.textContent=set.turns[i].t;};
      $$('#turns button').forEach(b=>b.onclick=()=>play(+b.dataset.i));
      $('#playall').onclick=()=>{let i=0;const step=()=>{if(i>=set.turns.length)return;play(i);i++;setTimeout(step,2600);};step();};
      $('#go').onclick=()=>{ii=0;drawItem();};
    }
    function drawItem(){
      if(ii>=set.items.length){finish();return;}
      const it=set.items[ii];
      if(it.type==='complete'){
        render(drillHeader('int-listening','أكمل الجملة',set.title)+`
        <div class="q-card"><div class="q-head"><span>${escN((ii+1)+"/"+set.items.length)}</span><span class="muted">إجابة قصيرة</span></div>
          <div class="sent" style="direction:ltr;text-align:left">${esc(it.q)}</div>
          <input id="ans" type="text" style="width:100%;margin-top:12px;padding:12px;border-radius:12px;border:1px solid var(--line2);background:rgba(0,0,0,.22);color:#fff;font-size:15px;direction:ltr">
        </div>
        <div id="fb"></div>
        <div class="row"><button class="btn" id="sub">تحقق</button></div>`);
        $('#ans').focus();
        $('#sub').onclick=()=>{
          const v=norm($('#ans').value);
          const ok=it.answers.some(a=>norm(a)===v||v.includes(norm(a)));
          res.push(ok);
          if(!ok)addMistake({kind:'Interactive Listening',q:it.q,your:$('#ans').value||'(فارغ)',correct:it.answers[0]});
          $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}">${ok?'صحيح ✓':'الصحيح: <b>'+esc(it.answers[0])+'</b>'}<div class="muted" style="margin-top:4px">${esc(it.why)}</div></div>
          <div class="row"><button class="btn" id="nx">التالي</button></div>`;
          $('#nx').onclick=()=>{ii++;drawItem();};
          $('#sub').disabled=true;
        };
      } else if(it.type==='respond'){
        render(drillHeader('int-listening','اختر أفضل رد',set.title)+`
        <div class="q-card"><div class="q-head"><span>${escN((ii+1)+"/"+set.items.length)}</span><span class="muted">يُسمع مرة واحدة</span></div>
          <button class="btn gold" id="play">${ICON.play} اسمع السؤال</button>
          <div class="muted" style="margin-top:10px;direction:ltr;text-align:left" id="qt">—</div>
          ${it.options.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}
        </div><div id="fb"></div>`);
        let picked=null;
        $('#play').onclick=()=>{const a=new Audio(audioPath('il-'+set.id+'-'+ii));a.play().catch(()=>toast('تعذر التشغيل'));$('#qt').textContent=it.q;};
        $$('.opt').forEach(b=>b.onclick=()=>{
          picked=+b.dataset.j;const ok=picked===it.a;res.push(ok);
          if(!ok)addMistake({kind:'Interactive Listening',q:it.q,your:it.options[picked],correct:it.options[it.a]});
          $$('.opt').forEach(x=>{x.disabled=true;if(+x.dataset.j===it.a)x.classList.add('right');else if(+x.dataset.j===picked)x.classList.add('wrong');});
          $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}">${ok?'صحيح ✓':'الرد الأفضل: '+esc(it.options[it.a])}<div class="muted" style="margin-top:4px">${esc(it.why)}</div></div>
          <div class="row"><button class="btn" id="nx">التالي</button></div>`;
          $('#nx').onclick=()=>{ii++;drawItem();};
        });
      } else {
        render(drillHeader('int-listening','اكتب الملخص','1:15 دقيقة')+`
        <div class="q-card"><div class="q-head"><span>الملخص</span><span class="timer" id="tm">1:15</span></div>
          <div class="muted" style="margin-bottom:8px">اكتب فقرة كاملة: من تحدث، عن ماذا، وما النتيجة. لا نقاطًا.</div>
          <textarea id="ta" placeholder="The conversation was between…"></textarea>
          <div class="wc" id="wc">0 كلمة</div>
        </div>
        <div class="row"><button class="btn" id="sub">أرسل</button></div><div id="fb"></div>`);
        const ta=$('#ta');ta.focus();
        ta.addEventListener('input',()=>{$('#wc').textContent=words(ta.value).length+' كلمة';});
        const t=makeTimer(75,l=>{const e=$('#tm');if(e){e.textContent=fmt(l);e.classList.toggle('warn',l<=15);}},()=>submit());
        t.start();
        function submit(){
          t.stop();const n=words(ta.value).length;const ok=n>=25;res.push(ok);
          if(!ok)addMistake({kind:'Summarize the Conversation',q:set.title,your:n+' كلمة',correct:'25 كلمة على الأقل'});
          $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}">${ok?'ملخص جيد':'أضف تفاصيل أكثر'} — ${n} كلمة
            <div style="margin-top:10px"><b style="font-size:13px">نموذج</b><div class="model" style="margin-top:6px">${esc(it.model)}</div></div>
            <ul class="checklist" style="margin-top:10px">${it.checklist.map(c=>`<li><input type="checkbox"><span>${esc(c)}</span></li>`).join('')}</ul></div>
          <div class="row"><button class="btn" id="nx">النتيجة</button></div>`;
          $('#nx').onclick=()=>{ii++;finish();};
        }
        $('#sub').onclick=submit;
        window.__cleanup=()=>t.stop();
      }
    }
    function finish(){
      const right=res.filter(Boolean).length;
      markDone('int-listening',right,res.length||1);
      render(drillHeader('int-listening','النتيجة',set.title)+`
      <div class="card center"><div class="score-big">${Math.round(right/Math.max(1,res.length)*100)}%</div><div class="muted">${right} من ${res.length}</div></div>
      <div class="card"><div class="muted">الملخص الجيد يجيب: من؟ عن ماذا؟ ما النتيجة؟ — ثلاث جمل تكفي.</div></div>
      <div class="row"><button class="btn" id="nx">${si+1<sets.length?'السيناريو التالي':'رجوع'}</button></div>`);
      $('#nx').onclick=()=>{if(si+1<sets.length)start(si+1);else location.hash='#/tasks';};
    }
    scenarioView();
  }
  start(0);
}

function drillWritePhoto(){
  const items=D.drills['write-photo'];let i=0;
  function draw(){
    const it=items[i];
    render(drillHeader('write-photo','اكتب عن الصورة','دقيقة واحدة')+`
    <div class="q-card"><div class="q-head"><span>${escN((i+1)+"/"+items.length)}</span><span class="timer" id="tm">1:00</span></div>
      <div class="scene">${sceneSVG(it.scene)}</div>
      <div class="muted" style="margin-top:8px">${esc(it.prompt)}</div>
      <textarea id="ta" style="margin-top:10px" placeholder="This picture shows…"></textarea>
      <div class="wc" id="wc">0 كلمة</div>
      <div class="row"><button class="btn" id="sub">أرسل</button></div>
    </div><div id="fb"></div>`);
    const ta=$('#ta');ta.focus();
    ta.addEventListener('input',()=>{$('#wc').textContent=words(ta.value).length+' كلمة';});
    const t=makeTimer(60,l=>{const e=$('#tm');if(e){e.textContent=fmt(l);e.classList.toggle('warn',l<=15);}},()=>submit());
    t.start();
    let done=false;
    function submit(){
      if(done)return;done=true;t.stop();
      const n=words(ta.value).length;
      markDone('write-photo',Math.min(100,n>=50?100:Math.round(n/50*100)),100);
      $('#fb').innerHTML=`<div class="card"><b>نموذج إجابة (${n} كلمة عندك)</b><div class="model" style="margin-top:8px">${esc(it.model)}</div>
        <ul class="checklist" style="margin-top:10px">${it.check.map(c=>`<li><input type="checkbox"><span>${esc(c)}</span></li>`).join('')}</ul>
        <div class="muted" style="margin-top:8px">أعد كتابة صورتك مرة أخرى بعد قراءة النموذج: ستحتاج 40 ثانية فقط.</div>
        <div class="row"><button class="btn" id="nx">${i+1<items.length?'الصورة التالية':'رجوع'}</button></div></div>`;
      $('#nx').onclick=()=>{i++;if(i<items.length)draw();else location.hash='#/tasks';};
    }
    $('#sub').onclick=submit;
    window.__cleanup=()=>t.stop();
  }
  draw();
}

function drillIntWriting(){
  const items=D.drills['int-writing'];let i=0;
  function step1(){
    const it=items[i];
    render(drillHeader('int-writing','الكتابة التفاعلية · الخطوة 1','5 دقائق')+`
    <div class="q-card"><div class="q-head"><span>${escN((i+1)+"/"+items.length)}</span><span class="timer" id="tm">5:00</span></div>
      <div class="sent">${esc(it.p1)}</div>
      <textarea id="ta" style="margin-top:10px;min-height:180px" placeholder="In my opinion…"></textarea>
      <div class="wc" id="wc">0 كلمة</div>
      <div class="row"><button class="btn" id="sub">إلى الخطوة 2</button></div>
    </div>`);
    const ta=$('#ta');ta.focus();
    ta.addEventListener('input',()=>{$('#wc').textContent=words(ta.value).length+' كلمة';});
    const t=makeTimer(300,l=>{const e=$('#tm');if(e){e.textContent=fmt(l);e.classList.toggle('warn',l<=30);}},()=>step2());
    t.start();window.__cleanup=()=>t.stop();
    $('#sub').onclick=()=>{t.stop();step2();};
  }
  function step2(){
    const it=items[i];const first=$('#ta')?$('#ta').value:'';
    render(drillHeader('int-writing','الكتابة التفاعلية · الخطوة 2','3 دقائق')+`
    <div class="card"><b>ردّك الأول</b><div class="model" style="margin-top:6px;max-height:120px;overflow:auto">${esc(first||'—')}</div></div>
    <div class="q-card"><div class="q-head"><span>سؤال المتابعة</span><span class="timer" id="tm">3:00</span></div>
      <div class="sent">${esc(it.p2)}</div>
      <textarea id="ta2" style="margin-top:10px;min-height:140px" placeholder="In my first response I said…"></textarea>
      <div class="wc" id="wc2">0 كلمة</div>
      <div class="row"><button class="btn" id="sub">أرسل</button></div>
    </div><div id="fb"></div>`);
    const ta=$('#ta2');ta.focus();
    ta.addEventListener('input',()=>{$('#wc2').textContent=words(ta.value).length+' كلمة';});
    const t=makeTimer(180,l=>{const e=$('#tm');if(e){e.textContent=fmt(l);e.classList.toggle('warn',l<=20);}},()=>submit());
    t.start();
    function submit(){
      t.stop();const n1=words(first).length,n2=words(ta.value).length;
      const score=Math.min(100,Math.round((Math.min(n1,150)/150*60)+(Math.min(n2,80)/80*40)));
      markDone('int-writing',score,100);
      $('#fb').innerHTML=`<div class="card"><b>نموذج الخطوة 1</b><div class="model" style="margin-top:6px">${esc(it.p1_model)}</div>
        <b style="display:block;margin-top:12px">نموذج الخطوة 2</b><div class="model" style="margin-top:6px">${esc(it.p2_model)}</div>
        <div class="muted" style="margin-top:10px">كلماتك: ${n1} + ${n2}. المطلوب تقريبًا: 120–180 ثم 60–90.</div>
        <div class="row"><button class="btn" id="nx">${i+1<items.length?'الموضوع التالي':'رجوع'}</button></div></div>`;
      $('#nx').onclick=()=>{i++;if(i<items.length)step1();else location.hash='#/tasks';};
    }
    $('#sub').onclick=submit;
    window.__cleanup=()=>t.stop();
  }
  step1();
}
