// Pairing is separate from exported learning data.
(()=>{
  const key='study.family.v1', box=document.getElementById('family');
  let cfg, timer, busy=false, message='';
  const read=()=>JSON.parse(localStorage.getItem(key)||'null');
  function show(text){
    message=text;
    box.hidden=false;
    const status=document.createElement('button');
    status.textContent='家庭同步 · '+message+'  ›';
    status.style='background:none;border:none;color:inherit;font:inherit;padding:4px 0;cursor:pointer';
    status.onclick=()=>{
      if(confirm('同步地址 '+cfg.url+'\n向家长同步本机学习存档和答题明细。\n确定要停止同步吗？本机和已上传的记录会保留。')){
        localStorage.removeItem(key);location.reload();
      }
    };
    box.replaceChildren(status);
    const p=cfg.plan||{};
    if(p.priority||p.note){
      const tip=document.createElement('div');
      tip.style='padding:10px 14px;border-radius:15px;background:#e4f1e9;color:#184f46;overflow-wrap:anywhere';
      tip.textContent='家里的留言　'+(p.note||'');
      if(subjectLabel[p.priority]){
        const btn=document.createElement('button');btn.className='btn btn-outline';btn.style.margin='6px';
        btn.textContent='练一组'+subjectLabel[p.priority]+' →';btn.onclick=()=>startRandomQuiz(p.priority);
        tip.append(btn);
      }
      box.append(tip);
    }
  }
  async function send(path,body){
    const r=await fetch(cfg.url+'/'+path,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
      headers:{Authorization:'Bearer '+cfg.secret,'Content-Type':'application/json'},
      signal:AbortSignal.timeout(12000),body:JSON.stringify(body)});
    if(!r.ok)throw r.status;
    return r.json();
  }
  function schedule(delay=400){
    clearTimeout(timer);timer=setTimeout(flush,delay);
  }
  async function flush(){
    if(busy||!cfg||read()?.secret!==cfg.secret)return;
    busy=true;
    try{
      if(cfg.code){
        await send('claim',{code:cfg.code});
        if(read()?.secret!==cfg.secret)return;
        delete cfg.code;localStorage.setItem(key,JSON.stringify(cfg));
      }
      const raw=localStorage.getItem(STORAGE_KEY);
      const seq=Number(localStorage.getItem(key+'.seq')||1);
      const upload=!!raw&&seq!==cfg.ack;
      const plan=await send(upload?'sync':'plan',upload?{seq,snapshot:JSON.parse(raw),topics:focusNames}:{});
      if(read()?.secret!==cfg.secret)return;
      cfg.plan=plan;
      if(upload){cfg.ack=seq;cfg.when=new Date().toLocaleString('zh-CN',{hour12:false})}
      localStorage.setItem(key,JSON.stringify(cfg));
      window.familyPriority=plan.priority;
      if(seq!==Number(localStorage.getItem(key+'.seq')||1))schedule();
      else show(cfg.when?'已保存 '+cfg.when:'已连接，等待答题');
    }catch(e){
      show(e===403?'配对已过期或解除，请重新配对':e===409?'旧进度受保护，请核对存档':e===413?'存档过大，暂未上传':'连接中断，本机保留，联网重试');
    }finally{busy=false}
  }
  function changed(){
    if(!cfg||read()?.secret!==cfg.secret)return;
    localStorage.setItem(key+'.seq',String(Math.max(Date.now(),Number(localStorage.getItem(key+'.seq')||0)+1)));
    show('待上传');schedule();
  }
  try{
    addEventListener('hashchange',()=>{if(location.hash.startsWith('#family='))location.reload()});
    cfg=read();
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.has('family')){
      history.replaceState(null,'',location.pathname+location.search);
      const url=new URL(params.get('family')),code=params.get('code');
      if(url.protocol==='https:'&&url.href===url.origin+'/'&&/^[\da-f]{64}$/.test(code)&&
        confirm('家长配对 · 请核对这是家里发来的地址\n'+url.origin+'\n\n本机累计作答 '+state.totalAnswered+' 次。允许把这份学习存档和今后的答题明细自动同步给该地址的家长，并接收学习安排吗？\n陌生链接请取消。')){
        const secret=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
        cfg={url:url.origin,code,secret};
        localStorage.setItem(key,JSON.stringify(cfg));
      }
    }
    if(!cfg)return;
    window.familyPriority=cfg.plan?.priority;
    window.familySaved=changed;
    show('正在连接');
    addEventListener('online',flush);
    addEventListener('storage',e=>{if(e.key===STORAGE_KEY) schedule()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});
    setInterval(()=>{if(!document.hidden)flush()},15000);
    flush();
  }catch{box.hidden=false;box.textContent='家庭同步未启动，请检查链接和浏览器存储'}
})();