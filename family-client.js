// Pairing is separate from exported learning data.
// Supports both Mode 1 (Z4 / self-hosted HTTPS server: #family=...) and Mode 2 (Zero-server Private GitHub Repo: #ghsync=owner/repo&t=TOKEN)
(()=>{
  const key='study.family.v1', box=document.getElementById('family');
  let cfg, timer, busy=false, message='';
  const read=()=>JSON.parse(localStorage.getItem(key)||'null');
  const toB64=s=>btoa(unescape(encodeURIComponent(s)));
  const fromB64=s=>decodeURIComponent(escape(atob(String(s||'').replace(/\s+/g,''))));

  function show(text){
    message=text;
    if(!box)return;
    box.hidden=false;
    const status=document.createElement('button');
    status.textContent='家庭同步 · '+message+'  ›';
    status.style='background:none;border:none;color:inherit;font:inherit;padding:4px 0;cursor:pointer';
    status.onclick=()=>{
      const target=cfg.mode==='github'?('GitHub私有库 '+cfg.repo):cfg.url;
      if(confirm('同步目标：'+target+'\n向家长同步本机学习存档和答题明细。\n确定要停止同步吗？本机和已上传的记录会保留。')){
        localStorage.removeItem(key);location.reload();
      }
    };
    box.replaceChildren(status);
    const p=cfg.plan||{};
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
    const url='https://api.github.com/repos/'+cfg.repo+'/contents/'+path+(method==='GET'?'?t='+Date.now():'');
    const r=await fetch(url,{
      method,mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',headers,
      signal:AbortSignal.timeout(15000),body:body?JSON.stringify(body):undefined
    });
    if(r.status===404)return null;
    if(!r.ok)throw r.status;
    return r.json();
  }

  function schedule(delay=600){
    clearTimeout(timer);timer=setTimeout(flush,delay);
  }

  async function flushGitHub(){
    const raw=localStorage.getItem(STORAGE_KEY);
    const seq=Number(localStorage.getItem(key+'.seq')||1);
    const upload=!!raw&&seq!==cfg.ack;
    if(upload){
      const existing=await ghReq('latest.json','GET');
      const payload={
        updatedAt:new Date().toLocaleString('zh-CN',{hour12:false}),
        seq,
        snapshot:JSON.parse(raw),
        topics:typeof focusNames!=='undefined'?focusNames:[]
      };
      const putBody={
        message:'sync '+new Date().toISOString().slice(0,16).replace('T',' '),
        content:toB64(JSON.stringify(payload))
      };
      if(existing&&existing.sha)putBody.sha=existing.sha;
      await ghReq('latest.json','PUT',putBody);
      if(read()?.token!==cfg.token)return;
      cfg.ack=seq;
      cfg.when=new Date().toLocaleString('zh-CN',{hour12:false});
    }
    try{
      const planFile=await ghReq('plan.json','GET');
      if(planFile&&planFile.content){
        const plan=JSON.parse(fromB64(planFile.content));
        if(plan&&typeof plan==='object'){
          cfg.plan={priority:plan.priority||'',note:String(plan.note||'').slice(0,120)};
          window.familyPriority=cfg.plan.priority;
        }
      }
    }catch{}
    localStorage.setItem(key,JSON.stringify(cfg));
    if(seq!==Number(localStorage.getItem(key+'.seq')||1))schedule(1200);
    else show(cfg.when?'已同步 '+cfg.when:'已连接私有云，等待答题');
  }

  async function flush(){
    const cur=read();
    if(busy||!cfg||!cur)return;
    if(cfg.mode==='github'?cur.token!==cfg.token:cur.secret!==cfg.secret)return;
    busy=true;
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
      show(e===401||e===403?'配对或令牌已过期，请重新配对':e===409?'同步冲突，正在自动重试':e===413?'存档过大，暂未上传':'网络波动，本机已保存，联网后自动补传');
      if(e===409&&cfg.mode==='github')schedule(2000);
    }finally{busy=false}
  }

  function changed(){
    const cur=read();
    if(!cfg||!cur)return;
    if(cfg.mode==='github'?cur.token!==cfg.token:cur.secret!==cfg.secret)return;
    localStorage.setItem(key+'.seq',String(Math.max(Date.now(),Number(localStorage.getItem(key+'.seq')||0)+1)));
    show('待同步');schedule(800);
  }

  try{
    addEventListener('hashchange',()=>{if(location.hash.startsWith('#family=')||location.hash.startsWith('#ghsync='))location.reload()});
    cfg=read();
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.has('ghsync')){
      history.replaceState(null,'',location.pathname+location.search);
      const repo=String(params.get('ghsync')||'').trim();
      const token=String(params.get('t')||'').trim();
      if(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)&&token.length>=20&&
        confirm('家长云同步配对 · 请确认这是家里发来的专属链接\n私有仓库：'+repo+'\n\n本机累计作答 '+(state?.totalAnswered||0)+' 次。开启后，你的学习进度和答题记录会自动加密同步给家长，并接收家里的学习留言。\n确认开启吗？')){
        cfg={mode:'github',repo,token,ack:0,plan:{}};
        localStorage.setItem(key,JSON.stringify(cfg));
        localStorage.setItem(key+'.seq',String(Date.now()));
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
    if(!cfg)return;
    window.familyPriority=cfg.plan?.priority;
    window.familySaved=changed;
    show('正在连接');
    addEventListener('online',flush);
    addEventListener('storage',e=>{if(e.key===STORAGE_KEY)schedule()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});
    setInterval(()=>{if(!document.hidden)flush()},cfg.mode==='github'?30000:15000);
    flush();
  }catch{if(box){box.hidden=false;box.textContent='家庭同步未启动，请检查链接和浏览器存储'}}
})();
