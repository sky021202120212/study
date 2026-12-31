// 数学动画微课堂。只读作答记录，微课堂数据单独存入当天日志。
(() => {
  'use strict';
  const titles = {distance:'绝对值与距离', range:'不等式与区间', power:'零次幂与指数', series:'等差数列', slope:'一次函数与斜率'};
  const keys = Object.keys(titles);
  const green='#087569', orange='#b64915', ink='#143d3a';
  const label=(x,y,s,c=ink,size=16)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${size}" font-weight="700">${s}</text>`;
  const line=(x,y,X,Y,c,w=3,delay=0)=>`<path d="M${x} ${y} L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" pathLength="1" class="mmDraw" style="animation-delay:${delay}s"/>`;
  const dot=(x,y,c,open=false)=>`<circle cx="${x}" cy="${y}" r="5" fill="${open?'#fff':c}" stroke="${c}" stroke-width="2.6"/>`;
  const ticks=(center)=>Array.from({length:11},(_,i)=>{
    const x=30+26*i;
    return `<path d="M${x} 72v14" stroke="#719690" stroke-width="1.5"/>`+label(x,106,center+i-5,ink,13);
  }).join('');
  const axis=(c=0)=>'<path d="M12 79H308" stroke="#719690" stroke-width="2"/>'+ticks(c);
  const row=(title,art,caption,quiz,reveal='')=>({title,art,caption,quiz,reveal});
  const countDots=(y)=>Array.from({length:5},(_,i)=>`<g class="mmShow" style="animation-delay:${i*.28}s">${dot(108+i*26,y,green)}</g>`).join('');
  // 阶段一先演示，阶段二让学生预测，最后换一道新题。隔天从新题开始。
  function scenes(key,later){
    switch(key){
      case 'distance':
        return [
          row('负号告诉你往哪走', axis()+line(160,79,82,79,green,6)+dot(82,79,green)+label(121,49,'向左走 3 格',green),
            '从 0 走到 −3，往左走了 3 格。距离写 3，所以 |−3| = 3。'),
          row('从左边走到右边',axis()+line(82,79,160,79,green,6)+line(160,79,212,79,orange,6,.8)+dot(82,79,green)+dot(212,79,orange)+label(121,46,'3 格',green)+label(186,46,'2 格',orange),
            '从 −3 走到 2，先回到 0，再向右走。', ['总共走几格？',['1 格','5 格','−5 格'],1,'先走 3 格，又走 2 格，所以是 3 + 2 = 5 格。']),
          later ? row('两点在同一边',axis()+dot(30,79,green)+dot(108,79,orange),'两点都在 0 左边。',['从 −5 走到 −2，相距几格？',['7 格','−3 格','3 格'],2,'从 −5 向右到 −4、−3、−2，走了 3 格。'],line(30,79,108,79,green,5))
          : row('换两个点试试',axis()+dot(56,79,green)+dot(212,79,orange),'先找到 0 的位置。',['从 −4 走到 2，相距几格？',['6 格','2 格','−6 格'],0,'左边走 4 格，右边再走 2 格，一共 6 格。'],line(56,79,160,79,green,5)+line(160,79,212,79,orange,5,.7))
        ];
      case 'range': {
        const marks=axis()+dot(160,79,ink);
        const ends=dot(82,79,orange,true)+dot(238,79,orange,true);
        return [
          row('小于，留在中间', marks+line(160,79,82,79,green,6)+line(160,79,238,79,green,6)+ends+label(160,43,'−3 < x < 3',green,20),
            '|x| < 3 就是离 0 不到 3 格。−3 和 3 刚好到边，画空心圈，不算进去。'),
          row('大于，走向两边',marks+line(82,79,15,79,green,6)+line(238,79,305,79,green,6)+ends+label(160,43,'x < −3  或  x > 3',green,19),
            '|x| > 3 要离 0 超过 3 格。想一想，负数也能离得很远吗？',
            ['哪一个满足 |x| > 3？',['−4','0','3'],0,'−4 离 0 有 4 格。0 太近，3 又刚好在边上。'],dot(56,79,orange)+label(56,63,'−4',orange)),
          later ? row('多了一个等号',axis()+dot(108,79,green)+dot(212,79,green),'实心点表示两个端点也算。',['满足 |x| ≤ 2 的整数有几个？',['3 个','4 个','5 个'],2,'从 −2 数到 2，别漏掉 0，一共是 −2、−1、0、1、2。'],countDots(79))
          : row('把中心换成 10℃',axis(10)+dot(160,79,green)+label(160,42,'相差不到 3℃',green,18),'这次以 10 为中心，看看哪些整数够近。',['与 10℃ 相差不到 3℃ 的整数温度有几种？',['7 种','5 种','6 种'],1,'7℃ 和 13℃ 刚好差 3℃，都要去掉。只剩 8、9、10、11、12，共 5 种。'],dot(82,79,orange,true)+dot(238,79,orange,true)+countDots(79))
        ];
      }
      case 'power': {
        const chain=label(54,84,'2² = 4',ink,21)+line(93,77,124,77,green)+label(108,52,'÷ 2',green)+label(160,84,'2¹ = 2',green,21);
        return [
          row('指数少 1，除一次', chain,'2² 是两个 2 相乘，得 4。去掉一个 2，就用 4 ÷ 2，剩下 2。'),
          row('再除一次，会变成几？',chain+line(196,77,227,77,orange,3,.8)+label(211,52,'÷ 2',orange)+label(266,84,'2⁰ = ?',orange,21),
            '从 2¹ 走到 2⁰，再把刚才的 2 除以 2。',['2⁰ 等于几？',['0','2','1'],2,'2 ÷ 2 = 1。任何非零数的零次幂都等于 1。']),
          later ? row('负数也试试',label(160,81,'(−6)⁰ + 2²',green,32),'先算两个幂，最后相加。',['结果是多少？',['5','3','4'],0,'−6 不是 0，所以 (−6)⁰ = 1。再加 2 × 2，得 5。'])
          : row('底数换了，规律还在',label(160,81,'5⁰ + 3',green,34),'先看小小的指数，再算加法。',['结果是多少？',['3','4','8'],1,'5 ÷ 5 = 1，所以 5⁰ = 1。最后 1 + 3 = 4。'])
        ];
      }
      case 'series': {
        const seats=[2,4,6,8].map((n,i)=>{
          const x=58+68*i;
          return line(x,108,x,108-8*n,i===0||i===3?green:orange,26,.25*i)+label(x,89-8*n,n)+label(x,140,`第${i+1}排`,ink,13);
        }).join('');
        return [
          row('四排座位，只加三次',seats,'第 1 排已经有 2 个座位。每往后一排多 2 个，到第 4 排只加了 3 次。'),
          row('总数可以两头配对',seats+line(58,8,262,8,green,3,.85)+line(126,29,194,29,orange,3,1.2),
            '首尾 2 + 8 = 10，中间 4 + 6 也等于 10。',['四排一共几个座位？',['10 个','20 个','40 个'],1,'4 排配成了 2 对，每对 10 个，所以一共是 20 个。']),
          later ? row('只求最后一排',label(160,82,'3   →   6   →   9   →   ?',green,23),'第 1 排有 3 座，每排多 3 座。',['第 4 排有几个座位？',['15 个','30 个','12 个'],2,'从第 1 排到第 4 排只加三次。3 + 3 × 3 = 12。'])
          : row('换成五排，怎么算？',[3,5,7,9,11].map((n,i)=>label(50+i*55,81,n,ink,23)).join('')+line(50,48,270,48,green)+line(105,98,215,98,orange,3,.6),'两头配对，中间还剩一个 7。',['这五排一共几个座位？',['35 个','28 个','11 个'],0,'两对各 14 个，再加中间的 7 个。也可以用平均每排 (3 + 11) ÷ 2 = 7，乘 5 排。'])
        ];
      }
      case 'slope': {
        const graph=`<path d="M92 13V148H285" stroke="#81a39f" stroke-width="2" fill="none"/>`+
          line(111,112,149,36,ink)+dot(111,112,ink)+dot(149,36,ink)+label(59,98,'(1, 2)')+label(191,28,'(3, 6)')+
          line(111,112,149,112,green,5,.45)+label(134,140,'向右 2',green);
        return [
          row('先看横着走多远',graph,'从左边的点走到右边的点。横坐标从 1 到 3，向右走了 3 − 1 = 2。'),
          row('每往右 1，升高多少？',graph+line(149,112,149,36,orange,5,1)+label(191,82,'向上 4',orange),
            '纵坐标从 2 到 6，升了 4。斜率就是上升的量除以向右的量。',['向右 2，升高 4，斜率是多少？',['2','½','4'],0,'4 ÷ 2 = 2。平均每往右 1，就升高 2。']),
          later ? row('从坐标读变化',label(160,83,'(2, 1)   →   (5, 10)',green,24),'两个坐标都用右边的数减左边的数。',['这条直线的斜率是多少？',['9','3','⅓'],1,'向右 5 − 2 = 3，向上 10 − 1 = 9，斜率为 9 ÷ 3 = 3。'])
          : row('下坡时，方向变了',line(130,25,181,127,ink)+label(93,34,'(1, 7)')+label(221,132,'(4, 1)'),'向右 3，向下 6。向下要用负数表示。',['这条直线的斜率是多少？',['2','−½','−2'],2,'向下 6，变化量是 −6。斜率为 −6 ÷ 3 = −2。'],line(130,25,181,25,green,4)+line(181,25,181,127,orange,4,.65)+label(207,79,'−6',orange))
        ];
      }
    }
  }

  // 只匹配这些画面能够解释的题目，不把二次不等式或其他函数混进来。
  function topic(a){
    if(a?.subj!=='math')return;
    const t=String(a.question||a.q||'').replace(/\s/g,'').replace(/[∣｜]/g,'|');
    if(/斜率|一次函数/.test(t)&&!/切线|垂直|平行|导数/.test(t))return 'slope';
    if(/等差|公差/.test(t)||a.adaptiveFamily==='sequence')return 'series';
    if(/相差不到|离刻度.*超过|距离严格小于|(\|x([+−-]\d+)?\||绝对值)[<>≤≥]|绝对值不等式/.test(t))return 'range';
    if(/数轴.*(相距|距离|基准点)|绝对值|\|[−-]?\d+\||\|x\|=/.test(t))return 'distance';
    if(!/log|对数/.test(t)&&/⁰|零次幂|\^0/.test(t))return 'power';
  }

  function needsHelp(key){
    // 本题已由 logAttempt 写入。看最近 7 天，独立答对后重新累计。
    const history=state.attempts, since=getTodayDateKey(-6);
    for(let i=history.length-2;i>=0;i--){
      const a=history[i];
      if(studyDay(a)<since||topic(a)!==key)continue;
      if(a.solo)return false;
      if(a.guided)continue;
      if(a.right===false||a.result==='不会或空白'||a.result==='独立答错')return true;
    }
    return false;
  }
  const record=(key,date=getTodayDateKey())=>state.journals?.[date]?.['mini_'+key]||{};
  function due(key){
    if(record(key).checked||record(key).reviewed)return false;
    for(let i=1;i<=3;i++){
      const past=record(key,getTodayDateKey(-i));
      if(past.reviewed)return false;
      if(past.checked)return true;
    }
    return false;
  }
  function menu(){
    const list=keys.filter(due);
    return `<div class="mmMenu">
      ${list.map(k=>`<button data-mini="${k}" data-review>隔天试一题 · ${titles[k]} ›</button>`).join('')}
      <details><summary>数学动画微课堂 · 5 讲</summary>
      <div>自己点着看，练习不计分</div>${keys.map(k=>`<button data-mini="${k}">▷　${titles[k]}</button>`).join('')}</details></div>`;
  }
  function report(){
    return keys.flatMap(key=>{
      const r=record(key);
      if(!r.at)return [];
      const parts=[];
      if(r.auto)parts.push('错题后打开');
      if(r.checked)parts.push('换题首答'+(r.first?'正确':'需帮助'));
      if(r.reviewed)parts.push((r.assisted?'隔天重看后':'隔天')+'首答'+(r.later?'正确':'需帮助'));
      if(r.vote)parts.push(r.vote==='yes'?'看懂了':'还没懂');
      if(!r.checked&&!r.reviewed)parts.push('未做换题');
      return ['微课堂 · '+titles[key]+'　'+parts.join(' · ')];
    });
  }
  function offer(q,right){
    const key=topic(q);
    if(right||q.lesson||!key||record(key).reviewed||record(key).auto||record(key).checked||!needsHelp(key))return false;
    return openLesson(key,'auto');
  }
  function openLesson(key,source){
    if(!keys.includes(key)||document.getElementById('mathMini')||typeof window.HTMLDialogElement?.prototype.showModal!=='function')return false;
    const date=getTodayDateKey();
    const later=source==='review', lesson=scenes(key,later);
    let step=later?2:0, assisted=false;
    const answers=[], dialog=document.createElement('dialog');
    dialog.id='mathMini';
    dialog.setAttribute('aria-labelledby','mmTitle');
    function save(patch){
      if(getTodayDateKey()!==date)return;
      const j=journal();
      j['mini_'+key]={...record(key,date),...patch,at:Date.now()};
      saveState();
    }
    function paint(){
      const {title,art,caption,quiz,reveal}=lesson[step];
      const picked=answers[step], tried=picked!==undefined, ok=tried&&picked===quiz[2];
      const vote=record(key,date).vote;
      dialog.innerHTML=`<div class="mmTop"><b>${later?'隔天试一题':'动画微课堂'}　·　${titles[key]}</b>
        <button data-act="close">${source==='auto'?'跳过':'关闭'} ×</button></div>
        <div class="mmSteps">${lesson.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>
        <section class="mmPage">
        <small>${step===0?'01　看一看':step===1?'02　动手试':'03　换一题'}　·　不计分</small>
        <h2 id="mmTitle" tabindex="-1">${title}</h2>
        <svg viewBox="0 0 320 154" aria-hidden="true">${art}${tried?reveal:''}</svg>
        <p>${caption}</p>
        ${quiz?`<b>${quiz[0]}</b><div class="mmOptions">${quiz[1].map((s,i)=>
          `<button data-pick="${i}" class="${picked===i?(ok?'good':'retry'):''}" ${ok?'disabled':''}>${s}</button>`).join('')}</div>`:''}
        <div role="status">${tried?`<p class="mmNote">${ok?'答对了！':'换个想法。'}${quiz[3]}${ok?'':' 再点一次试试。'}</p>`:''}</div>
        ${step===1&&tried&&!ok?`<button data-vote="no" aria-pressed="${vote==='no'}">${vote==='no'?'已记下，可以先跳过':'这一步还没懂'}</button>`:''}
        ${step===2&&tried?`<b>这一讲看明白了吗？</b><div class="mmOptions">
          <button data-vote="yes" aria-pressed="${vote==='yes'}">看懂了</button>
          <button data-vote="no" aria-pressed="${vote==='no'}">还没懂</button></div>
          ${vote?`<small>${vote==='yes'?'已记下，谢谢你！':'已记下。可以从头再看，也可以先歇一下。'}</small>`:''}`:''}
        </section><div class="mmNav">
          <button data-act="back">${step===0?'重播':step===2&&later&&!assisted?'看讲解':'上一步'}</button>
          ${step===2?`<button data-act="reset">从头看</button>`:''}
          <button class="mmPrimary" data-act="${step===2?'close':'next'}" ${step===1&&!ok?'disabled':''}>${step===2?(source==='auto'?'回到练习':'完成'):'下一步 →'}</button>
        </div>`;
      dialog.querySelector('h2').focus({preventScroll:true});
      dialog.scrollTop=0;
    }
    function close(){
      dialog.close();
      dialog.remove();
      if(source!=='auto'&&!session)refreshVisibleStudyPage();
    }
    dialog.addEventListener('cancel',ev=>{ev.preventDefault();close()});
    dialog.addEventListener('click',ev=>{
      const button=ev.target.closest('button');
      if(!button||button.disabled)return;
      const {act,pick,vote}=button.dataset;
      if(act==='close')return close();
      if(act==='reset'||(act==='back'&&later&&step===2&&!assisted)){
        step=0; assisted=true; answers.length=0;
      }else if(act==='back')step=Math.max(0,step-1);
      else if(act==='next')step++;
      else if(pick!==undefined){
        answers[step]=Number(pick);
        if(step===2){
          const success=answers[2]===lesson[2].quiz[2], r=record(key,date);
          if(later&&!r.reviewed)save({reviewed:true,later:success,assisted});
          if(!later&&!r.checked)save({checked:true,first:success});
        }
      }else if(vote)save({vote});
      paint();
      if(pick!==undefined||vote){
        const target=dialog.querySelector(vote?'[aria-pressed=true]':'.mmNote');
        if(target.getBoundingClientRect().bottom>dialog.querySelector('.mmNav').getBoundingClientRect().top)
          target.scrollIntoView({block:'center'});
      }
    });
    document.body.append(dialog);
    dialog.showModal();
    paint();
    if(source==='auto')save({auto:true});
    return true;
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-mini]');
    if(b)openLesson(b.dataset.mini,b.hasAttribute('data-review')?'review':'manual');
  });
  window.MathMini={menu,report,offer};
})();
