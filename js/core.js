/* Core: state, storage, helpers, audio player, timers */
const KEY='det_state_v1';
const DEF={progress:{},mistakes:[],plan:{},mocks:[],lastVisit:null,streak:0,settings:{rate:1}};
let S=load();
function load(){try{const r=JSON.parse(localStorage.getItem(KEY));return r?Object.assign({},DEF,r):JSON.parse(JSON.stringify(DEF));}catch(e){return JSON.parse(JSON.stringify(DEF));}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function escN(s){return esc(s).replace(/(\d+(?:[–\-:/. ]+\d+)*[%+]?)/g,'<span class="num">$1</span>');}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fmt(s){s=Math.max(0,Math.round(s));const m=Math.floor(s/60),x=s%60;return m+':'+String(x).padStart(2,'0');}
function toast(msg){let t=$('#toast');if(!t){t=el('div','toast');t.id='toast';document.body.appendChild(t);}t.textContent=msg;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2200);}
const D=data;
function taskById(id){return D.tasks.find(t=>t.id===id);}
function todayISO(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function daysToExam(){const ex=new Date(D.meta.exam_date+'T09:00:00');const now=new Date();return Math.ceil((ex-now)/86400000);}
function markDone(drillId,score,total){const p=S.progress[drillId]||{best:0,attempts:0};p.attempts++;p.best=Math.max(p.best,total?Math.round(score/total*100):0);p.last=todayISO();S.progress[drillId]=p;save();}
function addMistake(m){m.ts=Date.now();S.mistakes.unshift(m);S.mistakes=S.mistakes.slice(0,200);save();}
function audioPath(id){return 'audio/'+id+'.mp3';}

/* Global audio player for narration clips */
const Player={
  queue:[],idx:0,audio:null,onIndex:null,rate:1,
  init(){if(this.audio)return;this.audio=new Audio();this.audio.preload='auto';this.audio.addEventListener('ended',()=>this.next());this.audio.addEventListener('error',()=>{this.next();});},
  play(list,start,onIndex){
    this.init();this.queue=list.slice();this.idx=start||0;this.onIndex=onIndex;this.rate=(S.settings&&S.settings.rate)||1;this._play();
  },
  _play(){
    if(this.idx>=this.queue.length){this.stop();return;}
    const item=this.queue[this.idx];
    this.audio.src=audioPath(item.file);
    this.audio.playbackRate=this.rate;
    if(this.onIndex)this.onIndex(this.idx);
    const p=this.audio.play();
    if(p&&p.catch)p.catch(()=>{});
    this.updateBar();
  },
  next(){this.idx++;this._play();},
  prev(){if(this.idx>0){this.idx--;this._play();}},
  toggle(){if(!this.audio)return;if(this.audio.paused){this.audio.play().catch(()=>{});}else{this.audio.pause();}this.updateBar();},
  setRate(r){this.rate=r;if(this.audio)this.audio.playbackRate=r;S.settings.rate=r;save();},
  stop(){if(this.audio){this.audio.pause();this.audio.removeAttribute('src');}this.queue=[];this.idx=0;this.updateBar();},
  updateBar(){
    const b=$('#player');if(!b)return;
    const playing=this.audio&&!this.audio.paused&&this.queue.length;
    const ic=$('#p-ic');if(ic)ic.innerHTML=playing?ICON.pause:ICON.play;
    const t=$('#p-title');if(t)t.textContent=this.queue.length?('الشرح الصوتي · '+Math.min(this.idx+1,this.queue.length)+'/'+this.queue.length):'اضغط تشغيل للاستماع';
    const bar=$('#p-bar');if(bar&&this.audio&&this.audio.duration)bar.style.width=(this.audio.currentTime/this.audio.duration*100)+'%';
  }
};
setInterval(()=>Player.updateBar(),400);

const ICON={
  play:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  next:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 6l8 6-8 6zM16 6h2v12h-2z"/></svg>',
  prev:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18 6l-8 6 8 6zM6 6h2v12H6z"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/></svg>',
  grid:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  pen:'<svg viewBox="0 0 24 24"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
  timer:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M9 2h6"/></svg>',
  cal:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>'
};

/* Timer helper: returns controller */
function makeTimer(seconds,onTick,onEnd){
  let left=seconds,t=null;
  const api={start(){api.stop();t=setInterval(()=>{left--;onTick(left);if(left<=0){api.stop();onEnd&&onEnd();}},1000);onTick(left);},
    stop(){if(t)clearInterval(t);t=null;},get left(){return left;},add(s){left+=s;}};
  return api;
}
function clearView(){if(window.__cleanup){try{window.__cleanup();}catch(e){}window.__cleanup=null;}Player.stop();}
