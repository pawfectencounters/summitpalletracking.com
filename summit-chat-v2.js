document.body.insertAdjacentHTML("beforeend", "<div id=\"summit-chat-widget\">\n  <button class=\"sc-launcher\" id=\"sc-launcher\" type=\"button\"><span class=\"sc-avatar\">S</span><span>Chat with Summit</span><span class=\"sc-pulse\"></span></button>\n  <div class=\"sc-chat\" id=\"sc-chat\" role=\"dialog\" aria-label=\"Summit chat assistant\">\n    <div class=\"sc-head\">\n      <div class=\"sc-head-top\">\n        <div class=\"sc-title\"><div class=\"sc-avatar-lg\">S</div><div><h3 id=\"sc-chatTitle\">Summit Assistant</h3><p id=\"sc-chatSub\">Typically replies instantly · AI first, Joe on backup</p></div></div>\n        <button class=\"sc-close\" id=\"sc-close\" type=\"button\" aria-label=\"Close\">×</button>\n      </div>\n      <div class=\"sc-lang\"><button id=\"sc-langEn\" class=\"sc-active\" type=\"button\">English</button><button id=\"sc-langZh\" type=\"button\">中文</button></div>\n    </div>\n    <div class=\"sc-status\"><span>🟢 Online</span><span id=\"sc-modeLabel\">Mode: AI answering</span><span>Joe: sale@summitpalletracking.com</span></div>\n    <div class=\"sc-messages\" id=\"sc-messages\"></div>\n    <div class=\"sc-quick\" id=\"sc-quick\"></div>\n    <form class=\"sc-composer\" id=\"sc-composer\"><input id=\"sc-input\" autocomplete=\"off\" placeholder=\"Type your question…\"><button class=\"sc-send\" type=\"submit\" aria-label=\"Send\">➤</button></form>\n  </div>\n</div>");
(function(){
  var LANG=(document.documentElement.lang||'en').toLowerCase().indexOf('zh')===0?'zh':'en';
  var handoffStep=0, lead={name:'',phone:'',need:''};
  var T={
    en:{title:'Summit Assistant',sub:'Typically replies instantly · AI first, Joe on backup',placeholder:'Type your question…',modeAI:'Mode: AI answering',modeHuman:'Mode: Transferring to Joe',
      greet:"Hi, I'm the Summit assistant 👋\nI can answer questions about racking installation, new & used rack, removal, layout & permits, and service areas.\n\nFor an exact quote I’ll connect you to Joe — just ask, or tap a topic below.",
      quick:['💰 Price / Quote','📍 Service area','📦 Used rack','📐 Permits','👤 Talk to Joe'],
      fallback:"I don’t want to guess on that one — that’s a question for Joe directly.\nI’ll pass it to him. Can I get your name first? (Just your name is fine.)",
      askPhone:function(n){return 'Thanks, '+n+'. What’s the best phone number for Joe to reach you?';},
      askNeed:'Got it. In one sentence, what do you need help with? (e.g. warehouse size, city, install / removal / rack purchase)',
      gotNeed:'Got it — noted. What’s the best phone number for Joe to reach you?',
      done:'Perfect — I’ve got everything. Tap below to chat live with Joe now, or email or call him directly.'},
    zh:{title:'Summit 助手',sub:'通常秒回 · AI 先答，答不上来转 Joe',placeholder:'输入你的问题…',modeAI:'状态：AI 回答中',modeHuman:'状态：正在转 Joe',
      greet:"你好，我是 Summit 助手 👋\n货架安装、新/二手货架、拆除回收、布局与许可证、服务区域这些我都能答。\n\n需要准确报价的话我会转给 Joe — 直接问我，或点下面的话题。",
      quick:['💰 价格 / 报价','📍 服务区域','📦 二手货架','📐 许可证','👤 找 Joe 真人'],
      fallback:"这个问题我不想乱猜，最好让 Joe 本人来答。\n我帮你转给他 — 先告诉我你的名字可以吗？（只留名字就行）",
      askPhone:function(n){return '谢谢，'+n+'。留一个 Joe 能联系到你的电话？';},
      askNeed:'好的。一句话说一下你的需求就行（比如仓库多大、在哪个城市、要安装 / 拆除 / 买货架）',
      gotNeed:'好的，我记下了。留一个 Joe 能联系到你的电话？',
      done:'信息齐了。点下面就能跟 Joe 实时聊，也可以发邮件或直接打他电话。'}
  };
  function $(id){return document.getElementById(id);}
  function openChat(){$('sc-chat').classList.add('sc-open');$('sc-launcher').style.display='none';if(!$('sc-messages').children.length) startChat();}
  function closeChat(){$('sc-chat').classList.remove('sc-open');$('sc-launcher').style.display='flex';}
  function setLang(l){LANG=l;$('sc-langEn').classList.toggle('sc-active',l==='en');$('sc-langZh').classList.toggle('sc-active',l==='zh');$('sc-chatTitle').textContent=T[l].title;$('sc-chatSub').textContent=T[l].sub;$('sc-input').placeholder=T[l].placeholder;$('sc-modeLabel').textContent=handoffStep?T[l].modeHuman:T[l].modeAI;renderQuick();if(!$('sc-messages').children.length) startChat(true);}
  function renderQuick(){var q=T[LANG].quick;$('sc-quick').innerHTML=q.map(function(x){return '<button type="button">'+x+'</button>';}).join('');Array.prototype.forEach.call($('sc-quick').querySelectorAll('button'),function(b){b.addEventListener('click',function(){quickAsk(b);});});}
  function quickAsk(btn){var t=btn.textContent;if(t.indexOf('Joe')>-1||t.indexOf('真人')>-1){handleUser(LANG==='zh'?'我要找真人':'I want to talk to a person');}else if(t.indexOf('Price')>-1||t.indexOf('价格')>-1){handleUser(LANG==='zh'?'报价多少钱？':'How much does it cost?');}else if(t.indexOf('area')>-1||t.indexOf('区域')>-1){handleUser(LANG==='zh'?'你们服务哪些区域？':'What areas do you serve?');}else if(t.indexOf('Used')>-1||t.indexOf('二手')>-1){handleUser('Do you sell used rack?');}else{handleUser(LANG==='zh'?'许可证能帮忙吗？':'Can you help with permits?');}}
  function addMsg(text,who){var d=document.createElement('div');d.className='sc-msg sc-'+who;d.textContent=text;$('sc-messages').appendChild(d);$('sc-messages').scrollTop=$('sc-messages').scrollHeight;return d;}
  function addHTML(html){var d=document.createElement('div');d.className='sc-msg sc-ai';d.innerHTML=html;$('sc-messages').appendChild(d);$('sc-messages').scrollTop=$('sc-messages').scrollHeight;return d;}
  function typing(cb,delay){var t=document.createElement('div');t.className='sc-typing';t.textContent=LANG==='zh'?'正在输入…':'Typing…';$('sc-messages').appendChild(t);$('sc-messages').scrollTop=$('sc-messages').scrollHeight;setTimeout(function(){t.remove();cb();},delay||650);}
  function startChat(force){if(force) $('sc-messages').innerHTML='';renderQuick();typing(function(){addMsg(T[LANG].greet,'ai');},400);}
  function answerFor(qRaw){
    var q=qRaw.toLowerCase();
    var has=function(){for(var i=0;i<arguments.length;i++){if(q.indexOf(arguments[i])>-1) return true;}return false;};
    var zh=/[\u4e00-\u9fff]/.test(qRaw);
    if(has('你是真人','你是机器人','你是ai','are you a robot','are you human','are you ai','are you real','你是人吗','真人还是机器人')) return {type:'text',text: zh||LANG==='zh' ?
      "我是 Summit 的 AI 助手，先帮你答常见问题；答不上来的就转给 Joe 真人。\n想直接找 Joe 的话，点下面「找 Joe 真人」就行。" :
      "I’m Summit’s AI assistant — I answer common questions first, and anything I can’t answer goes to Joe, a real person.\nWant Joe directly? Tap “Talk to Joe” below."};
    if(has('谢谢','thank','thanks','thx','多谢')) return {type:'text',text: zh||LANG==='zh' ? "不客气！还有别的想问的随时说，或者点「找 Joe 真人」让 Joe 跟进。" : "You’re welcome! Ask me anything else, or tap “Talk to Joe” and Joe will follow up."};
    if(has('在吗','有人吗','在么','anyone there','are you there','在不在线')) return {type:'text',text: zh||LANG==='zh' ? "在，我在。AI 先回答，答不上来的转给 Joe。\n你想问什么？报价、买货架、安装、拆除都可以。" : "Here — I’m online. I answer first, and Joe takes over anything I can’t handle.\nWhat do you need — a quote, racking, installation, or removal?"};
    if(has('talk to a person','real person','human','agent','真人','人工','找joe','找 joe','联系人')) return {type:'handoff'};
    if(has('guarantee','inspector','seismic inspection','next tuesday','contract','legally','保证','承诺','具体日期','检查员')) return {type:'handoff'};
    if(has('buyback','回收价','卖旧','旧货架卖','撤仓','卖掉','能卖多少钱')) return {type:'text',text: zh||LANG==='zh' ?
      "收，撤仓回收是我们的主业之一。\n价格一般是市价的 30%–40%，具体看货架的成色、规格和数量；整仓拆除、清场一条龙，拆下来的货架款可以直接抵一部分人工费。\n把仓库地址和大概数量发给 Joe，他安排人上门评估，给你个实在价。" :
      "Yes — buyback is one of our core services.\nWe typically pay 30%–40% of market price, depending on condition, size, and quantity. Full teardown and clear-out included, and the buyback value can offset part of the labor cost.\nSend Joe the warehouse address and rough quantity and he’ll arrange an on-site evaluation with a firm price."};
    if(has('price','cost','how much','quote','报价','价格','多少钱','费用')) return {type:'text',text: zh||LANG==='zh' ?
      "报价要看现场，没法直接报一个死数 — 这点我不乱报。\n\n价格主要看这几样：货架的数量和规格（立柱多高、横梁多长）、用新料还是二手料、仓库层高和所在城市、要不要办许可证。\n\nJoe 可以免费上门勘测，给你一份材料 + 人工分开列的分项报价，中英文都行。告诉我仓库大概多大、在哪个城市，我先帮你记下来转给 Joe；或者直接点「找 Joe 真人」留电话。" :
      "I can’t give an exact price without seeing the site — and I won’t guess one.\n\nPricing depends on: rack quantity and size (upright height, beam length), new vs. used material, ceiling height and city, and whether permits are needed.\n\nJoe offers a free site assessment and an itemized material + labor quote (EN / 中文). Tell me roughly how big your warehouse is and which city it’s in, and I’ll pass it to Joe — or tap “Talk to Joe” and leave your number."};
    if(has('尺寸','多高','多长','多大','size','dimension','wire deck','层网','规格') || (has('how tall','how long') && has('beam','upright','rack','deck','横梁','立柱','货架'))) return {type:'text',text: zh||LANG==='zh' ?
      "尺寸很全，新货二手都有现货：\n• 立柱：8 英尺到 24 英尺高\n• 横梁：8 / 9 / 10 / 12 英尺\n• 层网（wire deck）：36\"×42\"、42\"×46\"、42\"×56\"\n\n告诉我你要的高度、深度和数量，我帮你记下来，Joe 帮你查现货和报价。" :
      "We stock a full range, new and used:\n• Uprights: 8 ft to 24 ft high\n• Beams: 8 / 9 / 10 / 12 ft\n• Wire decks: 36\"×42\", 42\"×46\", 42\"×56\"\n\nTell me the height, depth, and quantity you need and I’ll note it down — Joe will check stock and pricing."};
    if(has('used','second hand','二手','旧货架')) return {type:'text',text: zh||LANG==='zh' ?
      "有，新货架和二手货架都卖，立柱、横梁、层网都有库存。\n二手按成色定价，通常比新料省不少，适合扩仓、临时仓或者预算紧的项目；新料适合要长期用、规格统一的仓。\n告诉 Joe 你要的高度、深度和数量，他帮你查现货、报个价。" :
      "Yes — we sell both new and used rack: uprights, beams, and wire decking in stock.\nUsed rack is priced by condition and usually saves a lot vs. new — good for expansions, temporary space, or tight budgets. New rack is best for long-term use and uniform specs.\nTell Joe your height, depth, and quantity and he’ll check stock and pricing."};
    if(has('remov','recycl','teardown','拆除','回收','拆掉','搬走')) return {type:'text',text: zh||LANG==='zh' ?
      "做，拆除回收是我们的主业之一。\n整仓拆除、清场、回收一条龙，都是自己的 crew，拆下来的货架还能抵一部分费用（buyback credit）。\n仓库地址和大概数量发给 Joe，他就能安排评估和排期。" :
      "Yes — removal & recycling is one of our core services.\nFull teardown and clear-out by our own crew, with buyback credit on the racking we remove.\nSend Joe the address and rough quantity and he’ll arrange an evaluation and schedule."};
    if(has('install','安装','装货架','setup','erect')) return {type:'text',text: zh||LANG==='zh' ?
      "安装我们全包：新装、改造、扩仓都可以，自己的 insured crew，按规范和 code 施工，装完会检查。\n工期看规模 — 小仓几天，大项目分阶段做，尽量不耽误你正常出货。\n免费勘测后 Joe 会给你明确工期和分项报价。" :
      "We handle full installation: new installs, reconfigures, and expansions, with our own insured crew — installed to spec and to code, and inspected after.\nTimeline depends on size (small jobs a few days, larger projects in phases, scheduled around your operations).\nJoe gives you a firm timeline and itemized quote after the free site assessment."};
    if(has('permit','许可证','许可','图纸','permit-ready','city approval')) return {type:'text',text: zh||LANG==='zh' ?
      "可以帮忙。我们做布局规划，也提供 permit-ready 的文档支持（图纸和资料按城市要求准备）。\n能不能过、要多久，要看城市和货架高度 — 这类细节 Joe 会在勘测时跟你确认，不会先给你打包票。" :
      "Yes. We do layout planning and permit-ready documentation support — drawings and paperwork prepared to city requirements.\nApproval timing depends on the city and rack height, so Joe confirms the specifics during the site assessment — no empty promises up front."};
    if(has('delivery','送货','运费','送到','deliver')) return {type:'text',text: zh||LANG==='zh' ?
      "可以安排送货。费用和时间看距离和数量，Joe 报价的时候会一起算进去。\n告诉我送货地址和要的东西，我帮你记下来转给 Joe。" :
      "Yes, delivery can be arranged. Cost and timing depend on distance and quantity — Joe includes it in the quote.\nTell me the delivery address and what you need and I’ll pass it to Joe."};
    if(has('付款','怎么付','payment','pay','定金','deposit','刷卡','zelle','现金','支票')) return {type:'text',text: zh||LANG==='zh' ?
      "现金、支票、Zelle、刷卡都可以。\n一般是先付一部分定金，尾款按完工进度付，具体写在报价和合同里，Joe 会跟你确认清楚再开工。" :
      "Cash, check, Zelle, and card are all accepted.\nTypically a deposit up front with the balance on completion — the exact terms are written in the quote and contract, and Joe confirms them with you before work starts."};
    if(has('timeline','多久','工期','多长时间','when can') || (has('how long') && has('install','take','job','project','done','finish'))) return {type:'text',text: zh||LANG==='zh' ? "工期取决于仓库大小和项目类型。勘测后我们会给明确排期，不口头乱承诺。\n着急的项目直接打 951-742-2756 跟 Joe 说，通常能优先排。" : "It depends on warehouse size and project type. After the site assessment we give you a firm schedule — no vague promises.\nIn a rush? Call Joe at 951-742-2756 and he’ll try to prioritize it."};
    if(has('houston','chicago','atlanta','new jersey','芝加哥','亚特兰大','新泽西','area','serve','location','where','区域','服务范围','哪里','哪些地方','哪些城市','休斯顿','los angeles','california')) return {type:'text',text: zh||LANG==='zh' ?
      "我们总部在 City of Industry, CA，服务整个南加州（洛杉矶、橙县、内陆帝国一带）、休斯敦、芝加哥、亚特兰大和新泽西州。\n\n其他城市也不是完全不做 — 留个地址给 Joe，他确认能不能排 crew 过去。" :
      "We’re based in City of Industry, CA and serve all of Southern California (LA, Orange County, Inland Empire), Houston, Chicago, Atlanta, and New Jersey.\n\nOutside those areas? Leave your city for Joe — he’ll confirm if we can send a crew."};
    if(has('camera','security','监控','摄像头','安防')) return {type:'text',text: zh||LANG==='zh' ?
      "也做，仓库监控安装是我们的服务之一。\n告诉 Joe 仓库大小和要覆盖的区域（出入口、货架区、装卸区），他会把监控一起做到报价里。" :
      "Yes, we also install warehouse security cameras.\nTell Joe your warehouse size and which areas need coverage (entrances, rack aisles, dock), and he’ll include it in the quote."};
    if(has('contact','phone','email','电话','邮箱','联系方式','地址','address')) return {type:'text',text:"Joe · Sales Director\n📞 951-742-2756\n✉️ sale@summitpalletracking.com\n📍 999 Stimson Ave, City of Industry, CA 91745\n\nYou can also tap “Talk to Joe” and leave your number — he’ll call you back."};
    if(has('hello','hi','你好','您好','hey')) return {type:'text',text: zh||LANG==='zh' ? "你好！你想了解哪方面？我都能先帮你答：\n• 报价 / 价格\n• 买货架（新货、二手都有）\n• 安装、拆除回收\n• 许可证、服务区域\n直接问我就行，答不上来的我转给 Joe。" : "Hi there! I can help with:\n• Pricing / quotes\n• Buying rack (new or used)\n• Installation, removal & recycling\n• Permits and service areas\nJust ask — and if I can’t answer, I’ll connect you to Joe."};
    if(has('service','服务','做什么','what do you do','业务')) return {type:'text',text: zh||LANG==='zh' ? "我们 Summit Industrial Group（2020 年成立）主要做：\n• 货架安装 / 改造 / 扩仓\n• 拆除与回收（可抵价）\n• 新 & 二手货架销售\n• 布局规划 + 许可证文档\n• 仓库监控安装\n服务南加州、休斯敦、芝加哥、亚特兰大和新泽西州，中英双语。你现在最需要哪一项？" : "Summit Industrial Group (since 2020) does:\n• Racking installation & reconfiguration\n• Removal & recycling (with buyback credit)\n• New & used rack sales\n• Layout planning + permit documentation\n• Security camera installation\nServing Southern California, Houston, Chicago, Atlanta, and New Jersey, bilingual EN/中文. Which one do you need?"};
    return {type:'handoff'};
  }
  function handleUser(text){
    addMsg(text,'user');
    if(handoffStep===1){ var t=text.replace(/^(我叫|我是)\s*/,'').replace(/^(my name is|i'm|i am)\s*/i,'').trim(); if(t.length>12 || /[?？]/.test(t) || /吗/.test(t) || /需要|need|want/i.test(t)){ lead.need=text; lead.name=''; handoffStep=2; typing(function(){addMsg(T[LANG].gotNeed,'ai');}); return; } lead.name=t; handoffStep=2; typing(function(){addMsg(T[LANG].askPhone(lead.name),'ai');}); return; }
    if(handoffStep===2){ var m=text.match(/[\d][\d\s\-()+]{6,}/); lead.phone=m?m[0].trim():text; if(lead.need){ handoffStep=0; $('sc-modeLabel').textContent=T[LANG].modeAI; typing(function(){addMsg(T[LANG].done,'ai'); showLeadCard();}); return; } handoffStep=3; typing(function(){addMsg(T[LANG].askNeed,'ai');}); return; }
    if(handoffStep===3){ lead.need=text; handoffStep=0; $('sc-modeLabel').textContent=T[LANG].modeAI; typing(function(){addMsg(T[LANG].done,'ai'); showLeadCard();}); return; }
    if(/你(会|说|讲)中文|说中文|中文吗|can you speak chinese|speak chinese/i.test(text)){ if(LANG!=='zh') setLang('zh'); typing(function(){addMsg('会，我会说中文。有什么可以帮你？','ai');}); return; }
    if(/speak english|说英文|英文吗/i.test(text)){ if(LANG!=='en') setLang('en'); typing(function(){addMsg('Yes, I speak English. How can I help?','ai');}); return; }
    var ans=answerFor(text);
    if(ans.type==='handoff'){ startHandoff(); return; }
    typing(function(){addMsg(ans.text,'ai');});
  }
  function startHandoff(){
    handoffStep=1; $('sc-modeLabel').textContent=T[LANG].modeHuman;
    typing(function(){ addMsg(T[LANG].fallback,'ai'); addMsg(LANG==='zh'?'已切换：接下来由 Joe 跟进 👤':'Switched: Joe will follow up from here 👤','system'); },700);
  }
  function openLiveChat(){
    try{
      if(window.Tawk_API && typeof Tawk_API.showWidget==='function'){
        if(lead.name){ try{ Tawk_API.setAttributes({name: lead.name}, function(){}); }catch(e){} }
        Tawk_API.showWidget();
        Tawk_API.maximize();
        closeChat();
        return true;
      }
    }catch(e){}
    return false;
  }
  function showLeadCard(){
    var dispName=lead.name||(LANG==='zh'?'未留名':'Not given');
    var subj=encodeURIComponent('Website chat lead — '+dispName);
    var body=encodeURIComponent('New lead from summitpalletracking.com chat\n\nName: '+dispName+'\nPhone: '+lead.phone+'\nNeed: '+lead.need+'\n\nPlease follow up.');
    var mail='mailto:sale@summitpalletracking.com?subject='+subj+'&body='+body;
    var html='<div class="sc-handoff"><b>📩 '+(LANG==='zh'?'发给 Joe':'Send to Joe')+'</b>'+
    '<label>'+(LANG==='zh'?'姓名':'Name')+'</label><input value="'+escapeHtml(dispName)+'" readonly>'+
    '<label>'+(LANG==='zh'?'电话':'Phone')+'</label><input value="'+escapeHtml(lead.phone)+'" readonly>'+
    '<label>'+(LANG==='zh'?'需求':'Need')+'</label><textarea readonly>'+escapeHtml(lead.need)+'</textarea>'+
    '<div class="sc-actions"><button type="button" id="sc-liveChat" class="sc-primary">💬 '+(LANG==='zh'?'跟 Joe 实时聊':'Chat live with Joe')+'</button><a class="sc-orange" href="'+mail+'">✉️ '+(LANG==='zh'?'邮件发给 Joe':'Email Joe')+'</a><a href="tel:+19517422756">📞 Call 951-742-2756</a><button type="button" id="sc-copyLead">📋 '+(LANG==='zh'?'复制信息':'Copy info')+'</button></div></div>';
    addHTML(html);
    var live=$('sc-liveChat');
    if(live) live.addEventListener('click',function(){ if(!openLiveChat()){ liveChatTries=(liveChatTries||0)+1; if(liveChatTries>=2){ window.open('https://tawk.to/chat/6b0e67f0120b2f2d81c2052b/1k8o4c15t','_blank'); addMsg(LANG==='zh'?'已经在新窗口帮你打开了实时聊天，直接在里面跟 Joe 聊就行。':'I’ve opened the live chat in a new window — you can talk to Joe right there.','ai'); } else { addMsg(LANG==='zh'?'实时聊天还在加载，稍等几秒再点一次就行。':'Live chat is still loading — please tap again in a few seconds.','ai'); } } });
    var b=$('sc-copyLead');
    if(b) b.addEventListener('click',function(){var txt='Name: '+dispName+'\nPhone: '+lead.phone+'\nNeed: '+lead.need+'\n— via Summit website chat';if(navigator.clipboard) navigator.clipboard.writeText(txt);b.textContent=LANG==='zh'?'已复制 ✓':'Copied ✓';});
  }
  function escapeHtml(s){return s.replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  $('sc-launcher').addEventListener('click',openChat);
  $('sc-close').addEventListener('click',closeChat);
  $('sc-langEn').addEventListener('click',function(){setLang('en');});
  $('sc-langZh').addEventListener('click',function(){setLang('zh');});
  $('sc-composer').addEventListener('submit',function(e){e.preventDefault();var v=$('sc-input').value.trim();if(!v) return;$('sc-input').value='';handleUser(v);});
  setLang(LANG);
})();


