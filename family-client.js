// Pairing is separate from exported learning data.
// Supports both Mode 1 (Z4 / self-hosted HTTPS server: #family=...) and Mode 2 (private GitHub repository, private study link)
(()=>{
  const key='study.family.v1', box=document.getElementById('family');
  let cfg, timer, busy=false, message='', rerun=false, nextPlan=0, nextPull=0, failures=0, privateUntil=0;
  const read=()=>JSON.parse(localStorage.getItem(key)||'null');
  const toB64=s=>btoa(unescape(encodeURIComponent(s)));
  const fromB64=s=>decodeURIComponent(escape(atob(String(s||'').replace(/\s+/g,''))));

  const openedAt=new Date().toISOString();
  function show(text){
    message=text;
    if(!box)return;
    box.hidden=false;
    const status=document.createElement('button');
    status.textContent='家庭同步 · 本机 '+(state.totalAnswered||0)+' 次 · '+message+'  ›';
    status.style='background:none;border:none;color:inherit;font:inherit;padding:4px 0;cursor:pointer';
    status.onclick=()=>{
      const target=cfg.mode==='github'?('GitHub私有库 '+cfg.repo):cfg.url;
      if(confirm('同步目标：'+target+'\n向家长同步本机学习存档和答题明细。\n确定要停止同步吗？本机和已上传的记录会保留。')){
        localStorage.removeItem(key);location.reload();
      }
    };
    box.replaceChildren(status);
    if(cfg.mode==='github'){
      const retry=document.createElement('button');retry.className='btn btn-outline';
      retry.textContent='立即核对同步';retry.onclick=()=>{nextPull=0;nextPlan=0;localStorage.removeItem(key+'.due');schedule(0)};
      box.append(retry);
    }
    const p=cfg.plan||{};
    const t=p.task;
    if(t && Number.isInteger(t.k) && focusNames[t.k] && Number.isInteger(t.count) && t.count>=1 && t.count<=5 &&
       /^\d{4}-\d\d-\d\d$/.test(t.date) && /^\d{10,16}$/.test(String(t.id))){
      const done=state.familyTasks?.[t.id]?.done||0;
      const later=t.date>getTodayDateKey();
      const btn=document.createElement('button');
      btn.className='btn btn-outline';
      btn.style='display:block;width:100%;margin:6px 0;background:#edf6ef;color:#175850;border-radius:15px';
      btn.disabled=later||done>=t.count;
      btn.textContent=(later?t.date.slice(5)+' 预告':done>=t.count?'已完成 ✓':done?'继续练习':'家庭练习')+' · '+focusNames[t.k]+'　'+done+'/'+t.count+(btn.disabled?'':' →');
      btn.onclick=()=>startFamilyTask(t);
      box.append(btn);
    }
    if(p.priority||p.note){
      const tip=document.createElement('div');
      tip.style='padding:10px 14px;border-radius:15px;background:#e4f1e9;color:#184f46;overflow-wrap:anywhere';
      tip.textContent='家里的留言　'+(p.note||'');
      if(typeof subjectLabel!=='undefined'&&subjectLabel[p.priority]){
        const btn=document.createElement('button');btn.className='btn btn-outline';btn.style.margin='6px';
        btn.textContent='练一组'+subjectLabel[p.priority]+' →';btn.onclick=()=>startRandomQuiz(p.priority);
        tip.append(btn);
      }
      box.append(tip);
    }
  }

  const n=x=>Number.isFinite(x)&&x>=0?x:0;
  const dict=x=>x&&typeof x==='object'&&!Array.isArray(x), arr=x=>Array.isArray(x)?x:[];
  const js=JSON.stringify;
  const same=(a,b)=>a===b||js(a)===js(b);
  const sequence=()=>Number(localStorage.getItem(key+'.seq')||1);
  const checkPair=()=>{if(read()?.token!==cfg.token)throw 401};
  const dateOf=d=>d.day||String(d.updatedAt||'').split(' ')[0].replaceAll('/','-').split('-').map(x=>x.padStart(2,'0')).join('-');
  let baseCache=null, deferredPull=false;
  const readBase=()=>{try{return baseCache||JSON.parse(localStorage.getItem(key+'.base')||'null')}catch{return null}};
  const setBase=(sha,s)=>{if(baseCache?.sha===sha)return;baseCache={sha,s};try{localStorage.setItem(key+'.base',js(baseCache))}catch{/* optional: without baseline we still union durable records */}};
  async function jsonRequest(url,options,ms){
    const controller=new AbortController(), alarm=setTimeout(()=>controller.abort(),ms);
    try{
      const r=await fetch(url,{...options,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!r.ok)throw r.status;return await r.json();
    }finally{clearTimeout(alarm)}
  }
  async function sendServer(path,body){
    return jsonRequest(cfg.url+'/'+path,{method:'POST',headers:{Authorization:'Bearer '+cfg.secret,'Content-Type':'application/json'},body:js(body)},12000);
  }
  async function ghReq(path,method='GET',body=null){
    const headers={Authorization:'Bearer '+cfg.token};
    if(body)headers['Content-Type']='application/json';
    const url='https://api.github.com/repos/'+cfg.repo+(path?'/contents/'+path:'')+(method==='GET'?'?t='+Date.now():'');
    try{return await jsonRequest(url,{method,mode:'cors',headers,body:body?js(body):undefined},10000)}
    catch(e){if(e===404&&method==='GET'&&path)return null;throw e}
  }
  function schedule(delay=600){clearTimeout(timer);timer=setTimeout(flush,delay)}
  async function put(path,data,sha){
    checkPair();
    const result=await ghReq(path,'PUT',{message:'study snapshot',content:toB64(js(data)),sha});
    if(!result?.content?.sha||!result?.commit?.sha)throw 502;
    return result.content.sha;
  }
  function valid(s){
    return dict(s)&&Number.isSafeInteger(s.totalAnswered)&&s.totalAnswered>=0&&
      (s.attempts==null||(Array.isArray(s.attempts)&&s.attempts.every(a=>dict(a)&&Number.isFinite(a.at)&&a.at>0)));
  }
  function blank(s){
    return !n(s?.totalAnswered)&&!s?.totalCorrect&&!s?.pet&&!s?.xp&&!s?.growth&&
      !['attempts','focus','completedLevels','drillsCompleted','examRecords','seenQuestions','mistakes','paperScores','dayChecks','essayChecklist','familyTasks','vouchers','customQuestions','relearn'].some(k=>Object.keys(s?.[k]||{}).length)&&
      !Object.values(s?.journals||{}).some(j=>j?.all);
  }
  const id=a=>a.eventId||js([a.at,a.subj,a.question,a.given,a.correct,a.result,a.pid,a.skill,!!a.right,!!a.solo]);
  function union(a,b,keyOf){
    const m=new Map();for(const e of [...arr(a),...arr(b)])m.set(keyOf(e),e);return [...m.values()];
  }
  function dayStamp(a){return new Date(a.at+8*3600000).toISOString().slice(0,10)}
  function ledger(events){
    const r={all:0,c:0,days:{},subjects:{}};
    for(const a of events){
      r.all++;r.c+=+!!a.right;
      const d=r.days[dayStamp(a)]||=( {all:0} ), sub=r.subjects[a.subj]||=( {a:0,c:0} );
      d.all++;sub.a++;sub.c+=+!!a.right;
      const what=({'不会或空白':'unknown','用提示':'hinted','不确定':'unsure','独立答对':'solo','独立答错':'wrong'})[a.result];
      if(what)d[what]=(d[what]||0)+1;
    }return r;
  }
  function mergeSnapshots(l,r,base){
    if(!valid(l)||!valid(r))throw 422;
    if(same(l,r))return r;
    if(blank(l)&&!blank(r))return r;
    if(blank(r))return l;
    const la=arr(l.attempts),ra=arr(r.attempts),laLast=n(la.at(-1)?.at),raLast=n(ra.at(-1)?.at);
    // Same ancestor: keep deliberate edits (including clearing a checklist), but never accept lost answers.
    const ids=new Set(la.map(id));
    if(base&&same(base,r)&&l.totalAnswered>=r.totalAnswered&&ra.every(a=>ids.has(id(a))))return l;
    if(base&&same(base,l)&&r.totalAnswered>=l.totalAnswered){const remoteIds=new Set(ra.map(id));if(la.every(a=>remoteIds.has(id(a))))return r}
    const localLatest=laLast>raLast;
    const best=(a,b,c)=>a===undefined?b:b===undefined?a:same(a,b)?a:c!==undefined&&same(b,c)?a:c!==undefined&&same(a,c)?b:localLatest?a:b;
    const map=(a,b,fn)=>Object.fromEntries([...new Set([...Object.keys(a||{}),...Object.keys(b||{})])].filter(k=>!['__proto__','constructor','prototype'].includes(k)).map(k=>[k,fn(a?.[k],b?.[k],k)]));
    const m=map(l,r,(a,b,k)=>best(a,b,base?.[k]));
    // A first answer on an unpaired/new tab carries starter defaults, not a decision
    // to discard an established pet or reset the shared balance. Never sum wallets:
    // without a purchase ledger that could award the same starter funds twice.
    const hasBase=base&&arr(base.attempts).every(a=>ids.has(id(a)))&&l.totalAnswered>=base.totalAnswered;
    const extendsRemote=ra.length>0&&ra.every(a=>ids.has(id(a)))&&l.totalAnswered>=r.totalAnswered;
    for(const k of ['pet','path'])if(l[k]!=null||r[k]!=null)m[k]=l[k]==null?r[k]:r[k]==null?l[k]:best(l[k],r[k],hasBase?base[k]:undefined);
    for(const k of ['coins','tickets','selectedDay','soundOn']){
      if(!(k in l||k in r))continue;
      if(l[k]===undefined||r[k]===undefined)m[k]=l[k]??r[k];
      else if(hasBase)m[k]=best(l[k],r[k],base[k]);
      else if(l.pet&&!r.pet)m[k]=l[k];
      else if(r.pet&&!l.pet)m[k]=r[k];
      else m[k]=extendsRemote?l[k]:r[k];
    }
    m.attempts=union(localLatest?ra:la,localLatest?la:ra,id).sort((x,y)=>x.at-y.at);
    const A=ledger(la),B=ledger(ra),U=ledger(m.attempts);
    const keep=(a,b,ea,eb,eu)=>n(eu)+Math.max(0,n(a)-n(ea),n(b)-n(eb));
    m.totalAnswered=keep(l.totalAnswered,r.totalAnswered,A.all,B.all,U.all);
    m.totalCorrect=keep(l.totalCorrect,r.totalCorrect,A.c,B.c,U.c);
    m.subjStats=map(l.subjStats,r.subjStats,(a,b,k)=>Object.fromEntries(['a','c'].map(f=>[f,keep(a?.[f],b?.[f],A.subjects[k]?.[f],B.subjects[k]?.[f],U.subjects[k]?.[f])])));
    for(const k of ['seenQuestions','customQuestions','completedLevels','drillsCompleted','examRecords','mistakes','focus','relearn','dayChecks','essayChecklist','album','familyTasks','powers','dailyStudySeconds','nicknames','outfit']){
      if(!l[k]&&!r[k])continue;
      m[k]=map(l[k],r[k],(a,b,sub)=>{
        if(a===undefined||b===undefined)return a??b;
        if(k==='focus')return a.lastDate!==b.lastDate?(String(a.lastDate)>String(b.lastDate)?a:b):n(a.tries)!==n(b.tries)?(n(a.tries)>n(b.tries)?a:b):best(a,b,base?.[k]?.[sub]);
        if(k==='familyTasks'&&a.done!==b.done)return a.done>b.done?a:b;
        if(['powers','dailyStudySeconds'].includes(k))return Math.max(n(a),n(b));
        return best(a,b,base?.[k]?.[sub]);
      });
    }
    m.journals=map({...l.journals,...U.days},r.journals,(_a,b,k)=>{
      const a=l.journals?.[k],j=map(a,b,(v,w,f)=>best(v,w,base?.journals?.[k]?.[f]));
      for(const f of ['all','solo','unknown','unsure','hinted','wrong'])j[f]=keep(a?.[f],b?.[f],A.days[k]?.[f],B.days[k]?.[f],U.days[k]?.[f]);
      j.mastered=union(a?.mastered,b?.mastered,String);
      if(a?.garden||b?.garden){
        const ga=a?.garden,gb=b?.garden;j.garden={...ga,...gb,
          keys:union(ga?.keys,gb?.keys,String),subjects:union(ga?.subjects,gb?.subjects,String),
          review:!!(ga?.review||gb?.review),fed:!!(ga?.fed||gb?.fed)};
      }
      if(a?.rounds||b?.rounds)j.rounds=map(a?.rounds,b?.rounds,(x,y,t)=>best(x,y,base?.journals?.[k]?.rounds?.[t]));
      return j;
    });
    for(const k of ['paperScores','vouchers'])if(l[k]||r[k])m[k]=union(localLatest?r[k]:l[k],localLatest?l[k]:r[k],x=>dict(x)&&x.id!=null?String(x.id):js(x));
    for(const k of ['maxStreak','growth','xp'])m[k]=Math.max(n(l[k]),n(r[k]));
    if(m.dailyStudySeconds)m.totalStudySeconds=Math.max(n(l.totalStudySeconds),n(r.totalStudySeconds),Object.values(m.dailyStudySeconds).reduce((a,b)=>a+n(b),0));
    for(const k of ['coachToday','dayRound','eveningCoach']){
      const a=l[k],b=r[k];if(!a||!b)continue;
      if(a.date!==b.date)m[k]=String(a.date)>String(b.date)?a:b;
      else if(a.stage===b.stage&&a.route===b.route&&n(a.index)!==n(b.index))m[k]=n(a.index)>n(b.index)?a:b;
    }
    return m;
  }
  function adopt(s,raw){
    // Synchronous section only after network I/O. Never rewind a live answer while a read is in flight.
    checkPair();if(localStorage.getItem(STORAGE_KEY)!==raw)throw 409;
    if(raw===js(s))return;
    try{
      if(raw&&!blank(JSON.parse(raw)))localStorage.setItem(key+'.rollback',raw);
      // Write the exact merged wire state; loadState adds UI defaults in memory.
      // A pure second check must not send those defaults back as a new study event.
      localStorage.setItem(STORAGE_KEY,js(s));
    }catch{throw 507}
    window.dispatchEvent(new Event('family-restored'));
  }
  async function syncSnapshot(){
    const file=await ghReq('latest.json');checkPair();
    let previous=null;
    if(file){try{
      if(!file.sha||!file.content)throw 422;
      previous=JSON.parse(fromB64(file.content));if(!valid(previous.snapshot))throw 422;
    }catch{throw 422}}
    else if(cfg.sha||readBase()?.sha)throw 412; // deleted/moved remote must not be recreated silently
    const raw=localStorage.getItem(STORAGE_KEY),seq=sequence(),local=raw?JSON.parse(raw):state;
    if(!valid(local))throw 422;
    const old=previous?.snapshot,bc=readBase();
    // cfg.sha proves what cloud returned before, not that all local edits descend from it.
    const snapshot=old?mergeSnapshots(local,old,bc?.s):local;
    // Never change the active exercise's in-memory state or backing file. New answers can
    // still upload as a union. The full cloud copy is pulled after the learner leaves it.
    deferredPull=!!old&&!same(local,snapshot)&&typeof session!=='undefined'&&!!session;
    if(old&&!same(local,snapshot)&&!deferredPull)adopt(snapshot,raw);
    const equal=old&&same(old,snapshot);
    if(blank(snapshot)&&!old){cfg.ack=seq;cfg.when=null;return}
    if(equal){
      cfg.ack=seq;cfg.sha=file.sha;cfg.when=previous.updatedAt;
      setBase(file.sha,old);return;
    }
    const oldDay=previous&&dateOf(previous),day=getTodayDateKey();
    if(oldDay&&/^\d{4}-\d\d-\d\d$/.test(oldDay)&&oldDay<day){
      const path='history/'+oldDay+'.json';
      if(!await ghReq(path))await put(path,previous);
    }
    const now=new Date(),lastAt=arr(snapshot.attempts).reduce((v,a)=>Math.max(v,a.at),0);
    const payload={updatedAt:now.toLocaleString('zh-CN',{hour12:false}),day,seq,snapshot,topics:focusNames,
      lastOpenAt:[previous?.lastOpenAt||'',openedAt].sort().at(-1),lastAnswerAt:lastAt?new Date(lastAt).toISOString():null,syncedAt:now.toISOString()};
    const sha=await put('latest.json',payload,file?.sha);checkPair();
    cfg.sha=sha;cfg.ack=seq;cfg.when=payload.updatedAt;setBase(sha,snapshot);
  }
  async function flushGitHub(){
    const now=Date.now(),pending=sequence()!==cfg.ack, due=Number(localStorage.getItem(key+'.due')||0);
    const wantPull=now>=nextPull,wantUpload=pending&&now>=due,wantPlan=now>=nextPlan;
    if(!wantPull&&!wantUpload&&!wantPlan)return;
    if(wantUpload||wantPull||now>=privateUntil){
      if(!/^[\w.-]+\/[\w.-]+$/.test(cfg.repo)||(await ghReq('')).private!==true)throw 403;
      privateUntil=now+30000;
    }
    if(wantUpload||wantPull){
      // Timer-only changes may wait for their due time; initial read should never be delayed.
      if(!wantUpload&&pending&&due>now&&nextPull!==0){nextPull=due}
      else{await syncSnapshot();checkPair();nextPull=Date.now()+30000;localStorage.setItem(key,js(cfg))}
    }
    const status=sequence()!==cfg.ack?'本机已保存，等待上传':deferredPull?'本轮可继续，完成后恢复合并记录':cfg.when?'已同步 '+cfg.when:'已连接，等待答题';
    show(status);failures=0;
    if(wantPlan){
      try{
        const f=await ghReq('plan.json');checkPair();const p=f?JSON.parse(fromB64(f.content)):{};
        cfg.plan={priority:['cn','math','en'].includes(p.priority)?p.priority:'',note:String(p.note||'').slice(0,120),task:p.task};
        window.familyPriority=cfg.plan.priority;localStorage.setItem(key,js(cfg));nextPlan=Date.now()+60000;
        show(sequence()!==cfg.ack?'本机已保存，等待上传':status);
      }catch{show(status+' · 留言暂未刷新');nextPlan=Date.now()+15000}
    }
    if(sequence()!==cfg.ack&&Date.now()>=Number(localStorage.getItem(key+'.due')||0))schedule(650);
  }

  async function flush(){
    const cur=read();
    if(busy){rerun=true;return}
    if(!cfg||!cur)return;
    if(cfg.mode==='github'?cur.token!==cfg.token:cur.secret!==cfg.secret)return;
    cfg=cur;busy=true;
    try{
      if(cfg.mode==='github'){
        await flushGitHub();
      }else{
        if(cfg.code){
          await sendServer('claim',{code:cfg.code});
          if(read()?.secret!==cfg.secret)return;
          delete cfg.code;localStorage.setItem(key,JSON.stringify(cfg));
        }
        const raw=localStorage.getItem(STORAGE_KEY);
        const seq=Number(localStorage.getItem(key+'.seq')||1);
        const upload=!!raw&&seq!==cfg.ack;
        const plan=await sendServer(upload?'sync':'plan',upload?{seq,snapshot:JSON.parse(raw),topics:focusNames}:{});
        if(read()?.secret!==cfg.secret)return;
        cfg.plan=plan;
        if(upload){cfg.ack=seq;cfg.when=new Date().toLocaleString('zh-CN',{hour12:false})}
        localStorage.setItem(key,JSON.stringify(cfg));
        window.familyPriority=plan.priority;
        if(seq!==Number(localStorage.getItem(key+'.seq')||1))schedule();
        else show(cfg.when?'已保存 '+cfg.when:'已连接，等待答题');
      }
    }catch(e){
      show(e===507?'本机空间不足，未覆盖存档，请导出备份':e===412?'云端存档位置变动，已暂停写入':e===422?'云端存档异常，已暂停上传':e===404||e===403?'请检查私有库和读写权限，未确认同步':e===401?'配对或令牌已过期，请重新配对':e===409?'同步冲突，正在自动重试':e===413?'存档过大，暂未上传':'网络波动，本机已保存，联网后自动补传');
      if(cfg.mode==='github'){nextPull=0;schedule(Math.min(60000,1500*2**Math.min(++failures,5)))}
    }finally{busy=false;if(rerun){rerun=false;schedule()}}
  }

  function changed(clockOnly=false){
    const cur=read();
    if(!cfg||!cur)return;
    if(cfg.mode==='github'?cur.token!==cfg.token:cur.secret!==cfg.secret)return;
    const defer=clockOnly&&cfg.mode==='github';
    if(!defer)localStorage.removeItem(key+'.due');
    else if(sequence()===cur.ack)localStorage.setItem(key+'.due',String(Date.now()+180000));
    localStorage.setItem(key+'.seq',String(Math.max(Date.now(),Number(localStorage.getItem(key+'.seq')||0)+1)));
    if(!defer){if(!busy)show('本机已保存，等待上传');schedule(650)}
  }


  const familyRepo='sky021202120212/study-data-private';
  try{
    addEventListener('hashchange',()=>{if(/^#(study|family|ghsync)=/.test(location.hash))location.reload()});
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.has('study')||params.has('ghsync')||params.has('join')){
      history.replaceState(null,'',location.pathname+location.search);
    }
    cfg=read();
    if(params.has('study')||params.get('ghsync')===familyRepo){
      const token=params.get('study')||params.get('t')||'';
      if(/^github_pat_[a-zA-Z0-9_]{30,150}$/.test(token)){
        // Scope is fixed here. No URL parameter can redirect a student's data.
        if(!cfg||cfg.mode==='github'&&cfg.repo===familyRepo){
          cfg={...cfg,mode:'github',repo:familyRepo,token,ack:cfg?.ack||0,plan:cfg?.plan||{}};
          localStorage.setItem(key,JSON.stringify(cfg));
          localStorage.setItem(key+'.seq',String(Date.now()));
          localStorage.removeItem(key+'.due');
        }
      }
    }else if(params.has('family')){
      history.replaceState(null,'',location.pathname+location.search);
      const url=new URL(params.get('family')),code=params.get('code');
      if(url.protocol==='https:'&&url.href===url.origin+'/'&&/^[\da-f]{64}$/.test(code)&&
        confirm('家长配对 · 请核对这是家里发来的地址\n'+url.origin+'\n\n本机累计作答 '+(state?.totalAnswered||0)+' 次。允许把这份学习存档和今后的答题明细自动同步给该地址的家长，并接收学习安排吗？\n陌生链接请取消。')){
        const secret=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
        cfg={mode:'server',url:url.origin,code,secret};
        localStorage.setItem(key,JSON.stringify(cfg));
      }
    }
    if(!cfg){
      box.hidden=false;
      box.textContent='本机累计 '+(state.totalAnswered||0)+' 次 · 仅保存在本机，请使用家长专属链接';
      return;
    }
    window.addEventListener('family-session-ended',()=>{if(deferredPull){nextPull=0;schedule(0)}});
    if(cfg.mode==='github'&&!cfg.sha){cfg.ack=cfg.ack||0;localStorage.setItem(key+'.seq',String(Date.now()));localStorage.removeItem(key+'.due')}
    window.familyPriority=cfg.plan?.priority;
    window.familySaved=changed;
    show(n(state.totalAnswered)?'本机可练 · 正在核对云端':'本机暂无答题 · 正在读取云端记录，可先练习');
    addEventListener('online',flush);
    addEventListener('storage',e=>{if(e.key===STORAGE_KEY){nextPull=0;schedule(100)}});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){nextPlan=0;flush()}else if(cfg.mode==='github'){localStorage.removeItem(key+'.due');flush()}});
    setInterval(()=>{if(!document.hidden)flush()},cfg.mode==='github'?30000:15000);
    flush();
  }catch{if(box){box.hidden=false;box.textContent='家庭同步未启动，请检查链接和浏览器存储'}}
})();
