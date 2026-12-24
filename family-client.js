// Pairing is separate from exported learning data.
// Supports both Mode 1 (Z4 / self-hosted HTTPS server: #family=...) and Mode 2 (private GitHub repository, private study link)
(()=>{
  const key='study.family.v1', box=document.getElementById('family');
  let cfg, timer, busy=false, message='', conflict=null, rerun=false, nextPlan=0;
  const read=()=>JSON.parse(localStorage.getItem(key)||'null');
  const toB64=s=>btoa(unescape(encodeURIComponent(s)));
  const fromB64=s=>decodeURIComponent(escape(atob(String(s||'').replace(/\s+/g,''))));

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
    if(conflict){
      const restore=document.createElement('button');
      restore.className='btn btn-outline';
      restore.textContent='核对并恢复云端进度';
      restore.onclick=()=>{
        const {data,sha}=conflict;
        const local=localStorage.getItem(STORAGE_KEY);
        if(!confirm('云端 '+data.updatedAt+' · '+data.snapshot.totalAnswered+' 次作答，本机 '+(state.totalAnswered||0)+' 次。恢复将替换本机进度，不合并。本机原记录会保留备份。继续吗？'))return;
        try{
          if(local)localStorage.setItem(key+'.rollback',local);
          localStorage.setItem(STORAGE_KEY,JSON.stringify(data.snapshot));
          cfg.sha=sha;cfg.ack=sequence();cfg.when=data.updatedAt;
          localStorage.setItem(key,JSON.stringify(cfg));
          location.reload();
        }catch{show('恢复失败，请检查本机存储空间')}
      };
      const backup=document.createElement('button');
      backup.className='btn btn-outline';
      backup.textContent='复制本机存档码';
      backup.onclick=()=>copyText(toB64(localStorage.getItem(STORAGE_KEY)||JSON.stringify(state)),'已复制本机存档码');
      box.append(restore,backup);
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

  async function sendServer(path,body){
    const r=await fetch(cfg.url+'/'+path,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
      headers:{Authorization:'Bearer '+cfg.secret,'Content-Type':'application/json'},
      signal:AbortSignal.timeout(12000),body:JSON.stringify(body)});
    if(!r.ok)throw r.status;
    return r.json();
  }

  async function ghReq(path,method='GET',body=null){
    const headers={Authorization:'Bearer '+cfg.token};
    if(body)headers['Content-Type']='application/json';
    const url='https://api.github.com/repos/'+cfg.repo+(path?'/contents/'+path:'')+(method==='GET'?'?t='+Date.now():'');
    const r=await fetch(url,{
      method,redirect:'error',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',headers,
      signal:AbortSignal.timeout(15000),body:body?JSON.stringify(body):undefined
    });
    if(r.status===404&&method==='GET'&&path)return null;
    if(!r.ok)throw r.status;
    return r.json();
  }

  function schedule(delay=600){
    clearTimeout(timer);timer=setTimeout(flush,delay);
  }

  const sequence=()=>Number(localStorage.getItem(key+'.seq')||1);
  const dateOf=data=>data.day||String(data.updatedAt||'').slice(0,10).split(' ')[0].replaceAll('/','-').split('-').map(x=>x.padStart(2,'0')).join('-');
  async function put(path,data,sha){
    if(read()?.token!==cfg.token)throw 401;
    const result=await ghReq(path,'PUT',{message:'study snapshot',content:toB64(JSON.stringify(data)),sha});
    if(!result?.content?.sha||!result?.commit?.sha)throw 502;
    return result.content.sha;
  }
  function blank(s){
    return s?.totalAnswered===0 && !s.totalCorrect && !s.pet && !s.xp && !s.growth &&
      !['attempts','focus','completedLevels','drillsCompleted','examRecords','mistakes','paperScores','dayChecks','essayChecklist','familyTasks','vouchers','customQuestions'].some(k=>Object.keys(s[k]||{}).length) &&
      !Object.values(s.journals||{}).some(j=>j?.all);
  }
  async function syncSnapshot(raw,seq){
    const file=await ghReq('latest.json');
    const snapshot=JSON.parse(raw);
    const day=getTodayDateKey();
    const previous=file&&JSON.parse(fromB64(file.content));
    if(file&&(!file.sha||!Number.isSafeInteger(previous?.snapshot?.totalAnswered)))throw 422;
    const old=previous?.snapshot;
    const same=old&&JSON.stringify(old)===raw;
    const known=cfg.sha?cfg.sha===file?.sha:cfg.ack&&cfg.ack===previous?.seq;
    const tail=old?.attempts?.at(-1);
    const extendsOld=tail&&snapshot.attempts?.some(a=>a.at===tail.at&&a.question===tail.question&&a.result===tail.result);
    const lostAttempts=tail&&!extendsOld&&snapshot.totalAnswered-old.totalAnswered<200;
    const migrating=!cfg.sha&&extendsOld&&snapshot.totalAnswered>old.totalAnswered;
    if(snapshot.totalAnswered===0&&(!old||blank(old))){
      conflict=null;cfg.ack=seq;cfg.when=null;return;
    }
    const divergent=old&&!blank(old)&&(old.totalAnswered>snapshot.totalAnswered||
        lostAttempts||(!known&&!migrating));
    if(!same&&((!file&&cfg.sha)||divergent)){
      conflict=file?{data:previous,sha:file.sha}:null;
      throw 412;
    }
    conflict=null;
    const oldDay=previous&&dateOf(previous);
    if(oldDay&&/^\d{4}-\d\d-\d\d$/.test(oldDay)&&oldDay<day){
      const path='history/'+oldDay+'.json';
      if(!await ghReq(path))await put(path,previous);
    }
    const payload={updatedAt:new Date().toLocaleString('zh-CN',{hour12:false}),day,seq,snapshot,topics:focusNames};
    cfg.sha=same?file.sha:await put('latest.json',payload,file?.sha);
    cfg.ack=seq;
    cfg.when=same?previous.updatedAt:payload.updatedAt;
  }

  async function flushGitHub(){
    const raw=localStorage.getItem(STORAGE_KEY),seq=sequence();
    const pending=raw&&seq!==cfg.ack;
    const upload=pending&&Date.now()>=Number(localStorage.getItem(key+'.due')||0);
    if(!upload&&Date.now()<nextPlan)return;
    if(!/^[\w.-]+\/[\w.-]+$/.test(cfg.repo)||(await ghReq('')).private!==true)throw 403;
    let planFailed=false;
    if(Date.now()>=nextPlan){
      try{
        const file=await ghReq('plan.json');
        const plan=file?JSON.parse(fromB64(file.content)):{};
        cfg.plan={priority:['cn','math','en'].includes(plan.priority)?plan.priority:'',note:String(plan.note||'').slice(0,120),task:plan.task};
        window.familyPriority=cfg.plan.priority;
        nextPlan=Date.now()+29000;
        if(read()?.token===cfg.token)localStorage.setItem(key,JSON.stringify(cfg));
      }catch{planFailed=true}
    }
    if(upload)await syncSnapshot(raw,seq);
    else if(!raw){
      const file=await ghReq('latest.json');
      if(file){
        const data=JSON.parse(fromB64(file.content));
        if(!file.sha||!Number.isSafeInteger(data?.snapshot?.totalAnswered))throw 422;
        if(!blank(data.snapshot)){conflict={data,sha:file.sha};throw 412;}
      }
    }
    if(read()?.token!==cfg.token)return;
    localStorage.setItem(key,JSON.stringify(cfg));
    const status=conflict?'云端与本机进度不同，已暂停上传':raw&&sequence()!==cfg.ack?'本机已保存，等待上传':cfg.when?'已同步 '+cfg.when:'已连接，等待答题';
    show(status+(planFailed?' · 留言暂未刷新':''));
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
      show(e===412?'进度不同，已暂停上传，请核对云端':e===422?'云端存档异常，已暂停上传':e===404||e===403?'请检查私有库和读写权限，未确认同步':e===401?'配对或令牌已过期，请重新配对':e===409?'同步冲突，正在自动重试':e===413?'存档过大，暂未上传':'网络波动，本机已保存，联网后自动补传');
      if(e===409&&cfg.mode==='github')schedule(2000);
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
    if(!defer){show(conflict?'进度不同，已暂停上传':'待同步');schedule(800)}
  }


  const familyRepo='sky021202120212/study-data-private';
  try{
    addEventListener('hashchange',()=>{if(/^#(study|family|ghsync)=/.test(location.hash))location.reload()});
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.has('study')||params.has('ghsync')||params.has('join')){
      history.replaceState(null,'',location.pathname+location.search);
    }
    cfg=read();
    if(params.has('study')){
      const token=params.get('study');
      if(/^github_pat_[a-zA-Z0-9_]{30,150}$/.test(token)){
        // Scope is fixed here. No URL parameter can redirect a student's data.
        if(!cfg||cfg.mode==='github'&&cfg.repo===familyRepo){
          cfg={...cfg,mode:'github',repo:familyRepo,token,ack:0,plan:cfg?.plan||{}};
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
    if(cfg.mode==='github'&&!cfg.sha){cfg.ack=cfg.ack||0;localStorage.setItem(key+'.seq',String(Date.now()));localStorage.removeItem(key+'.due')}
    window.familyPriority=cfg.plan?.priority;
    window.familySaved=changed;
    show('正在连接');
    addEventListener('online',flush);
    addEventListener('storage',e=>{if(e.key===STORAGE_KEY)schedule()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){nextPlan=0;flush()}else if(cfg.mode==='github'){localStorage.removeItem(key+'.due');flush()}});
    setInterval(()=>{if(!document.hidden)flush()},cfg.mode==='github'?30000:15000);
    flush();
  }catch{if(box){box.hidden=false;box.textContent='家庭同步未启动，请检查链接和浏览器存储'}}
})();
