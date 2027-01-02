// 数学动画微课堂。只读作答记录，微课堂数据单独存入当天日志。
(() => {
  'use strict';
  const titles = {distance:'绝对值与距离',middle:'找中点',range:'绝对值不等式',power:'零次幂',divide:'同底数幂相除',growth:'倍数与对数',index:'求第几天',step:'求公差',nth:'求某一排',series:'等差数列求和',slope:'两点求斜率'};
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
  // 阶段一先演示，阶段二让学生预测，最后换一道新题。隔天从新题开始。
  function basic(key){
    switch(key){
      case 'distance':
        return [
          row('负号告诉你往哪走', axis()+line(160,79,82,79,green,6)+dot(82,79,green)+label(121,49,'向左走 3 格',green),
            '两条竖线问的是离 0 多远。从 0 往左到 −3，走了 3 格。距离写 3，所以 |−3| = 3。'),
          row('从左边走到右边',axis()+line(82,79,160,79,green,6)+line(160,79,212,79,orange,6,.8)+dot(82,79,green)+dot(212,79,orange)+label(121,46,'3 格',green)+label(186,46,'2 格',orange),
            '从 −3 走到 2，先回到 0，再向右走。', ['总共走几格？',['1 格','5 格','−5 格'],1,'先走 3 格，又走 2 格，所以是 3 + 2 = 5 格。'])
        ];
      case 'range': {
        const marks=axis()+dot(160,79,ink);
        const ends=dot(82,79,orange,true)+dot(238,79,orange,true);
        return [
          row('离 0 不到 3 格', marks+line(160,79,82,79,green,6)+line(160,79,238,79,green,6)+ends+label(160,43,'−3 < x < 3',green,20),
            '|x| 表示 x 离 0 有几格。|x| < 3 就要站在 −3 和 3 中间。−3 和 3 刚好到边，画空心圈，不算进去。'),
          row('超过 3 格，往两边找',marks+line(82,79,15,79,green,6)+line(238,79,305,79,green,6)+ends+label(160,43,'x < −3  或  x > 3',green,19),
            '|x| > 3 要离 0 超过 3 格。想一想，负数也能离得很远吗？',
            ['哪一个满足 |x| > 3？',['−4','0','3'],0,'−4 离 0 有 4 格。0 太近，3 又刚好在边上。看到“不超过”，边上的数也算。'],dot(56,79,orange)+label(56,63,'−4',orange))
        ];
      }
      case 'power': {
        const chain=label(54,84,'2² = 4',ink,21)+line(93,77,124,77,green)+label(108,52,'÷ 2',green)+label(160,84,'2¹ = 2',green,21);
        return [
          row('从两个 2 变回一个 2', chain,'2² 右上角的 2 说的是两个 2 相乘，2 × 2 = 4。去掉一个 2，就用 4 ÷ 2，剩下 2。'),
          row('再除一次，会变成几？',chain+line(196,77,227,77,orange,3,.8)+label(211,52,'÷ 2',orange)+label(266,84,'2⁰ = ?',orange,21),
            '从 2¹ 走到 2⁰，再把刚才的 2 除以 2。',['2⁰ 等于几？',['0','2','1'],2,'2 ÷ 2 = 1。任何非零数的零次幂都等于 1。'])
        ];
      }
      case 'slope': {
        const graph=`<path d="M92 12V150H285" stroke="#81a39f" stroke-width="2" fill="none"/>`+
          Array.from({length:7},(_,i)=>`<path d="M92 ${17+i*19}h133 M${111+i*19} 17v133" stroke="#badad2" fill="none"/>`).join('')+
          line(111,112,149,36,ink)+dot(111,112,ink)+dot(149,36,ink)+label(59,98,'(1, 2)')+label(191,28,'(3, 6)')+
          line(111,112,149,112,green,5,.45)+label(134,140,'向右 2',green);
        return [
          row('括号里，先看第一个数',graph,'(1, 2) 里，前一个数管左右，后一个数管上下。从 (1, 2) 到 (3, 6)，先看前面的数，从 1 到 3，向右走 2 格。'),
          row('每往右 1，升高多少？',graph+line(149,112,149,36,orange,5,1)+label(191,82,'向上 4',orange),
            '再看后面的数，从 2 到 6，升了 4 格。把升高的 4 格平分给向右的 2 格。每往右 1 格，高度变多少，就是斜率。',['向右 2，升高 4，斜率是多少？',['2','½','4'],0,'4 ÷ 2 = 2。平均每往右 1，就升高 2。向下走时，高度变化写负数。'])
        ];
      }
    }
  }

  const show=(art,delay)=>`<g class="mmShow" style="animation-delay:${delay}s">${art}</g>`;
  const bubble=(x,y,s,c=green)=>`<rect x="${x-22}" y="${y-22}" width="44" height="44" rx="13" fill="${c}"/>`+label(x,y+7,s,'white',20);
  // 每一条连线代表一次变化，起点本身不算一次。
  function path(values,change,unit='天',start=1){
    return values.map((v,i)=>{
      const space=244/(values.length-1),x=38+i*space,delay=i*.85;
      const link=i?line(x-space+23,70,x-24,70,orange,3,delay-.8)+show(label(x-space/2,36,change,orange,16),delay-.8):'';
      return link+show(bubble(x,70,v,i?green:ink)+label(x,122,unit==='轮'?`${i} 轮`:`第 ${start+i} ${unit}`,ink,14),delay);
    }).join('');
  }
  const numberQuiz=(question,correct,wrong,why)=>{
    const options=[correct,...new Set(wrong.filter(n=>n!==correct))].slice(0,3);
    const i=Math.floor(Math.random()*options.length);
    options.unshift(...options.splice(options.length-i,i));
    return [question,options.map(String),i,why];
  };
  function seats(numbers,join){
    const mid=(numbers.length-1)/2;
    return numbers.map((v,i)=>{
      const x=160+(i-mid)*59,other=320-x,col=Math.abs(i-mid)===mid?green:orange;
      return show(bubble(x,76,v,i===mid?ink:col)+label(x,126,`第${i+1}排`,ink,14),i*.25)+
        (join&&i<mid?line(x,48-i*25,other,48-i*25,col,3,1+i*.9):'');
    }).join('');
  }
  function extra(key){
    switch(key){
      case 'series':return [
        row('一共多少？先把两头凑成一对',seats([2,4,6,8],true),
          '每排多 2 个。第 1 排和第 4 排凑成 2 + 8 = 10。往中间走，一边多 2，另一边少 2，所以 4 + 6 还是 10。'),
        row('排数是单数，中间别漏掉',seats([2,4,6,8,10],true),
          '首尾 2 + 10 = 12，第二排和第四排 4 + 8 也是 12。每对平分给两排，12 ÷ 2 = 6。中间一排刚好也是 6。所以可以当成每排都有 6 人。',
          ['5 排一共坐了几人？',['24','30','60'],1,'先算两对，12 + 12 = 24。再加中间的 6，就是 30。也可以用平均每排 6 人乘 5 排。'])
      ];
      case 'step':return [
        row('求公差，就是问每次多几个',path([2,4,6,8],'+2','排'),
          '看上面的 4 排。第 1 排是起点，走到第 4 排只走 3 步。座位一共多了 8 − 2 = 6 个，平分给 3 步，每步多 2 个。'),
        row('只知道两头，也能算每一步',path([3,'?','?',12],'+?','排'),
          '从第 1 排到第 4 排，分成 4 − 1 = 3 步。一共多了 12 − 3 = 9 个。',
          ['把 9 个平分给 3 步，每步多几个？',['3','4','9'],0,'9 ÷ 3 = 3。填回去看，3、6、9、12，刚好每次多 3 个。'])
      ];
      case 'index':return [
        row('问第几天？先数加了几次',path([2,4,6,8],'+2'),
          '第 1 天已经投了 2 次。每天多投 2 次，到 8 次一共多了 6 次。6 ÷ 2 = 3，图上有 3 条连线。从第 1 天再走 3 步，是第 4 天。'),
        row('看连线，再数天数',path([3,5,7,9],'+2'),
          '换个例子。第 1 天投 3 次，每天多投 2 次。',
          ['加了 3 次，投到 9 次是第几天？',['第 3 天','第 4 天','第 5 天'],1,'起点那天也要算。第 1 天往后走 3 步，就是第 4 天（1 + 3 = 4）。'])
      ];
      case 'nth':return [
        row('问某一排，只看那一排',path([3,5,7,9],'+2','排'),
          '第 1 排有 3 个座位。往后每排多 2 个。图里有 4 排，往后走了 3 步，只加 3 次。'),
        row('先数几步，再加回起点',path([3,5,7,'?'],'+2','排'),
          '到第 4 排增加了 3 × 2 = 6 个。第 1 排原来就有 3 个。',
          ['第 4 排有几个座位？',['6','11','9'],2,'3 + 6 = 9。也可以从第 3 排的 7 再加 2。'])
      ];
      case 'middle':return [
        row('两边一样远，就找正中间',axis(8)+dot(82,79,ink)+dot(238,79,ink)+line(82,79,160,79,green,5)+line(238,79,160,79,orange,5)+show(dot(160,79,green)+label(160,42,'中间是 8',green,19),.85),
          '从 5 走到 11，一共 11 − 5 = 6 格。两个人从两头出发，各走一半，也就是 3 格，在 8 碰头。'),
        row('走几格，和走到几，要分清',axis(8)+dot(82,79,ink)+dot(238,79,ink)+line(82,79,160,79,green,5)+label(122,45,'走 3 格',green),
          '基准点就是这里要找的中点。左边从 5 出发，往右走 3 格。',
          ['中点的坐标是几？',['3','8','6'],1,'从 5 往右，5 + 3 = 8。再检查另一边，11 − 8 也是 3。'])
      ];
      case 'growth':return [
        row('翻倍几轮？数连线',path([3,6,12,24],'×2','轮'),
          '开始有 3 颗星果，还没翻倍，记作 0 轮。每轮变成原来的 2 倍。3 变 6、6 变 12、12 变 24，乘了 3 次。'),
        row('先去掉开始的数量',path([1,2,4,8],'×2','轮'),
          '24 ÷ 3 = 8，最后是开始的 8 倍。看图，从 1 开始乘 2。',
          ['乘几次 2 才到 8？',['8','4','3'],2,'2 × 2 × 2 = 8。写成 log₂8，就是问 2 乘在一起要用几个，答案是 3。'])
      ];
      case 'divide':return [
        row('右上角的 3 表示三个 2 相乘',label(160,43,'2³ ÷ 2¹',ink,25)+show(label(160,103,'(2 × 2 × 2) ÷ 2',green,26),.7),
          '先写开。2³ 是 2 × 2 × 2，2¹ 只有一个 2。除以一个 2，就是从前面三个 2 里去掉一个。'),
        row('三个去掉一个，还剩两个',label(121,50,'2 × 2 ×',ink,24)+label(215,50,'2 ÷ 2',ink,24)+line(184,54,245,28,orange,3,.5)+show(label(160,112,'2 × 2',green,26),1.4),
          '右边的 2 ÷ 2 等于 1。左边的两个 2 还要相乘。',
          ['2³ ÷ 2¹ 得多少？',['4','2','6'],0,'2 × 2 = 4。底下的大数一样且不为 0，做除法时，右上角的指数相减，3 − 1 = 2，所以得到 2²。'])
      ];
    }
  }

  // 换题时先只给题目。首答后才画出提示，重试不改首答。
  function transfer(key,seed){
    const a=4+seed%5, b=2+(seed+2)%3, n=5+seed%4, last=a+(n-1)*b;
    const ask=(visual,text,q,answer,wrong,why,reveal='')=>
      row('换个例子，自己试试',visual,text,numberQuiz(q,answer,wrong,why),reveal);
    const words=s=>label(160,85,s,ink,s.length>16?18:21);
    switch(key){
      case 'index':return ask(words(`第 1 天　${a} 次　→　${last} 次`),`第 1 天投篮 ${a} 次，以后每天比前一天多投 ${b} 次。`,
        `第几天正好投 ${last} 次？`,n,[n-1,n+1],`多了 ${last} − ${a} = ${last-a} 次。每天增加 ${b}，走了 ${last-a} ÷ ${b} = ${n-1} 步。起点是第 1 天，所以是第 ${n} 天。`);
      case 'step':return ask(words(`第 1 排 ${a} 座　→　第 ${n} 排 ${last} 座`),'从第二排开始，每排增加的座位数都一样。',
        '每排多几个座位？',b,[last-a,b+1],`一共多了 ${last} − ${a} = ${last-a} 个，走了 ${n} − 1 = ${n-1} 步。每步多 ${last-a} ÷ ${n-1} = ${b} 个。`);
      case 'nth':return ask(words(`第 1 排 ${a} 座　→　第 ${n} 排 ？`),`每往后一排就多 ${b} 个座位。`,
        `第 ${n} 排有几个座位？`,last,[last-a,last+b],`从第 1 排走 ${n-1} 步，多 ${n-1} × ${b} = ${last-a} 个。加上开头的 ${a} 个，得到 ${last} 个。`);
      case 'series':{
        const end=a+2*(n-1),sum=n*(a+n-1);
        return ask(words(`首排 ${a} 座　·　末排 ${end} 座`),`共 ${n} 排，每往后一排增加的座位数都一样。`,
          '一共多少个座位？',sum,[a+end,sum*2],`平均每排 (${a} + ${end}) ÷ 2 = ${a+n-1} 个。共 ${n} 排，${a+n-1} × ${n} = ${sum} 个。`);
      }
      case 'middle':{
        const c=a+6;
        return ask(axis(c-1)+dot(186-26*b,79,ink)+dot(186+26*b,79,ink),`两个报警边界在 ${c-b} 和 ${c+b}，它们离基准点一样远。`,
          '基准点在哪个数上？',c,[b,c-1],`相距 ${2*b} 格，一半是 ${b} 格。从左边走 ${b} 格，${c-b} + ${b} = ${c}。`,line(186-26*b,79,186,79,green,5)+dot(186,79,green));
      }
      case 'growth':{
        const base=2+seed%2,times=2+seed%3,total=a*base**times;
        return ask(words(`开始 ${a} 份　→　最后 ${total} 份`),`每轮变成上一轮的 ${base} 倍。`,
          '一共经过几轮？',times,[times-1,times+1],`${total} ÷ ${a} = ${base**times}。从 1 开始，${Array(times+1).fill(0).map((_,i)=>base**i).join(' → ')}，乘了 ${times} 次 ${base}。`);
      }
      case 'distance':{
        const x=seed%2?1:-b,y=seed%2?b+1:2+seed%3;
        return ask(axis()+dot(160+x*26,79,ink)+dot(160+y*26,79,ink),`甲在 ${x}，乙在 ${y}。`,'甲和乙相距几格？',y-x,[y-x+1,y-x-1],
          `从 ${x} 往右走到 ${y}，数线段，别把起点也算进去。共 ${y-x} 格。`,line(160+x*26,79,160+y*26,79,green,5));
      }
      case 'range':{
        const c=10+a,inc=seed%2===1,ans=2*b+(inc?1:-1);
        return ask(axis(c)+dot(160,79,ink),`与 ${c}℃ 相差${inc?'不超过':'不到'} ${b}℃ 就合格。`,
          '合格的整数温度有几种？',ans,[2*b,4*b-ans],`${c-b} 和 ${c+b} 正好差 ${b}℃，${inc?'不超过，端点也算':'不到，两个端点都不算'}。从 ${c-b+Number(!inc)} 数到 ${c+b-Number(!inc)}，共 ${ans} 种。`,
          line(160-26*b,79,160+26*b,79,green,4)+dot(160-26*b,79,orange,!inc)+dot(160+26*b,79,orange,!inc));
      }
      case 'slope':{
        const m=seed%2?-b:b,x=a+2,y=10+2*m;
        return ask(words(`(${a}, 10)　→　(${x}, ${y})`),'直线经过这两个点。','这条直线的斜率是多少？',m,[-m,2*m],
          `向右 ${x} − ${a} = 2。高度变化 ${y} − 10 = ${2*m}。斜率是 ${2*m} ÷ 2 = ${m}。`);
      }
      case 'power':return ask(words(`(−${a})⁰ + ${n}`),'算出最后的数。','结果是多少？',n+1,[n,n+a],`−${a} 不为 0，所以 (−${a})⁰ = 1。再算 1 + ${n} = ${n+1}。`);
      case 'divide':{
        const k=2-seed%2,sup='⁰¹²³⁴⁵⁶⁷';
        return ask(words(`${a}${sup[b+k]} ÷ ${a}${sup[b]}`),'算出最后的数。','结果是多少？',a**k,[k,k===1?a*a:a],
          `${b+k} 个 ${a} 去掉 ${b} 个，还剩 ${k} 个。${k===1?'只有一个 '+a:a+' × '+a+' = '+a*a}。`);
      }
    }
  }
  // 同一考点的不同问法分开匹配，未覆盖的题沿用原讲解。
  function topic(a){
    if(a?.subj!=='math')return;
    const t=String(a.question||a.q||'').replace(/\s/g,'').replace(/[∣｜]/g,'|');
    const f=(a.adaptiveForm||a.form||'').split('/').pop();
    if(f==='infer-centre'||/基准点.*距离一样|报警边界.*基准点/.test(t))return 'middle';
    if(f==='log-growth'||/每轮.*倍.*几轮/.test(t))return 'growth';
    if(/斜率/.test(t)&&!/切线|垂直|平行|导数/.test(t)&&/[（(].+[,，].+[）)]/.test(t))return 'slope';
    if(f==='find-index'||/每天.*多.*哪一天|每天.*多.*第几天/.test(t))return 'index';
    if(/相邻两项相差|求公差|公差(是|为|等于|是多少|为多少)[（(?？]/.test(t)||f==='step'&&a.adaptiveFamily==='sequence')return 'step';
    if(f==='nth'||/第\d+排有几个座位|等差.*第\d+项(为|是|等于|的值)[（(?？]/.test(t))return 'nth';
    if(['sum-ends','three-term-sum'].includes(f)||/等差.*(项和|项的和|全场一共)|首排.*末排.*一共/.test(t))return 'series';
    if(['count-inside','count-outside'].includes(f)||/相差不到|离刻度.*超过|距离严格小于|(\|x([+−-]\d+)?\||绝对值)[<>≤≥]|绝对值不等式/.test(t))return 'range';
    if(/数轴.*(相距|距离)|绝对值|\|[−-]?\d+\||\|x\|=/.test(t))return 'distance';
    if(/log|对数/.test(t))return;
    if(/(\d+)(?:[¹²³⁴⁵⁶⁷⁸⁹]+|\^\d+)[÷/]\1(?:[¹²³⁴⁵⁶⁷⁸⁹]+|\^\d+)/.test(t))return 'divide';
    if(/(?:^|[^⁰¹²³⁴⁵⁶⁷⁸⁹])⁰(?![⁰¹²³⁴⁵⁶⁷⁸⁹])|零次幂|\^0(?!\d)/.test(t))return 'power';
  }

  const easy={
    index:'拿手指数。先伸一根代表第 1 天。每多一天，再伸一根。手指数比加的次数多 1。',
    nth:'只问最后那一排有多少，前面几排不用加起来。',
    step:'把四排想成四个车站。从第一站到第四站，中间只坐了三段车。',
    series:'试着把最后一排搬到第一排旁边，再把倒数第二排搬到第二排旁边。',
    middle:'像两个人同时出发，走一样多的路，在中间碰头。',
    distance:'把竖线里的数想成站的位置。两条竖线合起来问，你离 0 有几格？',
    range:'不到 3 格，走 2 格可以，刚好走 3 格就不行。不超过 3 格，刚好走 3 格也行。',
    slope:'想象走楼梯。往右是走了多远，往上是升了多高。下楼时高度的变化写成负数。',
    power:'右上角的小数字叫指数。2² 读作 2 的平方，就是 2 × 2。',
    divide:'想象 2 × 2 × 2 是三个 2 排队。每除一次 2，队尾就走掉一个 2。',
    growth:'第 0 轮就是还没开始。每画一条连线，才算做了一轮。'
  };
  const record=(key,date=getTodayDateKey())=>state.journals?.[date]?.['mini_'+key]||{};
  function needsHelp(key){
    const history=state.attempts, since=getTodayDateKey(-6);
    for(let i=history.length-2;i>=0;i--){
      const a=history[i];
      if(studyDay(a)<since||topic(a)!==key)continue;
      if(a.solo)return false;
      if(a.right===false||a.result==='不会或空白'||a.result==='独立答错')return true;
    }
    return false;
  }
  function due(key){
    if(record(key).reviewed||record(key).checked)return false;
    for(let i=1;i<=3;i++){
      const past=record(key,getTodayDateKey(-i));
      if(past.checked||past.guided)return true;
      if(past.reviewed)return false;
    }
    return false;
  }
  function reviewBefore(resume){
    const key=keys.find(k=>due(k)&&!record(k).reviewOpens);
    return !!key&&openLesson(key,'review',resume);
  }
  let helped;
  function help(q){
    const key=topic(q);
    if(key&&openLesson(key,'help'))helped=q;
  }
  function offer(q,right){
    const already=helped===q;
    helped=null;
    const key=topic(q);
    if(right||!key)return false;
    if(already)return true;
    const r=record(key);
    const full=!!session?.unknown||needsHelp(key);
    if(r.full||r.auto&&!full||r.checked&&!full)return false;
    return openLesson(key,full?'full':'short');
  }
  function menu(){
    const list=keys.filter(due);
    return `<div class="mmMenu">
      ${list.map(k=>`<button data-mini="${k}" data-review>隔天试一题 · ${titles[k]} ›</button>`).join('')}
      <details><summary>数学动画微课堂 · ${keys.length} 讲</summary>
      <div>自己点着看，练习不计分</div>${keys.map(k=>`<button data-mini="${k}">▷　${titles[k]}</button>`).join('')}</details></div>`;
  }
  function report(){
    return keys.flatMap(key=>{
      const r=record(key);
      if(!r.at)return [];
      const parts=[];
      if(r.help)parts.push('主动求助');
      if(r.auto)parts.push('错题后打开');
      if(r.checked)parts.push('换题首答'+(r.first?'正确':'需帮助'));
      if(r.reviewed)parts.push((r.assisted?'隔天重看后':'隔天')+'首答'+(r.later?'正确':'需帮助'));
      if(r.vote)parts.push(r.vote==='yes'?'看懂了':'还没懂');
      if(!r.checked&&!r.reviewed)parts.push('未做换题');
      return ['微课堂 · '+titles[key]+'　'+parts.join(' · ')];
    });
  }
  function openLesson(key,source,resume){
    if(!keys.includes(key)||document.getElementById('mathMini')||typeof window.HTMLDialogElement?.prototype.showModal!=='function')return false;
    const date=getTodayDateKey(), later=source==='review', auto=['short','full'].includes(source);
    const previous=record(key,date);
    const seed=Object.values(state.journals||{}).reduce((n,j)=>{
      const r=j['mini_'+key];
      return n+(r?.opens??Number(!!r));
    },0);
    const lesson=[...(extra(key)||basic(key)),transfer(key,seed)];
    let step=later?2:0, assisted=later&&!!(previous.seen||previous.reviewHelp);
    let simple=source==='full'||source==='help', finished=false;
    const answers=[], dialog=document.createElement('dialog');
    dialog.id='mathMini';
    dialog.setAttribute('aria-labelledby','mmTitle');
    // 只累计弹窗在前台的时间。页面隐藏时先存一次，旧日志没有时长则保持未知。
    let started=null,closed=false;
    function save(patch={}){
      if(closed||getTodayDateKey()!==date)return;
      const r=record(key,date), now=performance.now();
      const ms=(r.ms||0)+(started===null?0:Math.round(now-started));
      started=document.hidden?null:now;
      journal()['mini_'+key]={...r,...patch,ms,at:Date.now()};
      saveState();
    }
    function visibility(){save()}
    function hide(){save();started=null}
    function paint(){
      dialog.classList.toggle('mmSlow',simple);
      const {title,art,caption,quiz,reveal}=lesson[step];
      const picked=answers[step], tried=picked!==undefined, ok=tried&&picked===quiz[2];
      const vote=record(key,date).vote;
      dialog.innerHTML=`<div class="mmTop"><b>${later?'隔天试一题':'动画微课堂'}　·　${titles[key]}</b>
        <button data-act="close">${auto||resume?'跳过':'关闭'} ×</button></div>
        <div class="mmSteps">${lesson.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>
        <section class="mmPage">
        <small>${step===0?'01　看一看':step===1?'02　跟着练':'03　换一题'}　·　不计分</small>
        <h2 id="mmTitle" tabindex="-1">${title}</h2>
        <svg viewBox="0 0 320 154" role="img" aria-label="${art.replace(/<[^>]+>/g,' ').trim()}">${art}${tried?reveal:''}</svg>
        <p>${caption}</p>
        ${step===0&&simple?`<p class="mmTip">${easy[key]}</p>`:''}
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
          ${step===2&&(!later||assisted)?`<button data-act="reset">从头看</button>`:''}
          <button class="mmPrimary" data-act="${step===2?'close':'next'}" ${step===1&&!ok?'disabled':''}>${step===2?(!tried?'先跳过':resume?'继续学习':session?'回到练习':'返回首页'):step===0?'跟着练一题 →':'自己试一题 →'}</button>
        </div>`;
      dialog.querySelector('h2').focus({preventScroll:true});
      dialog.scrollTop=0;
    }
    function close(){
      save();
      closed=true;
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('pagehide',hide);
      window.removeEventListener('pageshow',visibility);
      dialog.close();
      dialog.remove();
      if(resume)resume();
      else if(!session)refreshVisibleStudyPage();
    }
    dialog.addEventListener('cancel',ev=>{ev.preventDefault();close()});
    dialog.addEventListener('click',ev=>{
      const button=ev.target.closest('button');
      if(!button||button.disabled)return;
      const {act,pick,vote}=button.dataset;
      if(act==='close')return close();
      const patch={}, r=record(key,date);
      if(act==='reset'||(act==='back'&&later&&step===2&&!assisted)){
        step=0; simple=true; assisted=true; answers.length=0;
        if(later)patch.reviewHelp=true;
      }else if(act==='back'){
        if(step===0)simple=true;
        step=Math.max(0,step-1);
      }else if(act==='next')step++;
      else if(pick!==undefined){
        answers[step]=Number(pick);
        const success=answers[step]===lesson[step].quiz[2];
        if(step===1&&success&&!later)patch.guided=true;
        if(step===2){
          if(later&&!r.reviewed)Object.assign(patch,{reviewed:true,later:success,assisted});
          if(!later&&!r.checked)Object.assign(patch,{checked:true,first:success});
          if(!finished){
            finished=true;
            if(!later)patch.finished=(r.finished||0)+1;
          }
        }
      }else if(vote)patch.vote=vote;
      save(patch);
      paint();
      if(pick!==undefined||vote){
        const target=dialog.querySelector(vote?'[aria-pressed=true]':'.mmNote');
        if(target&&target.getBoundingClientRect().bottom>dialog.querySelector('.mmNav').getBoundingClientRect().top)
          target.scrollIntoView({block:'center'});
      }
    });
    document.body.append(dialog);
    dialog.showModal();
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',hide);
    window.addEventListener('pageshow',visibility);
    const entry={opens:(previous.opens||0)+1};
    if(later)entry.reviewOpens=(previous.reviewOpens||0)+1;
    else entry.seen=true;
    if(auto)entry.auto=true;
    if(simple)entry.full=true;
    if(source==='help')entry.help=true;
    save(entry);
    paint();
    return true;
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-mini]');
    if(b)openLesson(b.dataset.mini,b.hasAttribute('data-review')?'review':'manual');
  });
  window.MathMini={menu,report,offer,help,reviewBefore};
})();
