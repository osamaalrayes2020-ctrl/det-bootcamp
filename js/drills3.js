/* Drill engines part 3: speaking drills + writing sample */
const Rec={
  stream:null,rec:null,chunks:[],url:null,
  async start(onStop,onFail){
    try{
      if(!this.stream)this.stream=await navigator.mediaDevices.getUserMedia({audio:true});
      this.chunks=[];this.rec=new MediaRecorder(this.stream);
      this.rec.ondataavailable=e=>{if(e.data.size)this.chunks.push(e.data);};
      this.rec.onstop=()=>{const b=new Blob(this.chunks,{type:this.rec.mimeType||'audio/webm'});this.url=URL.createObjectURL(b);onStop&&onStop(this.url);};
      this.rec.start();
      return true;
    }catch(e){onFail&&onFail(e);return false;}
  },
  stop(){if(this.rec&&this.rec.state!=='inactive')this.rec.stop();},
  release(){if(this.stream){this.stream.getTracks().forEach(t=>t.stop());this.stream=null;}}
};
function recBlock(id){return `<div class="rec"><span class="dot" style="display:none"></span><button class="btn gold" id="${id}-btn" style="width:auto;padding:12px 20px">${ICON.play} ابدأ التسجيل</button><span class="timer" id="${id}-tm"></span></div><div id="${id}-out"></div>`;}

function drillSpeakPhoto(){
  const items=D.drills['speak-photo'];let i=0;
  function draw(){
    const it=items[i];let phase='prep';let t=null;
    render(drillHeader('speak-photo','تحدث عن الصورة','20 ثانية تحضير + 90 ثانية')+`
    <div class="q-card"><div class="q-head"><span>${escN((i+1)+"/"+items.length)}</span><span class="timer" id="tm">0:20</span></div>
      <div class="scene">${sceneSVG(it.scene)}</div>
      <div class="muted" style="margin-top:8px">${esc(it.prompt)}</div>
      <div id="recwrap">${recBlock('r')}</div>
    </div>
    <div class="card"><b>خطتك في 20 ثانية</b><div class="muted" style="margin-top:4px">SPACE: المكان، الأشخاص، الأفعال، الألوان والتفاصيل، جملة تخمين.</div>
      <div class="row"><button class="btn ghost" id="modelbtn">اسمع نموذج الإجابة</button></div></div>`);
    const btn=$('#r-btn'),tm=$('#r-tm');
    t=makeTimer(20,l=>{tm.textContent='تحضير '+fmt(l);if(l<=0){phase='rec';startRec();}},()=>{});
    t.start();
    function startRec(){
      t.stop();
      Rec.start(url=>{
        $('#r-out').innerHTML=`<audio controls src="${url}"></audio>
          <div class="fb ok" style="margin-top:8px">سجّلت ${fmt(90-0)}. اسمع نفسك: هل وصفت 5 عناصر؟ هل صمتت أكثر من ثانيتين؟</div>`;
        btn.textContent='أعد التسجيل';
      },()=>{toast('لا يوجد وصول للميكروفون — استخدم المؤقت وتحدث بصوت عالٍ');});
      btn.innerHTML='■ أوقف التسجيل';btn.classList.remove('gold');
      let left=90;tm.textContent='تسجيل '+fmt(left);tm.classList.remove('warn');
      t=makeTimer(90,l=>{tm.textContent='تسجيل '+fmt(l);tm.classList.toggle('warn',l<=10);},()=>{Rec.stop();markDone('speak-photo',1,1);btn.textContent='أعد التسجيل';});
      t.start();
      btn.onclick=()=>{t.stop();Rec.stop();markDone('speak-photo',1,1);btn.textContent='أعد التسجيل';btn.onclick=()=>draw();};
    }
    btn.onclick=()=>{if(phase==='prep'){toast('انتظر انتهاء التحضير…');return;}startRec();};
    $('#modelbtn').onclick=()=>speakModel(it.model);
    window.__cleanup=()=>{if(t)t.stop();Rec.stop();};
  }
  draw();
}

