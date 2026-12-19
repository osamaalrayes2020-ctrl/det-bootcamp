/* Vocabulary trainer: 121 high-frequency DET words */
function vocabState(){S.vocab=S.vocab||{};return S.vocab;}
function viewVocab(){
  const st=vocabState();
  const known=D.vocab.filter(w=>st[w.w]&&st[w.w].k).length;
  const pct=Math.round(known/D.vocab.length*100);
  render(`<div style="display:flex;align-items:center;gap:10px;margin-top:14px">
    <button class="btn ghost sm" onclick="location.hash='#/drills'" style="width:auto">→</button>
    <div style="flex:1"><b style="font-size:16px">بنك الكلمات</b><div class="muted" style="font-size:12px">${escN(D.vocab.length)} كلمة عالية التكرار في الاختبار</div></div>
  </div>
  <div class="card"><div class="progress"><i style="width:${pct}%"></i></div>
    <div class="kv"><span>تعرفها</span><b>${escN(known+" / "+D.vocab.length)}</b></div>
    <div class="kv"><span>تحتاج مراجعة</span><b>${escN(D.vocab.length-known)}</b></div>
    <div class="row"><button class="btn gold" onclick="startVocab(20)">جلسة 20 كلمة</button></div>
    <div class="row"><button class="btn ghost" onclick="startVocab(121)">كل الكلمات</button></div>
  </div>
  <div class="card"><b>لماذا هذه القائمة؟</b><div class="muted" style="margin-top:6px">الكلمات المتكررة في نصوص وقراءة الاختبار أكثر من الكلمات النادرة. أتقن هذه المئة أولًا، ثم أضف كلماتك الجديدة من كل تمرين.</div></div>
  <div class="card">${D.vocab.map(w=>`<div class="kv"><span style="direction:ltr;font-weight:600">${esc(w.w)}</span><b style="font-size:12px;color:${(st[w.w]&&st[w.w].k)?'#8fe6c4':'#9cb6ac'}">${esc(w.ar)}</b></div>`).join('')}</div>`);
}
function startVocab(n){
  const st=vocabState();
  const all=D.vocab.slice();
  const unknown=all.filter(w=>!st[w.w]||!st[w.w].k);
  const known=all.filter(w=>st[w.w]&&st[w.w].k);
  const queue=unknown.concat(known).slice(0,Math.min(n,all.length));
  let i=0;const res=[];
  function draw(){
    if(i>=queue.length)return finish();
    const w=queue[i];
    render(`<div style="display:flex;align-items:center;gap:10px;margin-top:14px">
      <button class="btn ghost sm" onclick="location.hash='#/vocab'" style="width:auto">→</button>
      <div style="flex:1"><b style="font-size:15px">بنك الكلمات</b><div class="muted" style="font-size:12px">${escN((i+1)+" / "+queue.length)}</div></div>
    </div>
    <div class="q-card center" style="padding:26px 16px">
      <div class="bigword" style="padding:10px 0">${esc(w.w)}</div>
      <div class="muted" style="direction:ltr">${esc(w.p)}</div>
      <div class="row"><button class="btn ghost" id="say">${ICON.play} النطق</button></div>
      <div id="reveal" style="margin-top:16px"></div>
    </div>
    <div class="row" id="acts">
      <button class="btn" id="know">أعرفها</button>
      <button class="btn ghost" id="dunno">لم أعرفها</button>
    </div>`);
    $('#say').onclick=()=>{const a=new Audio(audioPath('v-'+w.w));a.play().catch(()=>toast('تعذر التشغيل'));};
    let revealed=false;
    const reveal=()=>{if(revealed)return;revealed=true;
      $('#reveal').innerHTML=`<div class="magic" style="text-align:right"><b>${esc(w.ar)}</b><p class="ltr" style="direction:ltr;text-align:left">${esc(w.ex)}</p></div>`;
    };
    document.querySelector('.q-card').addEventListener('click',e=>{if(e.target.closest('#know')||e.target.closest('#dunno')||e.target.closest('#say'))return;reveal();});
    $('#know').onclick=()=>{st[w.w]={k:true,seen:((st[w.w]&&st[w.w].seen)||0)+1};save();res.push(1);i++;draw();};
    $('#dunno').onclick=()=>{st[w.w]={k:false,seen:((st[w.w]&&st[w.w].seen)||0)+1};save();res.push(0);i++;draw();};
    window.__cleanup=()=>{};
  }
  function finish(){
    const k=res.filter(Boolean).length;
    markDone('vocab',k,res.length);
    render(`<div class="card center" style="margin-top:16px"><div class="score-big">${escN(k+" / "+res.length)}</div><div class="muted">كلمات تعرفها في هذه الجلسة</div></div>
    <div class="card"><div class="muted">الكلمات التي لم تعرفها ستعود أولًا في الجلسة القادمة. أعد الجلسة بعد ساعة، ثم غدًا.</div>
      <div class="row"><button class="btn" onclick="startVocab(20)">جلسة أخرى</button><button class="btn ghost" onclick="location.hash='#/vocab'">القائمة</button></div></div>`);
  }
  draw();
}
