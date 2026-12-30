/* Pure local generator. No storage access or network requests. */
(function(root){
  'use strict';
  const mapId={math5:'absolute',math17:'log',math24:'sequence',math29:'vector',en3:'questionWord',en9:'speech',en13:'context',en15:'notice'};
  const mapSkill={0:'absolute',2:'log',3:'sequence',5:'vector',6:'where',7:'when',8:'speech',10:'where',11:'notice'};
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
        return fill('step',`一个等差数列第 1 项是 ${a}，第 ${n} 项是 ${last}。相邻两项相差多少（后一项减前一项）？`,d,`两项总共增加 ${last-a}，中间有 ${n-1} 个间隔，公差是 ${d}。`,'间隔数不等于项数。');
      }if(l===1){
        if(!f)return fill('sum-ends',`剧场有 ${n} 排座位，各排座位数成等差数列。首排 ${a} 座，末排 ${last} 座，全场一共多少座？`,sum,`每排平均 (${a}+${last})÷2 个座位，乘 ${n} 排得 ${sum}。`,tip);
        return fill('find-index',`小林第1天练 ${a} 次投篮，以后每天比前一天多练 ${d} 次。他在哪一天恰好练 ${last} 次？（填天数）`,n,`从 ${a} 增到 ${last} 需 ${n-1} 个间隔；第1天已经有 ${a} 次，所以是第 ${n} 天。`,'先找增加的次数，再还原天数。');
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
  function generate(o={}){
    const k=familyFor(o);if(!k)return null;
    const l=Math.max(0,Math.min(2,Number(o.difficulty)||0))|0;
    const seed=String(o.seed??0), attempt=Number.isFinite(+o.attempt)?Math.abs(Math.trunc(+o.attempt)):0;
    const R=random([k,l,seed,attempt].join('|')),f=(hash(k+seed)+attempt)%2;
    const maths=['absolute','sequence','vector','log'].includes(k);
    const q=maths?math(k,l,f,R):english(k,l,f,R);
    if(!q)return null;
    if(q.type==='fill' && /^-?\d+$/.test(q.answer)) q.q+='（只填数字，负数保留负号）';
    const family=k,form=k+'/'+q.form,difficulty=l;
    return {...q,family,form,difficulty,id:'adapt_'+k+'_'+hash(q.q).toString(36),subj:maths?'math':'en',tag:o.tag||names[k],...(o.pid?{pid:o.pid}:{}),...(o.skill!=null?{skill:o.skill}:{}),...(o.stage!=null?{stage:o.stage}:{})};
  }
  root.AdaptiveQuestionBank=Object.freeze({generate,familyFor});
})(typeof window==='object'?window:globalThis);