function drillReadSpeak(){
  const items=D.drills['read-speak'];let i=0;
  function draw(){
    const it=items[i];let t=null;
    render(drillHeader('read-speak','اقرأ ثم تحدث','20 ثانية تحضير + 90 ثانية')+`
    <div class="q-card"><div class="q-head"><span>${escN((i+1)+"/"+items.length)}</span><span class="timer" id="tm">0:20</span></div>
      <div class="sent" style="direction:ltr;text-align:left">${esc(it.p)}</div>
      <div class="muted" style="margin-top:8px">${esc(it.hint)}</div>
      <div id="recwrap">${recBlock('r')}</div>
    </div>
    <div class="card"><b>OREO</b><div class="muted" style="margin-top:4px">رأي، سبب، مثال، نتيجة. أربع خطوات في تسعين ثانية.</div>
      <div class="row"><button class="btn ghost" id="modelbtn">اسمع نموذج الإجابة</button><button class="btn ghost" id="next">${i+1<items.length?'السؤال التالي':'رجوع'}</button></div></div>`);
    const btn=$('#r-btn'),tm=$('#r-tm');
    t=makeTimer(20,l=>{tm.textContent='تحضير '+fmt(l);if(l<=0)startRec();},()=>{});
    t.start();
    function startRec(){
      t.stop();
      Rec.start(url=>{$('#r-out').innerHTML=`<audio controls src="${url}"></audio><div class="fb ok" style="margin-top:8px">اسمع نفسك: هل أجبت كل أجزاء السؤال؟ هل أعطيت مثالًا؟</div>`;btn.textContent='أعد التسجيل';},
        ()=>toast('لا يوجد وصول للميكروفون — استخدم المؤقت وتحدث بصوت عالٍ'));
      btn.innerHTML='■ أوقف التسجيل';btn.classList.remove('gold');
      t=makeTimer(90,l=>{tm.textContent='تسجيل '+fmt(l);tm.classList.toggle('warn',l<=10);},()=>{Rec.stop();markDone('read-speak',1,1);});
      t.start();
      btn.onclick=()=>{t.stop();Rec.stop();markDone('read-speak',1,1);};
    }
    btn.onclick=()=>startRec();
    $('#modelbtn').onclick=()=>speakModel(it.model);
    $('#next').onclick=()=>{i=(i+1)%items.length;draw();};
    window.__cleanup=()=>{if(t)t.stop();Rec.stop();};
  }
  draw();
}

function drillIntSpeaking(){
  const sets=D.drills['int-speaking'];let si=0;
  function start(k){
    si=k;const set=sets[k];let qi=0;let t=null;
    function draw(){
      const q=set.qs[qi];
      render(drillHeader('int-speaking','التحدث التفاعلي',set.title)+`
      <div class="q-card"><div class="q-head"><span>${escN((qi+1)+"/"+set.qs.length)}</span><span class="timer" id="tm">0:35</span></div>
        <button class="btn gold" id="play">${ICON.play} اسمع السؤال</button>
        <div class="muted" id="qt" style="margin-top:10px;direction:ltr;text-align:left">—</div>
        <div id="recwrap">${recBlock('r')}</div>
      </div>
      <div class="card"><div class="muted">جواب + سبب + مثال. ثلاث جمل تكفي لخمس وثلاثين ثانية. لا تصمت.</div></div>`);
      const btn=$('#r-btn'),tm=$('#r-tm');
      $('#play').onclick=()=>{const a=new Audio(audioPath('is-'+set.id+'-'+qi));a.play().catch(()=>toast('تعذر التشغيل'));$('#qt').textContent=q.q;};
      btn.onclick=()=>{
        Rec.start(url=>{$('#r-out').innerHTML=`<audio controls src="${url}"></audio><div class="fb ok" style="margin-top:8px">نموذج: ${esc(q.model)}</div>
          <div class="row"><button class="btn" id="nx">${qi+1<set.qs.length?'السؤال التالي':'النتيجة'}</button></div>`;
          $('#nx').onclick=()=>{qi++;if(qi<set.qs.length)draw();else finish();};},
          ()=>{$('#r-out').innerHTML=`<div class="fb">نموذج الإجابة: ${esc(q.model)}</div><div class="row"><button class="btn" id="nx">${qi+1<set.qs.length?'السؤال التالي':'النتيجة'}</button></div>`;$('#nx').onclick=()=>{qi++;if(qi<set.qs.length)draw();else finish();};});
        btn.innerHTML='■ أوقف';
        let left=35;tm.textContent='تسجيل '+fmt(left);
        t=makeTimer(35,l=>{tm.textContent='تسجيل '+fmt(l);tm.classList.toggle('warn',l<=8);},()=>{Rec.stop();markDone('int-speaking',1,1);});
        t.start();
      };
      window.__cleanup=()=>{if(t)t.stop();Rec.stop();};
    }
    function finish(){
      markDone('int-speaking',1,1);
      render(drillHeader('int-speaking','انتهت المحادثة',set.title)+`
      <div class="card center"><div class="score-big">✓</div><div class="muted">أجبت ${set.qs.length} أسئلة</div></div>
      <div class="card">${set.qs.map((q,i)=>`<div class="kv" style="display:block"><b style="font-size:13px;direction:ltr;text-align:left">${esc(q.q)}</b><div class="muted" style="font-size:12.5px;direction:ltr;text-align:left">${esc(q.model)}</div></div>`).join('')}</div>
      <div class="row"><button class="btn" onclick="location.hash='#/tasks'">رجوع</button></div>`);
    }
    draw();
  }
  start(0);
}

