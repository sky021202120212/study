/* Pure local generator. No storage access or network requests. */
(function(root){
  'use strict';
  const mapId={math39:'counting',math11:'functionValue',math16:'powerRules',en10:'wordClass',en16:'inference',math15:'power',math2:'sets',cn3:'punct',cn5:'idiom',cn6:'sentence',cn7:'sentence',cn10:'order',cn11:'reading',cn13:'reading',cn15:'classical',math5:'absolute',math17:'log',math24:'sequence',math29:'vector',en3:'questionWord',en9:'speech',en13:'context',en15:'notice'};
  const mapSkill={1:'power',4:'sets',12:'idiom',14:'reading',24:'sentence',25:'punct',26:'classical',0:'absolute',2:'log',3:'sequence',5:'vector',6:'where',7:'when',8:'speech',10:'where',11:'notice'};
  const names={absolute:'绝对值不等式',log:'对数',sequence:'等差数列',vector:'向量坐标',questionWord:'英语 · 疑问词',speech:'英语 · 情景应答',context:'英语 · 上下文',notice:'英语 · 通知阅读',when:'英语 · 时间问句',where:'英语 · 地点问句'};
  function familyFor(o){
    // Do not repurpose an identified but unsupported curricular point.
    if(o.pid)return mapId[o.pid]||null;
    if(o.skill!==undefined&&o.skill!==null&&o.skill!=='')return mapSkill[o.skill]||null;
    const t=String(o.tag||'');
    for(const [r,k] of [[/绝对值|不等式区间/,'absolute'],[/对数运算|^对数$|数学 · 对数$/,'log'],[/等差/,'sequence'],[/向量坐标|坐标、加减、数乘/,'vector'],[/疑问词、助动词/,'questionWord'],[/道谢|道歉应答/,'speech'],[/上下文、前后复现/,'context'],[/通知阅读|阅读证据|细节题、定位/,'notice'],[/时间问句|开始和结束时间/,'when'],[/地点问句|归还地点/,'where']])if(r.test(t))return k;
    return null;
  }
  function hash(s){let x=2166136261;for(const c of String(s))x=Math.imul(x^c.charCodeAt(0),16777619);return x>>>0;}
  function random(s){let x=hash(s); return n=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return Math.floor((x/4294967296)*n);};}
  const fill=(form,q,answer,exp,tip,aliases=[])=>({form,q,type:'fill',answer:String(answer),accept:[...new Set([String(answer),...aliases.map(String)])],exp,tip});
  const choice=(form,q,correct,other,exp,tip,R)=>{const opts=[correct,...other];for(let i=opts.length-1;i>0;i--){const j=R(i+1);[opts[i],opts[j]]=[opts[j],opts[i]];}return {form,q,type:'choice',opts,ans:opts.indexOf(correct),exp,tip};};
  const sub=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[+d]);
  function math(k,l,f,R){
    const a=2+R(8),b=2+R(4),h=7+R(10),n=4+R(9),d=1+R(4),m=2+R(4),v=1+R(5),w=2+R(5), last=a+(n-1)*d,sum=(a+last)*n/2;
    if(k==='absolute'){
      const left=h-b,right=h+b, lt='从中心分别向左右量出相同的距离，再看能否取端点。';
      if(l===0){
        if(!f)return fill('read-distance',`数轴上的甲点在 −${a}，乙点在 ${b}。甲乙相距几个单位？`,a+b,`从甲到 0 走 ${a} 格，再从 0 到乙走 ${b} 格，共 ${a+b} 格。`,'先看看两点是否在原点两侧。');
        return choice('edge',`数轴上离 ${h} 的距离严格小于 ${b} 的点，以下哪个符合？`,String(right-1),[String(right),String(left),String(right+1)],`${right-1} 与中心相距 ${b-1}；恰好相距 ${b} 的两个端点不能取。`,lt,R);
      }if(l===1){
        if(!f)return fill('count-inside',`测温仪显示整数温度。只有与 ${h}℃ 相差不到 ${b}℃ 时才亮绿灯。共有几种整数温度会亮绿灯？`,2*b-1,`可取 ${left+1} 到 ${right-1}（含），共有 ${2*b-1} 种。`,lt);
        return fill('infer-centre',`数轴上两个报警边界在 ${left} 和 ${right}。它们到基准点的距离一样，基准点的坐标是多少？`,h,`基准点在两端正中，(${left}+${right})÷2=${h}。`,'画出两个边界，在它们中间找点。');
      }
      if(!f)return fill('count-outside',`刻度盘从 0 到 ${right+a}，只标整数。离刻度 ${h} 超过 ${b} 格的刻度有几个？`,left+(right+a-right),`左侧 0 至 ${left-1} 有 ${left} 个，右侧 ${right+1} 至 ${right+a} 有 ${a} 个。`,'“超过”不包含两个边界，分别数左右两段。');
      return fill('min-tolerance',`把 ${left}、${h}、${right+1} 三个读数与目标值 ${h} 比较。若 |读数−目标值| ≤ r 都算合格，最小的 r 是多少？`,b+1,`三个差的绝对值分别是 ${b}、0、${b+1}。要让三个都合格，取最大的差。`,'三个读数都必须通过。');
    }
    if(k==='sequence'){
      const tip='区分题目要的是某一项还是累计总数。';
      if(l===0){
        if(!f)return fill('nth',`观众席第1排有 ${a} 个座位，每往后1排多 ${d} 个。第 ${n} 排有几个座位？`,last,`从第1排到第${n}排共增加 ${n-1} 次，第${n}排有 ${a}+(${n}−1)×${d}=${last} 个。`,tip);
        return fill('three-term-sum',`三天的阅读页数依次为 ${a}、${a+d}、${a+2*d} 页。三天共读多少页？`,3*(a+d),`相加得 ${a}+${a+d}+${a+2*d}=${3*(a+d)} 页，也可以用中间项乘3。`,tip);
      }if(l===1){
        if(!f)return fill('sum-ends',`剧场有 ${n} 排座位，各排座位数成等差数列。首排 ${a} 座，末排 ${last} 座，全场一共多少座？`,sum,`每排平均 (${a}+${last})÷2 个座位，乘 ${n} 排得 ${sum}。`,tip);
        return fill('sum-from-difference',`小林第1天练 ${a} 次投篮，以后每天比前一天多练 ${d} 次，前 ${n} 天共练多少次？`,sum,`第 ${n} 天是 ${a}+(${n}−1)×${d}=${last} 次；前 ${n} 天和为 ${n}×(${a}+${last})÷2=${sum}。`,tip);
      }
      if(!f)return fill('reverse-total',`工坊连续 ${n} 天每天产量按等差增加。共做了 ${sum} 件，第一天 ${a} 件。最后一天做了多少件？`,last,`首末两天的产量之和为 2×${sum}÷${n}=${a+last}，末天为 ${last}。`,tip);
      return fill('sum-subwindow',`阅读计划的第1天读 ${a} 页，以后每天多 ${d} 页。从第 ${m} 天到第 ${m+3} 天（含首尾），一共读几页？`,4*(a+(m-1)*d)+6*d,`这四天首日 ${a+(m-1)*d} 页、末日 ${a+(m+2)*d} 页，四项和为首末之和的 2 倍。`,tip);
    }
    if(k==='vector'){
      const tip='向右、向上为正；先找所问的坐标分量。';
      if(l===0){
        if(!f)return fill('net-x',`机器人先向右 ${a} 格，再向左 ${a+b} 格。向右为正，合位移的横坐标是多少？`,-b,`向左移动取负，净横坐标 ${a}−${a+b}=−${b}。`,tip);
        return fill('scale-y',`每一步的位移向量是 (${b}, −${a})。走同样的 ${m} 步后，总位移的纵坐标是多少？`,-a*m,`每一步的纵坐标为 −${a}，乘 ${m} 得 −${a*m}。`,tip);
      }if(l===1){
        if(!f)return fill('components-from-points',`航点 A(${a}, ${h})、B(${a+b}, ${h-m})。从 A 到 B 的位移向量，其纵坐标是多少？`,-m,`终点纵坐标减起点纵坐标：${h-m}−${h}=−${m}。`,tip);
        return fill('missing-step',`两个位移相加是 (${a+b}, ${h})。第一段为 (${a}, −${m})，第二段的纵坐标是多少？`,h+m,`设第二段纵坐标为 y，则 −${m}+y=${h}，所以 y=${h+m}。`,tip);
      }
      if(!f)return fill('scaled-route',`仓库机器人先走 ${m} 步，每步位移 (${a}, −${b})，再走 ${v} 步，每步 (−1, 2)。整段位移的横坐标是多少？`,m*a-v,`按横向分量计算：${m}×${a}−${v}=${m*a-v}。`,tip);
      return fill('reverse-route',`一个标记从原点连续平移 ${m} 次后到达 (${a*m}, ${b*m})。每次平移向量相同。若从终点按相反向量退一步，新位置的横坐标是多少？`,a*(m-1),`每一步横向增加 ${a}，退一步后为 ${a*m}−${a}=${a*(m-1)}。`,'先还原一次位移，再从终点扣掉。');
    }
    if(k==='log'){
      const base=2+R(3),i=2+R(3),j=1+R(2),lo=base**j,hi=base**(i+j),q=base**i, lb='log'+sub(base),tip='先用“底数的几次方”来读；相同底数才能直接合并对数。';
      if(l===0){
        if(!f)return fill('find-power',`${base} 的 x 次方等于 ${q}。把它写成对数，${lb}${q} 的值是多少？`,i,`${base} 连乘 ${i} 次等于 ${q}，对数的值正是指数。`,tip);
        return fill('recover-argument',`若 ${lb} N = ${i}，正数 N 等于多少？`,q,`对数式换成指数式，N=${base} 的 ${i} 次方，即 ${q}。`,tip);
      }if(l===1){
        if(!f)return fill('log-quotient',`${lb}(${hi}) − ${lb}(${lo}) 等于多少？`,i,`同底相减等于真数相除后取对数，${hi}÷${lo}=${q}，得 ${i}。`,tip);
        return fill('log-growth',`一次培养开始有 ${w} 份样本，每轮后变为上一轮的 ${base} 倍。经过几轮恰好有 ${w*q} 份？`,i,`最终是最初的 ${q} 倍，${base} 的 ${i} 次方为 ${q}，所以共 ${i} 轮。`,'先求倍数，不要把总数直接取对数。');
      }
      if(!f)return fill('missing-log-argument',`已知 ${lb}(x) + ${lb}(${lo}) = ${i+j}，求正数 x。`,q,`合并得 x×${lo}=${hi}，故 x=${q}。`,tip);
      return fill('log-order',`给档案按 ${lb}(文件数) 标级。甲盒为 ${i+j} 级，乙盒为 ${j} 级；甲盒文件数是乙盒的几倍？`,q,`甲、乙分别有 ${hi}、${lo} 份，倍数为 ${q}；也可先求级差再求幂。`,tip);
    }
  }
  const locations=[
    ['the science lab','the art room','the library','the gym'],
    ['the front desk','the side gate','the ticket office','the main hall'],
    ['the sports hall','the music room','the reading room','the playground'],
    ['the east gate','the west gate','the car park','the bus stop'],
    ['the school office','the computer room','the garden','the dining hall']
  ];
  const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  const timeAliases=t=>{const h=Math.floor(t/60),m=String(t%60).padStart(2,'0');return [String(h).padStart(2,'0')+':'+m, h+'时'+m+'分',h+'点'+m+'分'];};
  const timeFill=(form,q,t,exp,tip)=>fill(form,q+'（用小时:分钟作答，如 7:05）',clock(t),exp,tip,timeAliases(t));
  // Choose finite, objectively gradable responses. Infinite paraphrases are never exact-matched.
  function english(k,l,f,R){
    const places=locations[R(locations.length)],z=R(4),p=places[z],p2=places[(z+1)%4],p3=places[(z+2)%4],p4=places[(z+3)%4];
    const [event,group]=[['workshop','art club'],['match','chess club'],['show','drama club'],['tour','science club'],['practice','music club']][R(5)];
    const h=8+R(3),start=h*60+15+R(6)*5,delta=5+R(4)*5,finish=start+20+R(4)*5,price=6+2*R(12),age=12+R(6),num=2+R(4),extra=1+R(5);
    const expPlace=(where,clue)=>`要找的是${clue}，通知写的是 ${where}。`;
    if(k==='where'){
      const hint='圈出问题里的动作，再找与这个动作对应的地点。';const short=(form,q,ans,exp)=>fill(form,q+'（抄写原文地点名称，不必写完整句子）',ans,exp,hint,[ans.replace(/^the /,''),...['','at ','in ','to '].flatMap(pre=>[pre+ans,pre+ans+'.'])]);
      if(l===0){if(!f)return choice('place-match',`We meet at ${p} before the ${event}. Where do we meet?`,p,[p2,p3,p4],expPlace(p,'集合地点'),hint,R);
        return short('return-place',`Get your badge at ${p}. Return it to ${p2} after the ${event}. Where do you return the badge?`,p2,expPlace(p2,'归还地点'));}
      if(l===1){if(!f)return short('move-indoor',`Our ${event} was planned for ${p}. It has moved to ${p2}. Where will it take place now?`,p2,expPlace(p2,'变更后的地点'));
        return short('task-location',`Pick up your ticket at ${p}. Show it at ${p2} to enter the ${event}. Where do you show the ticket?`,p2,expPlace(p2,'出示票的位置'));}
      if(!f)return short('conditional-place',`The ${group} meets at ${p} on Mondays and ${p2} on Fridays. This Friday only, it meets at ${p3}. Where should you go this Friday?`,p3,expPlace(p3,'本周五的临时地点'));
      return short('audience-location',`Before the ${event}, visitors wait at ${p}, but guides meet at ${p2}. After it, everyone returns to ${p3}. You are a guide. Where do you go first?`,p2,expPlace(p2,'带队者开始前的地点'));
    }
    if(k==='when'){
      const hint='分清集合、开始、结束，必要时在纸上画一条时间线。';
      if(l===0){if(!f)return timeFill('read-start',`The doors open at ${clock(start-delta)}. The ${event} starts at ${clock(start)}. When does the ${event} begin?`,start,`开门在前，活动开始是 ${clock(start)}。`,hint);
        return timeFill('read-end',`The ${group} meets from ${clock(start)} to ${clock(finish)}. What time does the meeting finish?`,finish,`from A to B 中 B 是结束时间 ${clock(finish)}。`,hint);}
      if(l===1){if(!f)return timeFill('before-departure',`The bus leaves at ${clock(start)}. Please arrive ${delta} minutes before it leaves. When should you arrive?`,start-delta,`出发时间减去 ${delta} 分钟，得到 ${clock(start-delta)}。`,hint);
        return timeFill('delayed-start',`The ${event} was due to begin at ${clock(start)}. Today's start is ${delta} minutes later. What is the new start time?`,start+delta,`推迟要加上 ${delta} 分钟，得到 ${clock(start+delta)}。`,hint);}
      if(!f)return timeFill('leave-home',`The ${event} starts at ${clock(start)}. Check in ${delta} minutes before it starts. Your walk takes 10 minutes. What is the latest time you can leave home?`,start-delta-10,`最迟报到为 ${clock(start-delta)}，再留出路上 10 分钟，最迟 ${clock(start-delta-10)} 出门。`,hint);
      return timeFill('next-bus',`Buses leave at ${clock(start)}, ${clock(start+delta)} and ${clock(start+2*delta)}. You reach the stop at ${clock(start+delta+1)}. What is the earliest bus you can take?`,start+2*delta,`抵达时第二班已开走，下一班是 ${clock(start+2*delta)}。`,hint);
    }
    if(k==='notice'){
      const hint='先找问题涉及的人或动作，再核对限制条件。';
      if(l===0){if(!f)return fill('read-fee',`Club notice: Adult tickets cost ¥${price+4}; student tickets cost ¥${price}. How many yuan does one student pay?`,price,`问题问学生票，通知中学生票是 ${price} 元。`,hint);
        return choice('notice-purpose',`Notice from the ${group}: “Our ${event} is now at ${p}, not ${p2}.” What does this notice change?`,'the place',['the price','the starting time','the date'],'at 后面给出地点，前后对比的是场地。',hint,R);}
      if(l===1){if(!f)return fill('boundary-fee',`Ticket: ¥${price}. Children under ${age} enter free. Kai turns ${age} today. How many yuan does Kai pay today?`,price,`under ${age} 不含刚满 ${age} 岁的人，需付 ${price} 元。`,hint);
        return fill('quantity',`The ${group} needs ${num+extra} helpers for its ${event}. ${num} helpers have signed up. How many more are needed?`,extra,`还缺 ${num+extra}−${num}=${extra} 人。`,hint);}
      if(!f)return fill('family-fee',`Entry: ¥${price} each. Children aged ${age} or younger enter free. One adult and two children aged ${age} and ${age+1} visit. How many yuan must they pay altogether?`,2*price,`or younger 包含 ${age} 岁；成人和 ${age+1} 岁孩子各付 ${price} 元，共 ${2*price} 元。`,hint);
      return timeFill('deadline',`The ${group} starts its ${event} at ${clock(start)}. Check-in closes ${delta} minutes before the start. Doors open at ${clock(start-delta-10)}. At what time does check-in close?`,start-delta,`问题问截止报到时间，不是开门时间；用开始时间减 ${delta} 分钟。`,hint);
    }
    if(k==='questionWord'){
      const hint='先判断缺失的信息是时间、地点、人物还是原因。';
      const row=[
        ['where',`A: ___ will the ${group} meet? B: At ${p}.`,'答语给的是地点。'],
        ['when',`A: ___ does the ${event} start? B: At ${clock(start)}.`,'答语给的是时间。'],
        ['who',`A: ___ opened ${p} this morning? B: Our coach did.`,'答语说的是人。'],
        ['why',`A: ___ was the ${event} cancelled? B: Because the hall was closed.`,'because 引出原因。']
      ];
      const ix=R(row.length),[ans,q,exp]=row[ix];
      if(l===0)return choice('question-word-identify',q,ans,row.filter((_,i)=>i!==ix).map(x=>x[0]),exp,hint,R);
      if(l===1)return fill('question-word-fill',q+' 只填一个疑问词。',ans,exp,hint, ans==='when'?['what time']:[]);
      return choice('question-answer-fit',`After the ${event}, the reporter asks: “${['Where did you practise?','When did you arrive?','Who brought the tickets?','Why did you leave early?'][ix]}” Which reply answers that question?`,[`At ${p}.`,`At ${clock(start)}.`,'Our coach did.','Because I felt ill.'][ix],[`At ${p}.`,`At ${clock(start)}.`,'Our coach did.','Because I felt ill.'].filter((_,i)=>i!==ix),exp,hint,R);
    }
    if(k==='speech'){
      const objects=['notebook','ticket','pencil','map','badge','ruler'],obj=objects[R(objects.length)],hint='先判断两个人的关系和上一句的用意：感谢、道歉还是提出补救？';
      if(l===0){
        if(!f)return choice('intent',`“I'm sorry I lost your ${obj}.” What is the speaker doing?`,'apologizing',['thanking someone','giving directions','inviting someone'],'说话人承认弄丢对方的物品，是在道歉。',hint,R);
        return choice('receive-thanks',`“Thanks for finding my ${obj}!” Choose a natural reply.`,'Glad I could help.',["I'm sorry I lost it.",'I need directions.','It starts at noon.'],'对方感谢帮助，回复 Glad I could help 表示很高兴帮得上忙。',hint,R);
      }if(l===1){
        if(!f)return fill('thanks-gap',`You found my ${obj}! Complete the phrase with one word: “Thank you ___ finding it.”`,'for','thank someone for doing something，for 后接动名词。',hint);
        return fill('apology-reply',`“Sorry I forgot your ${obj}.” “Never ___. You can bring it tomorrow.” Complete the two-word expression.`,'mind','Never mind 是表示“不必介意”的固定表达。',hint);
      }
      if(f===1)return fill('spoken-reconstruct',`You forgot to return your friend's ${obj}. 用所给词组成一句道歉的话，每词用一次，句末标点可省：it / sorry / forgot / I / return / to / I'm`,"I'm sorry I forgot to return it","先说 I'm sorry，再说明忘了做的事：I forgot to return it。",hint,["I'm sorry I forgot to return it.","I'm sorry, I forgot to return it","I'm sorry, I forgot to return it.","I am sorry I forgot to return it","I am sorry I forgot to return it."]);
      if(!f)return choice('repair',`You accidentally broke a friend's ${['ruler','pencil','mug','toy','phone','watch'][R(6)]}. Which reply both apologizes and offers a solution?`,"I'm sorry. I'll get you a new one.",["I'm sorry. I can't remember the time.",'Thank you for your help.','You are welcome to come.'],'说对不起是道歉，提出换个新的则是补救办法，两者缺一不可。',hint,R);
    }
    if(k==='context'){
      const rows=[
        ['umbrella','map','key','bottle','Clouds filled the sky. I heard rain hit the windows. Before I went outside, I opened my ___.','The rain had stopped. I folded it and put it beside the door.','下雨前打开能挡雨的物品，符合语境的是雨伞。'],
        ['towel','ticket','brush','notebook','I got out of the pool with wet hair. Before getting dressed, I dried it with a ___.','Afterwards I hung it up so it could dry.','泳池、湿头发和擦干需要毛巾。'],
        ['key','ticket','pencil','map','The office door was locked. I put a ___ into the lock and turned it.','The door opened, and I slipped it back into my pocket.','插入锁并转动的是钥匙。'],
        ['torch','towel','badge','spoon','The lights went out. I switched on a ___ so that we could see the stairs.','Its narrow beam lit up the steps.','断电后能发出光束的是手电筒。'],
        ['map','key','coat','bell','We could not find the trail. I unfolded a ___ and traced the path with my finger.','It showed a bridge and the way back to camp.','路线、桥和方向是地图显示的信息。'],
        ['thermometer','clock','mirror','fork','I felt ill. The nurse took my temperature with a ___.','She looked at the reading and wrote it down.','护士测量体温需要体温计。']
      ];const row=rows[R(rows.length)],[ans,...rest]=row,opts=rest.slice(0,3),stem=row[4],after=row[5],exp=row[6],hint='把答案放回句子，看它能否解释前后的动作。';
      if(l===0)return choice('word-context',stem,ans,opts,exp,hint,R);
      if(l===1)return fill('context-trace',stem+' '+after+' 从 '+[ans,...opts].sort().join(' / ')+' 中选词填空。',ans,exp,hint);
      const suffix=[
        ['What most likely happened just before I folded it?','The rain stopped.',['The rain got heavier.','The door was locked.','I entered a swimming pool.'],'雨停之前还需要用伞。原文先说雨停了（The rain had stopped），接着才收起伞，所以答案是 The rain stopped.','找出 folded it 发生前的天气变化。'],
        ['Why was it still wet after I put on dry clothes?','It had absorbed water from my hair.',['It had fallen into my pocket.','The lights had gone out.','I had used it to unlock a door.'],'前文说用毛巾擦湿头发，后来还要挂起来晾干，说明毛巾吸收了头发上的水。','把擦头发和随后挂起来晾干两个动作联系起来。'],
        ['What had to happen before I could turn it?','I had to put it in the lock.',['I had to put it back into my pocket.','I had to fold it.','I had to check my temperature.'],'门锁着，先把钥匙插进锁孔，再转动钥匙，门才能打开。','按照开门的动作先后顺序判断。'],
        ['Which problem did it solve?','We could not see where to step.',['We could not unlock an office.','It was too hot to walk.','Our bags were wet.'],'停电之后看不见楼梯，手电筒的光照亮台阶（lit up the steps），解决的是看不清落脚位置的问题。','看看使用手电筒前后，楼梯的情况有什么变化。'],
        ['What problem were we trying to solve?','We did not know which way to walk.',['We needed a place to dry our hair.','We could not see in the dark.','The door would not open.'],'前文说找不到小路；地图显示了桥和返回营地的路线，所以需要解决的是不知道往哪儿走。','找到使用地图之前遇到的困难。'],
        ['Why did the nurse write down the reading?','To record how warm my body was.',['To record the time on a clock.','To note the way back.','To count how many stairs I climbed.'],'护士先用体温计测量体温，随后记下读数（reading）；这个读数表示身体的温度，所以是记录体温。','先确认仪器测量的是什么，再判断记录读数的目的。']
      ][rows.indexOf(row)];
      return choice('infer-action',stem.replace('___',ans)+' '+after+' '+suffix[0],suffix[1],suffix[2],suffix[3],suffix[4],R);
    }
  }
  // Curated, objectively graded language challenges, not synonym-only rewrites.
  // Each row gives a full stem, correct answer, plausible distractors and reasoning.
  const cnRows={
    punct:[
      [
        ['下列哪一句标点正确？','他说：“我明天回来。”','他说，“我明天回来”。','他说：“我明天回来”。','他说：“我明天回来，”','完整直接引语的句末句号在引号内。'],
        ['下列哪一句标点正确？','我们带了纸、笔和尺子。','我们带了纸，笔、和尺子。','我们带了纸、笔、和尺子。','我们带了纸；笔和尺子。','并列短名词用顿号，“和”前不再加顿号。']
      ],[
        ['老师问：“谁参加比赛？”小明说：“我。” 下列判断正确的是？','第一个问号放在引号内，第二个句号也放在引号内','问号应移至引号外','两个引号内都不应有句末标点','第二个句号应放在引号外','两处都是完整独立的直接引语。'],
        ['哪一句的省略号用法正确？','书架上摆着小说、诗集、散文……','书架上摆着小说、诗集、散文……等。','书架上摆着小说、诗集、散文、省略号等。','书架上摆着小说、诗集、散文；……等。','列举未尽可用省略号，但不能又加“等”。']
      ],[
        ['展览分为三个区域：昆虫区展示标本，鸟类区设观察窗，植物区有体验台。若要突出三个区域的并列层级，应怎样修改？','把“标本”与“观察窗”后的逗号都改成分号','把冒号改成顿号','把两个逗号都改成顿号','把所有标点删去','每一个区域是相对完整的分句，三个分句之间宜用分号。'],
        ['阅读通知：校长说：“比赛推迟到周五。” 老师随后在黑板写下“周五比赛”。下列哪个表述正确？','前处完整引语的句号在引号内，后处引用短语的句号在引号外','两处句号一律在引号外','两处句号一律在引号内','“周五比赛”后无需任何句末标点','完整独立引语与嵌入句中的短语引用，标点范围不同。']
      ]],
    idiom:[
      [['哪一句的成语用得恰当？','他乐于向学弟请教，真是不耻下问。','他故意撒谎，真是言而有信。','他一遇难题就放弃，真是持之以恒。','他不懂装懂，真是实事求是。','不耻下问指不以向地位或学问较低的人请教为耻。'],
       ['哪一句的成语符合语境？','他终于解决了长期困扰他的难题，如释重负。','他得到意外惊喜，愁眉苦脸。','他们意见一致，南辕北辙。','他认真核对细节，心不在焉。','如释重负形容解除压力后心情轻松。']],
      [['展览开始前准备充分，出了小故障也能立即切换方案。哪个成语最贴切？','有备无患','亡羊补牢','临渴掘井','束手无策','预先准备避免后患；不是故障发生后才弥补。'],
       ['小组先反复观察再调整实验设计，最后找到了问题。批评他们“刻舟求剑”为什么不妥？','他们根据变化及时调整，恰好不是拘泥旧法','他们始终不肯改变方法','他们没有取得任何进展','成语只可以形容乘船的人','刻舟求剑比喻拘泥成法，不知变通；与题意相反。']],
      [['甲组照搬去年的方案，不管今年人数增加；乙组保留目标但调整流程。最准确的评价是哪一项？','甲组刻舟求剑，乙组因地制宜。','甲组随机应变，乙组刻舟求剑。','两组都墨守成规。','两组都南辕北辙。','甲忽视条件变化；乙根据实际条件调整方法。'],
       ['“她把大家的建议逐条核对后才定稿，真是吹毛求疵。”若作者本意是肯定她严谨，最合适的修改是？','把“吹毛求疵”换成“一丝不苟”','把“逐条核对”换成“从不核对”','保留原句，因为两个成语都是褒义词','把“定稿”换成“放弃”','吹毛求疵含贬义，指故意挑剔；一丝不苟赞扬认真。']]],
    sentence:[
      [['选择没有语病的一项。','新图书馆为学生提供了安静的阅读环境。','经过努力，使他的成绩提高了。','参加的人数大约有三十人左右。','我们应该防止不再发生意外。','后三项分别缺主语、表意重复、否定失当。'],
       ['选择没有语病的一项。','大家讨论并通过了活动方案。','大家通过并讨论了活动方案。','这篇文章提高了我的视野。','能否成功，关键在于努力学习。','先讨论再通过；“提高视野”搭配不当；两面对一面。']],
      [['“为了避免类似的问题不再发生，学校完善了检查制度。”要保留原意，应怎样修改？','删掉“不再”','删掉“学校”','把“完善”换成“取消”','把“避免”换成“确保不”且保留“不再”','避免已经表示防止，再接不再会改变原意。'],
       ['“通过对五份问卷的比较，使我们找到了原因。”下列改法最准确的是？','删除“使”','删除“我们”','把“原因”改成“结果”','删除“比较”','删掉使后，主语是我们，句子完整。']],
      [['“能不能合理安排时间，是提高效率的关键；我们还应该减少并杜绝不必要的重复工作。”第一分句如何改得逻辑严密，且保留第二分句？','合理安排时间，是提高效率的关键。','能不能合理安排时间，是效率提高的结果。','不能安排时间，是提高效率的关键。','能不能提高效率，是提高效率的关键。','原句两面“能不能”对一面“提高”，改成正面对应。'],
       ['下面的稿件要表达“防止失误，并且所有人都参加”。哪一种修订同时解决两处问题？ 原句：为避免失误不再发生，全体人员都无一缺席。','为避免失误发生，全体人员无一缺席。','为避免失误不再发生，人员无一缺席。','为确保失误发生，全体人员无一缺席。','为避免失误发生，全体人员缺席。','避免不再发生否定失当；“全体人员都无一缺席”中“都”可删，保留全员参加。']]],
    order:[
      [['给三句话排序：甲：把书放回架上。乙：从架上找书。丙：读完书。','乙丙甲','甲乙丙','丙乙甲','乙甲丙','先找书、再阅读、最后放回。'],
       ['给三句话排序：甲：写好回信。乙：收到来信。丙：寄出回信。','乙甲丙','甲乙丙','丙甲乙','乙丙甲','收到来信后才写回信，写好才能寄出。']],
      [['给四句话排序：甲：因此它能适应干旱。乙：仙人掌叶片退化成刺。丙：这减少了水分散失。丁：同时茎能储存水分。','乙丙丁甲','甲乙丁丙','乙甲丙丁','丁甲乙丙','乙给特征，丙用“这”承接，丁补充，甲总结。'],
       ['选择最合适的过渡句。前文：旧地图记录了河道原来的位置。后文：如今河道已改变，按旧地图走容易迷路。','然而，地图记录的并不是永远不变的世界。','因此，旧地图一定比新地图准确。','与此同时，河道永远不会移动。','既然如此，地图就没有任何价值。','前后是历史记录与现实变化的转折关系。']],
      [['给四句话排序：甲：这一现象提示我们，判断原因不能只凭一个结果。乙：小组发现甲地植物比乙地长得快。丙：进一步核对发现，甲地除了温度高，光照也更充足。丁：他们最初认为温度决定了生长速度。','乙丁丙甲','甲丙丁乙','丙乙甲丁','乙丙甲丁','先观察，再给初步解释，再查变量，最后得结论。'],
       ['前句：两组都尝试种植同一种植物。后句：这种设计不能单独说明水量对生长的影响。哪个中间句能使论证最严密？','第一组水多且光照强，第二组水少且光照弱。','两组唯一不同之处是浇水量。','两组的温度、光照、土壤和水量完全相同。','两组都按相同时间记录高度，且只有水量不同。','水量和光照同时变化，无法单独判断水量的影响。']]],
    reading:[
      [['通知：只有已报名的同学可以进实验室。小李未报名。哪个判断必然正确？','小李不能进实验室','小李是老师','所有已报名的人都一定会进入','小李不喜欢实验','未报名排除进入资格；不能推出已报名者一定进入。'],
       ['报告：本周借阅70本，比上周多10本。上周借阅多少本？','60本','70本','80本','10本','用本周70减去增加的10。']],
      [['社区调查：80人表示喜欢阅读，40人表示喜欢运动。没有记录两组是否重合。下列哪一项可以确定？','喜欢阅读的人比喜欢运动的人多40人','一共调查了120人','无人同时喜欢两项','所有喜欢运动的人都喜欢阅读','只有两组人数及其差可确定，重合情况未知。'],
       ['短文：小林第一次实验失败。他没有停止，而是记录失败条件，并只调整一个因素重试。最准确的概括是？','从失败中提取信息，用有控制的变化改进','失败证明他不适合做实验','反复尝试即可，无需记录','同时改变所有条件最有效','文中关键是记录失败、控制变量。']],
      [['材料甲：图书馆晚间到访人数增加。材料乙：延长开放后，晚间到访增加，但全天总人数不变。哪一结论最严谨？','晚间使用增加可能只是原有访客改变到访时间','延长开放必然吸引了大量新访客','全天到访人数也增加','开放时间与到访时段完全无关','总量未变，时段分布改变，不能推出新增访客。'],
       ['材料：一所学校采用新学习方法后一月的平均成绩上升，同时也增加了课时。有人据此认定新方法必然有效。哪一项最能指出论证缺陷？','没有排除新增课时对成绩的影响','成绩上升必然说明旧方法更好','成绩不可能发生变化','新方法一定对所有学生无效','两个因素同时改变，无法仅凭结果识别方法的独立效果。']]],
    classical:[
      [['“友人至，主人迎之。”中“之”指谁？','友人','主人','门','时间','“迎之”是迎接他，指先到的友人。'],
       ['“客去，主人闭门。”中“去”是什么意思？','离开','前往','归还','喜欢','客离开后主人关门。']],
      [['“童子负书而行，既至，乃释其书。”下列理解正确的是？','童子背着书走，到达后才放下书','童子欠了书款，到达后买书','童子丢掉书后才开始行走','童子责怪别人并离开','负在此是背负；既至是已经到达，乃是才；释是放下。'],
       ['“甲遗乙一书，乙读毕而还之。”这里“遗”和“还”如何理解？','赠送（或送给）、归还','遗失、返回','抛弃、环绕','遗憾、仍然','语境是甲送书给乙，乙读完归还。']],
      [['“甲置书于案，乙取而读之，毕，复置故处。”依据语境，哪项译文最准确？','甲把书放在桌上，乙取书阅读，读毕又放回原处','甲在案中立书，乙读完移到新处','乙先把书放在桌上，甲取走了书','乙读完后把旧桌子重新摆好','置是放；案是桌；之指书；故处为原处。'],
       ['“吾友闻而喜，曰：‘此非偶得，乃积日之功也。’”作者认为成功的原因是什么？','长期积累的努力，而非偶然获得','朋友听错了消息','偶然的好运决定一切','只要一天努力就会成功','非……乃……构成否定前项、肯定后项；积日指长期积累。']]]
  };
  function chinese(k,l,f,R){
    const rows=cnRows[k][l],row=rows[(f+R(rows.length))%rows.length];
    const [stem,ans,...rest]=row,exp=rest.pop();
    return choice('reason-'+l+'-'+rows.indexOf(row),stem,ans,[...new Set(rest)].filter(x=>x!==ans),exp,'先独立判断语境、因果和限定条件，再排除近似选项。',R);
  }
  function extraMath(k,l,f,R){
    const a=2+R(7),b=2+R(5),n=5+R(8),c=1+R(4);
    if(k==='power'){
      if(l===0)return f?fill('negative-power',`计算 ${a}⁻¹ 的倒数是多少？`,a,`${a}⁻¹=1/${a}，其倒数为 ${a}。`,'负指数不是负数。'):fill('zero-and-square',`计算 ${a}⁰ + ${b}²。`,1+b*b,`非零数零次幂为1，平方为 ${b*b}。`,'先分别计算幂。');
      if(l===1)return f?fill('resolve-negative',`计算 (${a}⁻¹)⁻²。`,a*a,`指数相乘为2，结果 ${a*a}。`,'先应用幂的乘方。'):fill('power-product',`计算 (${a}² × ${a}⁻¹) + ${b}⁰。`,a+1,`同底数乘法，指数2−1=1，再加1。`,'先合并同底数幂。');
      return f?fill('reverse-exponent',`已知 (${a}ˣ)² × ${a}⁻² = ${a**4}，求整数 x。`,3,`同底数指数相等：2x−2=4，所以 x=3。`,'将右边写成相同底数的幂。'):fill('power-fraction-combine',`计算 (${a}⁻² × ${a}³)² − ${b}⁰。`,a*a-1,`括号内为 ${a}，平方后减1。`,'先合并括号内，再平方。');
    }
    const hi=n+a,lo=n-c;
    if(l===0)return f?fill('set-count',`集合 A={1,2,…,${n}}，A 有多少元素？`,n,'从1数到末项，元素数为末项。','集合无重复元素。'):fill('set-overlap-simple',`A={1,2,3,4}，B={2,3,${n}}，A∩B 有多少元素？`,2,'共同的元素只有2、3。','交集只保留共同元素。');
    if(l===1)return f?fill('set-overlap-range',`A={x∈Z | 1≤x≤${n}}，B={x∈Z | ${lo}≤x≤${hi}}。A∩B 有多少元素？`,c+1,`从 ${lo} 到 ${n} 含两端，共 ${c+1} 个。`,'取范围交集并含端点。'):fill('set-union-range',`A={x∈Z | 1≤x≤${n}}，B={x∈Z | ${lo}≤x≤${hi}}。A∪B 有多少元素？`,hi,`两个区间重叠，合并后从1到 ${hi}。`,'并集重合部分只算一次。');
    return f?fill('set-inclusion-exclusion',`班中有 ${n+a+c+5} 人，${n+a} 人参加绘画，${n+c} 人参加摄影，两项至少参加一项者有 ${n+a+c} 人。两项都参加者多少人？`,n,`交集=两个项目人数和−并集人数=${n}。`,'总人数不等于参加者并集。'):fill('set-complement-intersection',`全班 ${n+a+c+6} 人，参加甲活动 ${n+a} 人，参加乙活动 ${n+c} 人，两项都参加 ${n} 人。两项都不参加者多少人？`,6,'先算并集，甲+乙−共同，再用全班人数减并集。','先求至少参加一项的人数。');
  }
  // Exam repair: new forms for the concepts that previously had only a few fixed items.
  function examMath(k,l,f,R){
    const a=3+R(6),b=2+R(5),c=2+R(5),n=4+R(6),x=2+R(5);
    if(k==='counting'){
      const tip='先判断是否同时完成、是否分先后顺序：分类相加、分步相乘，组合不计顺序。';
      if(l===0)return f?fill('count-alternatives',`选一种交通方式：有 ${a} 条公交线路或 ${b} 条地铁线路可选，一共有多少种选择？`,a+b,`只选一种方式，分类相加：${a}+${b}=${a+b}。`,tip):fill('count-stages',`有 ${a} 种上衣和 ${b} 种裤子，各选一件，搭配方式有多少种？`,a*b,`每种上衣都能搭配 ${b} 种裤子，分步相乘：${a}×${b}=${a*b}。`,tip);
      if(l===1)return f?fill('ordered-pair',`从 ${n} 人中选队长和副队长各一名，不可兼任，共几种选法？`,n*(n-1),`两个职务不同，先选 ${n} 人中的一人，再选剩下 ${n-1} 人中的一人，共 ${n*(n-1)} 种。`,tip):fill('unordered-pair',`从 ${n} 人中任选两人一起值日，不分先后，共多少种选法？`,n*(n-1)/2,`两人不分先后，${n}×${n-1} 中每一对计了两次，除以2得 ${n*(n-1)/2}。`,tip);
      return f?fill('exclude-one-pair',`从 ${n} 本不同的书中选两本，不分先后，其中指定的两本不能同时选。共有多少种？`,n*(n-1)/2-1,`所有两本组合为 ${n*(n-1)/2}，去掉唯一禁止的一对，得 ${n*(n-1)/2-1}。`,tip):fill('two-routes',`从甲去乙有 ${a} 条路，从乙去丙有 ${b} 条路；甲也可直接去丙，有 ${c} 条路。只选其中一种方式，共多少条路线？`,a*b+c,`经乙是分步相乘 ${a}×${b}，与直达分类相加 ${c}，共 ${a*b+c}。`,tip);
    }
    if(k==='functionValue'){
      const tip='把自变量代入正确的式子；分段式先判断属于哪个区间。';
      if(l===0)return f?fill('linear-value',`已知 f(x)=${a}x−${b}，求 f(${x}) 的值。`,a*x-b,`代入 x=${x}，${a}×${x}−${b}=${a*x-b}。`,tip):fill('quadratic-value',`已知 f(x)=x²+${a}，求 f(−${x}) 的值。`,x*x+a,`负数代入平方要加括号，(−${x})²+${a}=${x*x+a}。`,tip);
      if(l===1)return f?fill('piece-boundary',`f(x)=${a}x+${b}（x＜${x}），f(x)=x²−${c}（x≥${x}）。求 f(${x})。`,x*x-c,`等号属于第二段，代入得 ${x*x-c}。`,tip):fill('root-domain-edge',`函数 f(x)=√(x−${a})，使函数有意义的最小实数 x 是多少？`,a,`根号内非负：x−${a}≥0，最小值 ${a}。`,tip);
      return f?fill('solve-value',`f(x)=${a}x+${b}，已知 f(t)=${a*x+b}，求 t。`,x,`由 ${a}t+${b}=${a*x+b}，解得 t=${x}。`,tip):fill('denominator-exclusion',`f(x)=1/(x−${a})。在整数0到 ${a+b}（含首尾）中，有多少个数能作为自变量？`,a+b,`共 ${a+b+1} 个整数，只有 x=${a} 时分母为0，去掉一个，还剩 ${a+b} 个。`,tip);
    }
    const tip='底数相同的幂相乘指数相加，相除相减，幂的乘方指数相乘；指数式与对数式可以互化。';
    if(l===0)return f?fill('multiply-same-base',`计算 ${a}² × ${a}¹。`,a**3,`指数2+1=3，结果为 ${a**3}。`,tip):fill('divide-same-base',`计算 ${b}⁴ ÷ ${b}²。`,b**2,`指数4−2=2，结果为 ${b**2}。`,tip);
    if(l===1)return f?fill('nested-power',`计算 (${b}²)² ÷ ${b}³。`,b,`指数先相乘再相减：2×2−3=1，结果 ${b}。`,tip):fill('power-to-log',`若 ${b}ˣ=${b**x}，则 log${sub(b)}${b**x} 的值是多少？`,x,`指数与对数互化，所求是底数 ${b} 的指数 ${x}。`,tip);
    return f?fill('power-inverse',`计算 (${b}³ ÷ ${b}¹)² ÷ ${b}³。`,b,`指数 (3−1)×2−3=1，得 ${b}。`,tip):fill('power-equation',`已知 ${b}ˣ×${b}²=${b**(x+2)}，求 x。`,x,`同底数指数相等：x+2=${x+2}，因此 x=${x}。`,tip);
  }
  function examEnglish(k,l,f,R){
    const people=['Mia','Leo','Amy','Ben','Lily','Tom'];
    const name=people[R(people.length)];
    if(k==='wordClass'){
      const bank=[
        ['care','careful','carefully','careless','The glass is fragile. '+name+' carried it ___.','carefully','空格修饰动词 carried，应用副词 carefully。'],
        ['success','succeed','successful','successfully','After weeks of practice, '+name+' finally completed the task ___.','successfully','修饰 completed 的是副词。'],
        ['beauty','beautiful','beautifully','beautify','The flowers in the garden look ___.','beautiful','look 作系动词，后接形容词作表语。'],
        ['health','healthy','healthily','unhealthy',name+' exercises every day and eats vegetables to stay ___.','healthy','stay 后接形容词，语境强调健康。'],
        ['decide','decision','decisive','decisively','After discussing the plan, '+name+' made a ___.','decision','a 后需要单数可数名词，make a decision 为固定搭配。'],
        ['arrive','arrival','arriving','arrived','The class was waiting for the bus. Its ___ was delayed by traffic.','arrival','its 后需要名词，此处 arrival 指到达。']
      ];
      const row=bank[(l*2+f+R(bank.length))%bank.length],opts=row.slice(0,4),q=row[4],ans=row[5],exp=row[6];
      return l===0?choice('word-class-'+bank.indexOf(row),q,ans,opts.filter(o=>o!==ans),exp,'看空格修饰什么，先判断所需词性。',R):fill('word-class-'+bank.indexOf(row),q+'（从 '+opts.join(' / ')+' 中选一个词填空）',ans,exp,'先找句子结构，再结合上下文。');
    }
    const bank=[
      ['The school opens its computer room after class so students without computers at home can finish their projects.','What is the most likely purpose?','To help more students complete their work.',['To stop students using computers.','To replace all classes with projects.','To make everyone buy a computer.'],'开放电脑室的对象是家里没有电脑的学生，目的是帮助他们完成项目。'],
      [name+' arrived at the library just as it closed. A return box stood outside, and '+name+' placed the book inside.','What can we infer?','Books can be returned after closing time.',['The library stayed open all night.','The book was bought at the library.','Borrowing books is no longer possible.'],'闭馆后仍能将书放进还书箱，可以推断可在闭馆后还书。'],
      ['The bus was full. When an older passenger got on, '+name+' stood up and offered a seat.','What does '+name+'’s action show?','Consideration for others.',['Fear of buses.','A dislike of older people.','A wish to leave the bus.'],'主动让座这个明确动作表明体谅他人。'],
      ['The town planted trees along the road. On hot days, more people chose to walk there because the path was shaded.','Why did more people walk there?','The trees made the path more comfortable.',['Cars were banned everywhere.','All shops closed early.','The road became shorter.'],'原文给出原因 because the path was shaded，树荫让步行更舒适。'],
      [name+' tried a recipe twice. The first cake was too dry. After adding more milk, the second cake was softer.','What helped improve the cake?','Changing the amount of milk.',['Making the oven colder.','Using less milk.','Buying a different cake.'],'第二次多加牛奶后变软，唯一有依据的改变是牛奶用量。'],
      ['The sign said “Please speak quietly near the reading room.” '+name+' lowered their voice before walking past.','What is supported by the passage?','The sign reminds people not to disturb readers.',['Talking is banned throughout the building.','The reading room is empty.','Visitors must leave immediately.'],'标识仅要求在阅览室附近小声，不支持全楼禁言等扩大范围的说法。']
    ];
    const row=bank[(l*2+f+R(bank.length))%bank.length],idx=bank.indexOf(row);
    return choice('evidence-'+idx,row[0]+' '+row[1],row[2],row[3],row[4],'必须有原文事实支持，排除把范围扩大或凭空猜测的选项。',R);
  }
  function generate(o={}){
    const k=familyFor(o);if(!k)return null;
    const l=Math.max(0,Math.min(2,Number(o.difficulty)||0))|0;
    const seed=String(o.seed??0), attempt=Number.isFinite(+o.attempt)?Math.abs(Math.trunc(+o.attempt)):0;
    const R=random([k,l,seed,attempt].join('|')),f=(hash(k+seed)+attempt)%2;
    const isCN=Object.hasOwn(cnRows,k),extra=k==='power'||k==='sets';
    const examM=['counting','functionValue','powerRules'].includes(k),examE=['wordClass','inference'].includes(k);
    const maths=extra||examM||['absolute','sequence','vector','log'].includes(k);
    const q=examM?examMath(k,l,f,R):examE?examEnglish(k,l,f,R):isCN?chinese(k,l,f,R):extra?extraMath(k,l,f,R):maths?math(k,l,f,R):english(k,l,f,R);
    if(!q)return null;
    if(q.type==='fill' && /^-?\d+$/.test(q.answer)) q.q+='（只填数字，负数保留负号）';
    const family=k,form=k+'/'+q.form,difficulty=l;
    return {...q,family,form,difficulty,id:'adapt_'+k+'_'+hash(q.q).toString(36),subj:isCN?'cn':maths?'math':'en',tag:o.tag||names[k]||({power:'指数运算',sets:'集合运算',punct:'标点',idiom:'成语语境',sentence:'病句',order:'衔接排序',reading:'材料推断',classical:'文言理解'})[k],...(o.pid?{pid:o.pid}:{}),...(o.skill!=null?{skill:o.skill}:{}),...(o.stage!=null?{stage:o.stage}:{})};
  }
  root.AdaptiveQuestionBank=Object.freeze({generate,familyFor});
})(typeof window==='object'?window:globalThis);