function drillWritingSample(){
  const items=D.drills['writing-sample'];let i=0;
  function draw(){
    const it=items[i];
    render(drillHeader('writing-sample','عينة الكتابة','5 دقائق · غير محسوبة في الدرجة')+`
    <div class="q-card"><div class="q-head"><span>${escN((i+1)+"/"+items.length)}</span><span class="timer" id="tm">5:00</span></div>
      <div class="sent" style="direction:ltr;text-align:left">${esc(it.p)}</div>
      <textarea id="ta" style="margin-top:10px;min-height:220px" placeholder="Write your essay here…"></textarea>
      <div class="wc" id="wc">0 كلمة</div>
      <div class="row"><button class="btn" id="sub">أرسل</button></div>
    </div><div id="fb"></div>`);
    const ta=$('#ta');ta.focus();
    ta.addEventListener('input',()=>{$('#wc').textContent=words(ta.value).length+' كلمة';});
    const t=makeTimer(300,l=>{const e=$('#tm');if(e){e.textContent=fmt(l);e.classList.toggle('warn',l<=45);}},()=>submit());
    t.start();
    function submit(){
      t.stop();const n=words(ta.value).length;
      markDone('writing-sample',Math.min(100,Math.round(n/200*100)),100);
      $('#fb').innerHTML=`<div class="card"><b>نموذج مقال (${n} كلمة عندك)</b><div class="model" style="margin-top:8px">${esc(it.model)}</div>
        <div class="muted" style="margin-top:10px">المطلوب: مقدمة + نقطتان + خاتمة. راجع الأزمنة وa/an في الدقيقة الأخيرة.</div>
        <div class="row"><button class="btn" id="nx">${i+1<items.length?'موضوع آخر':'رجوع'}</button></div></div>`;
      $('#nx').onclick=()=>{i++;if(i<items.length)draw();else location.hash='#/tasks';};
    }
    $('#sub').onclick=submit;
    window.__cleanup=()=>t.stop();
  }
  draw();
}

function drillSpeakingSample(){
  const items=D.drills['speaking-sample'];let i=0;
  function draw(){
    const it=items[i];let t=null;
    render(drillHeader('speaking-sample','عينة التحدث','3 دقائق أمام الكاميرا')+`
    <div class="q-card"><div class="q-head"><span>${escN((i+1)+"/"+items.length)}</span><span class="timer" id="tm">3:00</span></div>
      <div class="sent" style="direction:ltr;text-align:left">${esc(it.p)}</div>
      <div id="recwrap">${recBlock('r')}</div>
    </div>
    <div class="card"><b>الخطة</b><div class="muted" style="margin-top:4px">مقدمة 30 ثانية + ثلاث نقاط (50 ثانية لكل واحدة) + خاتمة 20 ثانية. انظر إلى الكاميرا.</div>
      <div class="row"><button class="btn ghost" id="modelbtn">اسمع نموذجًا</button><button class="btn ghost" id="next">${i+1<items.length?'موضوع آخر':'رجوع'}</button></div></div>`);
    const btn=$('#r-btn'),tm=$('#r-tm');
    btn.onclick=()=>{
      Rec.start(url=>{$('#r-out').innerHTML=`<audio controls src="${url}"></audio><div class="fb ok" style="margin-top:8px">شاهد/اسمع نفسك: هل بدأت بوضوح؟ هل أنهيت بجملة كاملة؟</div>`;btn.textContent='أعد التسجيل';},
        ()=>toast('لا يوجد وصول للميكروفون — تحدث بصوت عالٍ مع المؤقت'));
      btn.innerHTML='■ أوقف';btn.classList.remove('gold');
      t=makeTimer(180,l=>{tm.textContent='تسجيل '+fmt(l);tm.classList.toggle('warn',l<=20);},()=>{Rec.stop();markDone('speaking-sample',1,1);});
      t.start();
    };
    $('#modelbtn').onclick=()=>speakModel(it.model);
    $('#next').onclick=()=>{i=(i+1)%items.length;draw();};
    window.__cleanup=()=>{if(t)t.stop();Rec.stop();};
  }
  draw();
}
