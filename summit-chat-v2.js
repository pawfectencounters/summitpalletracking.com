document.body.insertAdjacentHTML("beforeend", "<div id=\"summit-chat-widget\">\n  <button class=\"sc-launcher\" id=\"sc-launcher\" type=\"button\"><span class=\"sc-avatar\">S</span><span>Chat with Summit</span><span class=\"sc-pulse\"></span></button>\n  <div class=\"sc-chat\" id=\"sc-chat\" role=\"dialog\" aria-label=\"Summit chat assistant\">\n    <div class=\"sc-head\">\n      <div class=\"sc-head-top\">\n        <div class=\"sc-title\"><div class=\"sc-avatar-lg\">S</div><div><h3 id=\"sc-chatTitle\">Summit Assistant</h3><p id=\"sc-chatSub\">Typically replies instantly · AI first, live agent on backup</p></div></div>\n        <button class=\"sc-close\" id=\"sc-close\" type=\"button\" aria-label=\"Close\">×</button>\n      </div>\n      <div class=\"sc-lang\"><button id=\"sc-langEn\" class=\"sc-active\" type=\"button\">English</button><button id=\"sc-langZh\" type=\"button\">中文</button></div>\n    </div>\n    <div class=\"sc-status\"><span>🟢 Online</span><span id=\"sc-modeLabel\">Mode: AI answering</span><span>Contact: sale@summitpalletracking.com</span></div>\n    <div style=\"padding:8px 12px 0 12px;\"><button type=\"button\" id=\"sc-liveAlways\" class=\"sc-primary\" style=\"width:100%;cursor:pointer;\">💬 Live Agent · 真人客服</button></div>\n    <div class=\"sc-messages\" id=\"sc-messages\"></div>\n    <div class=\"sc-quick\" id=\"sc-quick\"></div>\n    <form class=\"sc-composer\" id=\"sc-composer\"><input id=\"sc-input\" autocomplete=\"off\" placeholder=\"Type your question…\"><button class=\"sc-send\" type=\"submit\" aria-label=\"Send\">➤</button></form>\n  </div>\n</div>");
(function(){
  var LANG=(document.documentElement.lang||'en').toLowerCase().indexOf('zh')===0?'zh':'en';
  var handoffStep=0, lead={name:'',phone:'',need:''};
  var T={
    en:{title:'Summit Assistant',sub:'Typically replies instantly · AI first, live agent on backup',placeholder:'Type your question…',modeAI:'Mode: AI answering',modeHuman:'Mode: Transferring to a live agent',
      greet:"Hi, I'm the Summit assistant 👋\nI can answer questions about racking installation, new & used rack, removal, layout & permits, and service areas.\n\nFor an exact quote I’ll connect you to our team — just ask, or tap a topic below.",
      quick:['💰 Price / Quote','📍 Service area','📦 Used rack','📐 Permits','👤 Talk to a live agent'],
      fallback:"I don’t want to guess on that one — that’s a question for our live agent.\nI’ll pass it to them. Can I get your name first? (Just your name is fine.)",
      askPhone:function(n){return 'Thanks, '+n+'. What’s the best phone number for our team to reach you?';},
      askNeed:'Got it. In one sentence, what do you need help with? (e.g. warehouse size, city, install / removal / rack purchase)',
      gotNeed:'Got it — noted. What’s the best phone number for our team to reach you?',
      done:'Your details have not been sent. Choose live chat, send the email draft, or call our team directly.'},
    zh:{title:'Summit 助手',sub:'通常秒回 · AI 先答，答不上来转真人客服',placeholder:'输入你的问题…',modeAI:'状态：AI 回答中',modeHuman:'状态：正在转真人客服',
      greet:"你好，我是 Summit 助手 👋\n货架安装、新/二手货架、拆除回收、布局与许可证、服务区域这些我都能答。\n\n需要准确报价的话我会转给真人客服 — 直接问我，或点下面的话题。",
      quick:['💰 价格 / 报价','📍 服务区域','📦 二手货架','📐 许可证','👤 找真人客服'],
      fallback:"这个问题我不想乱猜，最好让真人客服来答。\n我帮你转过去 — 先告诉我你的名字可以吗？（只留名字就行）",
      askPhone:function(n){return '谢谢，'+n+'。留一个客服能联系到你的电话？';},
      askNeed:'好的。一句话说一下你的需求就行（比如仓库多大、在哪个城市、要安装 / 拆除 / 买货架）',
      gotNeed:'好的，我记下了。留一个客服能联系到你的电话？',
      done:'资料还没有发送。请选择联系真人客服、发送邮件草稿，或直接给我们打电话。'}
  };
  function $(id){return document.getElementById(id);}
  function openChat(){$('sc-chat').classList.add('sc-open');$('sc-launcher').style.display='none';if(!$('sc-messages').children.length) startChat();}
  function closeChat(){$('sc-chat').classList.remove('sc-open');$('sc-launcher').style.display='flex';}
  function setLang(l){LANG=l;$('sc-langEn').classList.toggle('sc-active',l==='en');$('sc-langZh').classList.toggle('sc-active',l==='zh');$('sc-chatTitle').textContent=T[l].title;$('sc-chatSub').textContent=T[l].sub;$('sc-input').placeholder=T[l].placeholder;$('sc-modeLabel').textContent=handoffStep?T[l].modeHuman:T[l].modeAI;renderQuick();if(!$('sc-messages').children.length) startChat(true);}
  function renderQuick(){var q=T[LANG].quick;$('sc-quick').innerHTML=q.map(function(x){return '<button type="button">'+x+'</button>';}).join('');Array.prototype.forEach.call($('sc-quick').querySelectorAll('button'),function(b){b.addEventListener('click',function(){quickAsk(b);});});}
  function quickAsk(btn){var t=btn.textContent;if(t.indexOf('真人')>-1||t.indexOf('live agent')>-1||t.indexOf('Live Agent')>-1){handleUser(LANG==='zh'?'我要找真人':'I want to talk to a person');}else if(t.indexOf('Price')>-1||t.indexOf('价格')>-1){handleUser(LANG==='zh'?'报价多少钱？':'How much does it cost?');}else if(t.indexOf('area')>-1||t.indexOf('区域')>-1){handleUser(LANG==='zh'?'你们服务哪些区域？':'What areas do you serve?');}else if(t.indexOf('Used')>-1||t.indexOf('二手')>-1){handleUser('Do you sell used rack?');}else{handleUser(LANG==='zh'?'许可证能帮忙吗？':'Can you help with permits?');}}
  function addMsg(text,who){var d=document.createElement('div');d.className='sc-msg sc-'+who;d.textContent=text;$('sc-messages').appendChild(d);$('sc-messages').scrollTop=$('sc-messages').scrollHeight;return d;}
  function addHTML(html){var d=document.createElement('div');d.className='sc-msg sc-ai';d.innerHTML=html;$('sc-messages').appendChild(d);$('sc-messages').scrollTop=$('sc-messages').scrollHeight;return d;}
  function typing(cb,delay){var t=document.createElement('div');t.className='sc-typing';t.textContent=LANG==='zh'?'正在输入…':'Typing…';$('sc-messages').appendChild(t);$('sc-messages').scrollTop=$('sc-messages').scrollHeight;setTimeout(function(){t.remove();cb();},delay||650);}
  function startChat(force){if(force) $('sc-messages').innerHTML='';renderQuick();typing(function(){addMsg(T[LANG].greet,'ai');},400);}
  // Bilingual, project-scoped customer FAQs. Order specific intents before broad pricing.
  function businessFAQ(q, useZh){
    var faqs=[
      [/white[- ]?label|dealer|reseller|integrator|经销商|同行合作|贴牌|白标|合作供货|安装分包/i,"我们按项目为经销商、集成商和总包提供供货、安装或拆除支持。若需要白标配合，先书面确认对接客户的分工。请发公司名、材料清单、交货城市或 ZIP、希望到货时间，以及是否需要施工。库存、运费和排期按单确认。","We support dealers, integrators and general contractors with per-project supply, installation or teardown. For white-label work, we agree in writing who communicates with the end customer. Send your company name, parts list, destination ZIP and target date, plus any labor scope. Availability, freight and dates are confirmed by quote.","partners.html","zh/partners.html","经销商合作","Dealer partnerships"],
      [/cold[- ]?storage|freezer|refrigerated warehouse|cooler rack|冷库|冻库|冷藏仓/i,"可以评估冷库货架供货、安装或更换。请发项目城市、库温、平面图或尺寸、托盘满载重量、预计库位数，以及可施工时间。能否不停库施工、工期和配件选型要按现场条件确认。","We can evaluate rack supply, installation or replacement for cold storage. Share the city, room temperature, plan or dimensions, loaded pallet weight, approximate pallet positions and work window. Operating restrictions, timing and component selection depend on the site.","service-cold-storage.html","zh/service-cold-storage.html","冷库货架服务","Cold-storage racking"],
      [/buy[- ]?back|sell (?:it|them) to you|closing warehouse|vacating|搬仓|仓库搬家|buy used (?:racks?|racking) from (?:me|us)|\bdo you buy used|sell (?:my|our|you|used) (?:pallet )?(?:racks?|racking)|sell (?:them|it) to you|warehouse (?:closure|liquidation)|liquidation|closing (?:our|my) warehouse|shutting down|lease is up|回收|收购|收不收|卖旧|旧货架卖|卖掉|卖给你们|清算|清仓|撤仓|关仓|想卖|租约到期/i,"我们评估可再利用的二手货架，仍在使用或尚未拆除的也可以先看。请发城市、清场截止日期、整排照片、立柱高度和深度、横梁长度、网片尺寸和大概数量，并说明是否需要拆除、装车和运输。回收价和拆运范围按项目书面确认；免费上门仅限南加州，逐案确认。","We evaluate reusable used pallet racking, including systems still standing. Share the city, clear-out date, row photos, frame height and depth, beam lengths, deck size and approximate counts. Tell us if teardown, loading or hauling is needed. Buyback and removal scope are confirmed in writing per job; free site visits are Southern California only, case by case.","sell.html","zh/sell.html","提交回收资料","Sell your racks"],
      [/capacity|承重|承载|能放多重|放多重|how much weight|weight can|weight limit|load rating/i,"不能只按横梁尺寸、钢材厚度或网片额定值确认货架承重。请准备承重牌、厂家与型号、横梁和立柱配置、满载托盘总重（含托盘）。资料缺失、改过布局或混用部件时，由货架设计专业人员核实，客服不估算承重。","Beam size, steel gauge or a wire deck rating alone does not establish rack capacity. Gather the load plaque, manufacturer/model, beam and frame configuration, and gross loaded pallet weight including the pallet. For missing documentation, modified layouts or mixed parts, consult a qualified rack design professional. Chat does not estimate a rating.",null,null,null,null],
      [/\bcompatib\w*|\bmix(?:ing)?\s+(?:different|brands)|fit my|does this fit|teardrop|水滴孔|兼容|能混用|混装|配得上|适配/i,"配件是否匹配不能只看尺寸或孔型。请发品牌型号、立柱孔型、横梁接头和网片支撑槽的清晰照片及实际尺寸。不同品牌或型号不要自行混装，需按厂家资料或由货架设计专业人员确认。","Dimensions and hole shape alone do not prove compatibility. Share maker/model, clear photos of upright slots, beam connectors and deck channels, plus measured dimensions. Do not mix brands or models without manufacturer documentation or qualified rack design review.",null,null,null,null],
      [/\bpermits?\b|high[- ]pile|city approval|办证|许可证|许可|消防|高堆|盖章|seismic calculation/i,"我们可以协助货架布局和 permit 所需资料，并按项目协调持证工程师。是否需要建筑许可、消防高堆存储审批或盖章计算，取决于项目地址、货架和货物高度、货物类型及当地主管部门要求。请发城市／地址和布局图（如有）；客服不保证审批结果、费用或时间。","We can help prepare layout and permit documents and coordinate with a licensed engineer where needed. Building permits, high-piled storage review and stamped calculations depend on the address, rack and storage heights, commodities and local authority. Share the city/address and plan if available. We do not promise approvals, fees or timing in chat.","service-design.html","zh/service-design.html","布局与许可支持","Layout and permit support"],
      [/free (?:inspection|assessment|site visit|site inspection)|site (?:assessment|visit|inspection)|come (?:measure|out and look)|勘测|上门|免费评估|安全巡检|安全检查/i,"南加州可按项目确认免费上门初看。请发城市、预计施工时间和想解决的问题；有图纸或可安全拍摄的照片也可一并提供。现场初看不是工程承重鉴定，休斯顿项目按实际范围另行确认。","Free initial site visits are available in Southern California only, case by case. Share the city, target timing and scope, with plans or safely taken photos if available. An initial visit is not an engineering capacity assessment. Houston project arrangements are confirmed separately.","quote.html","quote.html","询价或预约","Request a quote or visit"],
      [/(?:houston|休斯[敦顿]|休士顿).*(?:pick.?up|pickup|提货|自提|仓|warehouse)|(?:pick.?up|pickup|提货|自提|仓|warehouse).*(?:houston|休斯[敦顿]|休士顿)/i,"休斯敦没有 Summit 仓库，不能当地自提。休斯敦承接项目，货从加州发；如需施工，团队按项目安排。加州自提在 City of Industry，需提前确认库存并预约。","There is no Summit warehouse or local pickup in Houston. Houston projects ship from California, with crew travel arranged by project. California pickup is by appointment in City of Industry, after stock is confirmed.","quote.html","quote.html","询问运费或库存","Ask about freight or stock"],
      [/install(?:ation)? (?:cost|quote|price|plan)|(?:price|cost|quote).*\binstall|install\w*.*(?:how much|price|cost|quote)|relocat|teardown|dismantl|rack removal|remove.*rack|拆除|拆装|搬迁|装货架|安装费|安装报价|安装.*多少钱|叉车.*提供|提供.*叉车|(?:provide|need|require).*(?:forklift)|forklift.*(?:provide|need|required)/i,"可按项目分列材料、安装或拆除、运输。请发现场城市、货架高度和组数、期望工期，以及进出场、装卸区和可用设备。需要谁提供叉车、哪些区域要腾空，以书面报价为准，不是所有项目都一样。","Materials, installation or teardown, and freight can be itemized by project. Share the city, rack height and bay count, target dates, access, dock and available equipment. Required clearances and who supplies a forklift are confirmed in writing; they vary by site.","quote.html","quote.html","申请施工报价","Request a project quote"],
      [/in stock|have.*stock|do you have|available|inventory|现货|库存|有没有|有货|能买到/i,"客服不能实时查库存。请发品名、规格、数量、新货或二手、自提或送货，以及城市／ZIP。立柱请注明高度×深度，横梁请注明长度和接头，网片请注明深度×宽度。由销售确认库存、成色和到货时间。","Chat does not have live stock counts. Send the part, dimensions, quantity, new or used, and pickup or delivery ZIP. Include height × depth for frames, length and connector for beams, and depth × width for decks. Sales will confirm availability, condition and timing.","quote.html","quote.html","询问库存","Check stock with sales"],
      [/what do you need|need from me|for a quote|get a quote|want a quote|need a quote|price|how much|cost|estimate|报价|多少钱|价格|费用|收费|需要提供什么|需要什么信息|估价|批量|批发|折扣/i,"正式报价请提供公司名、项目城市或 ZIP、需要的服务、规格与数量、是否安装和自提／送货。尺寸未定可先发平面图或照片。库存、单价、税费、运费和交期以书面报价为准。表单只打开邮件草稿，点发送后我们才能收到。","For a formal quote, send your company, city or ZIP, scope, sizes and quantities, and whether you need installation, pickup or delivery. If dimensions are unknown, start with a plan or photos. Availability, pricing, tax, freight and timing are confirmed in writing. The form opens an email draft; please send the email to submit your inquiry.","quote.html","quote.html","打开询价表","Open quote form"]
    ];
    for(var i=0;i<faqs.length;i++){
      var f=faqs[i]; if(f[0].test(q))return {type:'text',text:useZh?f[1]:f[2],url:(useZh?f[4]:f[3])?('/'+(useZh?f[4]:f[3])):null,label:useZh?f[5]:f[6]};
    }
    return null;
  }
  function safetyQuestion(raw){
    var q=raw.toLowerCase();
    var has=function(){for(var i=0;i<arguments.length;i++){if(q.indexOf(arguments[i])>-1) return true;}return false;};
    return has('forklift hit','hit by a forklift','struck by a forklift','forklift struck','货架被撞','撞了货架','叉车撞','货架倾斜','rack is leaning','racking is leaning','leaning rack') || (has('rack','upright','beam','货架','立柱','横梁') && has('damag','bent','leaning','buckled','撞弯','撞坏','变形','损坏','倾斜'));
  }
  function answerFor(qRaw){
    var q=qRaw.toLowerCase();
    var has=function(){for(var i=0;i<arguments.length;i++){if(q.indexOf(arguments[i])>-1) return true;}return false;};
    var zh=/[\u4e00-\u9fff]/.test(qRaw);
    if(safetyQuestion(qRaw)) return {type:'text',text: zh||LANG==='zh' ?
      "立即停用并隔离受影响区域，让人员和叉车远离。请具备资质的货架设计专业人员评估，并按其指导安排卸货、维修或更换。受影响货架须经注册设计专业人员确认已恢复至至少原设计承载能力后，方可重新投入使用。\n请通知现场主管。如能在隔离区域外安全拍照，再联系我们安排后续。" :
      "Immediately stop using and isolate the affected area. Keep people and forklifts clear. Have a qualified rack design professional assess the damage and direct any unloading, repair or replacement. Do not return affected racks to service until a registered design professional certifies that at least the original design capacity has been restored.\nNotify the site supervisor. If you can take photos safely from outside the isolated area, contact us about next steps."};
    if(has('你是真人','你是机器人','你是ai','are you a robot','are you human','are you ai','are you real','你是人吗','真人还是机器人')) return {type:'text',text: zh||LANG==='zh' ?
      "我是 Summit 的 AI 助手，先帮你答常见问题；答不上来的就转给真人客服。\n想直接找真人客服的话，点下面「找真人客服」就行。" :
      "I’m Summit’s AI assistant — I answer common questions first, and anything I can’t answer goes to a live agent, a real person.\nWant a live agent directly? Tap “Talk to a live agent” below."};
    if(has('谢谢','thank','thanks','thx','多谢')) return {type:'text',text: zh||LANG==='zh' ? "不客气！还有别的想问的随时说，或者点「找真人客服」让客服跟进。" : "You’re welcome! Ask me anything else, or tap “Talk to a live agent” and our team will follow up."};
    if(has('在吗','有人吗','在么','anyone there','are you there','在不在线')) return {type:'text',text: zh||LANG==='zh' ? "在，我在。AI 先回答，答不上来的转给真人客服。\n你想问什么？报价、买货架、安装、拆除都可以。" : "Here — I’m online. I answer first, and a live agent takes over anything I can’t handle.\nWhat do you need — a quote, racking, installation, or removal?"};
    if(has('talk to a person','real person','human','agent','真人','人工','找joe','找 joe','联系人')) return {type:'handoff'};
    if(has('guarantee','inspector','seismic inspection','next tuesday','contract','legally','保证','承诺','具体日期','检查员')) return {type:'handoff'};
    var faq=businessFAQ(q,zh||LANG==='zh'); if(faq) return faq;
    // --- Permit knowledge (permit-knowledge-base.md, 2026-12-01) ---
    // Building permit line: over 5 ft 9 in. Engineering line: 8 ft and over.
    // High-pile line: top of goods over 12 ft (6 ft high-hazard). CA fire area: 500 sq ft; Houston city: 2,500 sq ft.
    // --- Products, quotes, delivery, buyback, install, repair (ai-chat-knowledge-base-v2-2026-12-03.md, 2026-12-03) ---
    // Price rule: explain the framework, collect the full info set, hand off for a formal quote — never commit to a firm price in chat.
    // Red line: only warehouse is City of Industry, CA. No out-of-state pickup; out-of-state orders ship from CA.
    if(has('español','espanol','habla','hablas','hablo','spanish','西语','西班牙语')) return {type:'text',text:
      "Sí, hablamos español — nuestro equipo trabaja en inglés,中文 y español.\nCuéntenos qué necesita (instalación, compra de racks nuevos o usados, desmontaje y reciclaje) y le atendemos.\n(Yes — our team works in English, Chinese, and Spanish.)"};
    if(has('sell my','sell our','do you buy','buy used','buy back','你们收','收不收','收购','回收','想卖','卖我的','get rid of my rack') && !has('多少钱','how much','cost','price','费用')) return {type:'text',text: zh||LANG==='zh' ?
      "收 — 回收二手货架是我们的主业之一，一般是仓库搬仓、关仓或者改造的时候。我们收立柱、横梁、网片。\n评估需要：仓库在哪个城市、货架高度和深度、大概有多少，有照片更好 — 客服会安排免费上门评估，回收价以评估为准，我不在聊天里报数。" :
      "Yes — buying back used pallet racking is one of our core services, usually when a warehouse is moving, closing, or reconfiguring. We buy uprights, beams, and wire decks.\nTo evaluate yours, tell us the city, the rack heights and depths, roughly how much you have, and send photos if you can — our team will arrange a free on-site evaluation. I can't quote a buyback price in chat; it depends on condition, specs, and quantity."};
    if(has('how does buyback','buyback work','buyback process','回收流程','回收怎么','卖给你们','sell them to you','sell to you','sell it to you')) return {type:'text',text: zh||LANG==='zh' ?
      "回收流程是四步：\n1. 你告诉我们城市、仓库里有什么货架（高度、深度、数量），有照片发照片；\n2. 我们免费上门评估；\n3. 客服把回收报价和拆除方案一起给你，一份报价看全；\n4. 你确认后，我们的施工队进场拆除、清场。\n回收价格要看成色、规格和数量 — 这正是上门评估要确认的。" :
      "Buyback works in four steps:\n1. You tell us the city and what's there (heights, depths, quantity) and send photos if you have them;\n2. We do a free on-site evaluation;\n3. Our team gives you the buyback offer together with the teardown plan, in one quote;\n4. If you go ahead, our crew tears down and clears out.\nThe buyback value depends on condition, specs, and quantity — that's what the evaluation is for."};
    if(has('vacating','moving warehouse','closing our warehouse','closing my warehouse','搬仓','搬仓库','仓库搬家','关仓','shutting down','lease is up','租约到期','清空仓库','empty our warehouse')) return {type:'text',text: zh||LANG==='zh' ?
      "可以 — 这正是我们做的活：拆除、回收、清场一个项目做完，我们自己的施工队把仓库清空。\n告诉我们仓库城市、大概有多少货架、你的时间要求，客服约免费评估，把排期写进报价里。" :
      "Yes — that's exactly the job we do: teardown, buyback, and clear-out as one project, with the space emptied by our own crew.\nTell us the warehouse city, roughly how much racking is there, and your timing, and our team will schedule a free evaluation and put the schedule in the quote."};
    if((has('upright','立柱') && has('depth','deep','深度','42','44','48','30')) || has('how deep','what depth','upright depth','立柱深度','立柱多深','30 inch','30-inch','30"','30英寸')) return {type:'text',text: zh||LANG==='zh' ?
      "我们的立柱只有三种深度：42\"、44\"、48\"。30\" 深的立柱我们没有 — 需要这个深度的话我们供不了，先跟你讲清楚。\n常见高度是 12、16、20 英尺。告诉我你要的高度、深度和数量，客服帮你查现货。" :
      "Our uprights come in three depths: 42\", 44\", and 48\". We don't carry 30\"-deep uprights — if you need that depth, we can't supply it, and we'd rather tell you up front.\nCommon heights are 12 ft, 16 ft, and 20 ft. Tell me the height, depth, and quantity you need and our team will check stock."};
    if(has('beam','横梁') && has('length','long','size','多长','尺寸','lengths','9 ft','9ft','9-foot','9英尺','available','有货','有没有','in stock','8 ft','10 ft','12 ft','8ft','10ft','12ft')) return {type:'text',text: zh||LANG==='zh' ?
      "横梁有 8 英尺（96\"）、9、10、12 英尺，新货二手都有。\n价格看规格、新旧和数量 — 告诉我你要的长度、数量、城市，还有自提还是送货，客服帮你查现货和报价。" :
      "We stock beams in 8 ft (96\"), 9 ft, 10 ft, and 12 ft, new and used.\nPricing depends on size, new vs. used, and quantity — tell me the length and how many you need, plus your city and pickup or delivery, and our team will check stock and quote."};
    if(has('wire deck','wiredeck','网片','层网')) return {type:'text',text: zh||LANG==='zh' ?
      "我们的网片标准尺寸是 42\"×46\"，新的二手都有。\n价格看新旧和数量。告诉我你要多少张、要新的还是二手的、自提还是送货，客服给你报价。" :
      "Our standard wire deck is 42\"×46\", available new and used.\nPricing depends on new vs. used and quantity. Tell me how many you need, new or used, and whether it's pickup or delivery, and our team will quote."};
    if(has('pallet support','column protector','leg protector','row spacer','protector','配件','护角','护腿','托盘支撑','accessories','accessory')) return {type:'text',text: zh||LANG==='zh' ?
      "有 — pallet supports、护角/护腿、row spacers 这类配件，新旧都有。\n告诉我你要哪种、多少个；发张照片更好，客服帮你对上型号。" :
      "Yes — pallet supports, upright/leg protectors, row spacers, and similar accessories, new and used.\nTell me which item and how many; a photo of what you're matching helps our team confirm the right part."};
    if(has('used rack','used racking','二手货架','second hand','second-hand','used vs','new or used','新还是旧','买二手')) return {type:'text',text: zh||LANG==='zh' ?
      "有，新货架和二手货架都卖，立柱、横梁、网片都有。\n二手按成色定价，通常比新货省 30–50%，适合扩仓、临时仓或者预算紧的项目；新货适合规格统一、长期使用的仓。我们卖的货都会把品牌、型号、承重记清楚。\n告诉我们你要的高度、深度和数量，帮你查现货。" :
      "Yes — we sell both new and used rack: uprights, beams, and wire decking.\nUsed rack is priced by condition and typically runs 30–50% less than new — good for expansions, temporary space, or tight budgets. New rack is best for uniform specs and long-term use. Either way, we document the brand, model, and capacity of what we sell.\nTell us the height, depth, and quantity and we'll check stock."};
    if(has('what do you sell','what products','sell racking','卖什么','有什么货','卖哪些','what can i buy')) return {type:'text',text: zh||LANG==='zh' ?
      "我们卖托盘货架 — 立柱、横梁、42\"×46\" 网片，还有 pallet support、护角/护腿等配件，新货二手都有。\n另外也做安装、拆除回收、布局规划、permit 文件支持、货架维修和仓库监控安装。说一下你的需求，我帮你对上。" :
      "We sell pallet racking — uprights, beams, and 42\"×46\" wire decks — plus accessories like pallet supports and upright protectors, in both new and used.\nWe also install, remove and buy back racking, do layout planning and permit documentation, rack repair, and warehouse security camera installation. Tell me what you're working on and I'll point you the right way."};
    if(has('what do you need','need from me','for a quote','报价需要','需要什么信息','需要提供什么','get a quote','want a quote','need a quote','要报价','想报价','怎么报价','如何报价','报价流程','quote process')) return {type:'text',text: zh||LANG==='zh' ?
      "出正式报价需要五样信息：\n1. 公司名\n2. 要什么 — 品名和规格（比如立柱高度、深度，横梁长度）\n3. 数量\n4. 仓库在哪个城市\n5. 自提还是送货\n齐了客服就给你出正式的分项报价。大项目还可以免费上门勘测，量完尺寸再报，不靠猜。" :
      "For a formal quote we need five things:\n1. Your company name\n2. What you need — item and specs (for example upright height and depth, beam length)\n3. Quantity\n4. The warehouse city\n5. Pickup or delivery\nWith that, our team prepares a formal itemized quote. For a big project we also offer a free on-site assessment, so the quote is based on measurements, not guesses."};
    if(has('company name','公司名','公司名称','why do you need my','为什么要公司','要公司名')) return {type:'text',text: zh||LANG==='zh' ?
      "正式报价是出给公司的，所以出报价前需要公司名 — 这是我们的规矩。\n小单（几张网片、几根立柱、几根横梁）留个电话就行，可以直接帮你处理。" :
      "Formal quotes are issued to a company, so we need the company name before our team can prepare one — that's our rule for project quotes.\nFor a small order (a few wire decks, beams, or uprights), a phone number is enough and we can help you right away."};
    if(has('discount','bulk','wholesale','折扣','批发','批量','优惠','volume')) return {type:'text',text: zh||LANG==='zh' ?
      "数量是价格因素之一 — 整单带规格和数量来，单价会比零散买更好。\n折扣比例我不在聊天里承诺；把清单和公司名发来，客服按整单给你报。" :
      "Quantity is one of the pricing factors — a full list with sizes and quantities gets a better unit price than one-off pieces.\nI can't promise a discount percentage in chat; send your list and company name and our team will quote the whole order properly."};
    if(has('site assessment','free assessment','estimate','勘测','上门评估','免费评估','site visit','上门量','come measure','come out and look')) return {type:'text',text: zh||LANG==='zh' ?
      "上门勘测是免费的。客服到现场量尺寸、看布局和施工条件，然后给你材料 + 人工分开列的分项报价。\n告诉我仓库在哪个城市、大概想做什么，我帮你转给客服约时间 — 也可以直接打 951-742-2756。" :
      "Yes — the site assessment is free. Our team comes out, measures the space, checks the layout and what the job needs, and then gives you an itemized material + labor quote.\nTell me your warehouse city and roughly what you're planning, and I'll pass it to the team to schedule — or call 951-742-2756."};
    if(has('capacity','load capacity','承重','承载','how much weight','能放多重','放多重','weight can','weight limit')) return {type:'text',text: zh||LANG==='zh' ?
      "承重看立柱和横梁的具体规格和组合方式 — 没有一个统一数字，我也不会猜，超载正是货架出事的原因。\n排头上的承重牌写了这一排的额定上限，绝不能超过。把品牌型号和你要存的货（托盘重量）发来，客服帮你确认承重。" :
      "Capacity depends on the exact upright and beam specs and how the rack is configured — there is no single number, and I won't guess one, because overloading is how racks fail.\nThe load plaque on the end of the row states the rated limit for that rack; never load above it. If you send us the brand/model and what you're storing (pallet weights), our team will confirm the rating."};
    if((has('install','安装') && has('cost','how much','price','多少钱','费用','收费','quote')) || has('安装费','installation cost','install cost')) return {type:'text',text: zh||LANG==='zh' ?
      "安装费看工程量 — 多少个 bay、货架多高、新料还是二手、在哪个城市、要不要办 permit — 所以我不在聊天里报数。\n我们的做法是免费上门勘测，然后给材料 + 人工分开列的分项报价，安装部分花多少写得清清楚楚。告诉我仓库城市和大概多少货架，我帮你转给客服。" :
      "Installation pricing depends on the size of the job — how many bays, rack height, new or used material, the city, and whether permits are needed — so I won't quote a number in chat.\nWhat we do is a free site assessment, then an itemized material + labor quote, so you see exactly what the installation part costs. Tell me your warehouse city and roughly how much racking, and I'll pass it to the team."};
    if(has('price','cost','how much','quote','报价','价格','多少钱','费用','收费')) return {type:'text',text: zh||LANG==='zh' ?
      "价格是浮动的，我不在聊天里报死价 — 先讲清楚价格是怎么构成的：\n• 新货还是二手 — 二手通常比新货省 30–50%\n• 规格尺寸 — 立柱高度、深度，横梁长度\n• 数量 — 量大单价不一样\n• 是否含安装 — 只买料，还是连装\n• 是否含运费 — 自提，还是送货（看距离和数量）\n把公司名、要什么（规格+数量）、城市、自提还是送货发给我，客服给你出正式的分项报价。上门勘测是免费的。" :
      "Prices move with the market, so I won't lock in a number in chat — here's how pricing works:\n• New vs. used — used racking typically runs 30–50% less than new\n• Size and specs — upright height and depth, beam length\n• Quantity — volume changes the unit price\n• Installation — whether you need us to install, or material only\n• Freight — pickup at our warehouse, or delivery (distance and quantity)\nGive me your company name, what you need (sizes + quantity), your city, and pickup or delivery — our team will work up a formal, itemized quote. Site assessments are free."};
    if(has('pick up','pickup','pick-up','自提','自己来取','来取货','提货','come get')) return {type:'text',text: zh||LANG==='zh' ?
      "可以自提 — 在 City of Industry 仓库（999 South Stimson Ave），需要提前预约，我们好把货备好。\n打 951-742-2756 约时间，周一到周五 8:00–17:00。" :
      "Yes — pickup is at our City of Industry warehouse (999 South Stimson Ave), by appointment so we can have your order ready.\nCall 951-742-2756 to schedule a time, Monday–Friday 8:00–5:00."};
    if(has('out of state','out-of-state','another state','ship to','shipping','do you ship','can you ship','别的州','外州','运到','发货到','寄到','ship it')) return {type:'text',text: zh||LANG==='zh' ?
      "我们只有 City of Industry 一个仓库，加州以外没有堆场，所以外州没法本地自提。\n可以做的是从加州发货：把你的清单和城市/ZIP 发来，客服按数量给你报含运费的到货价。休斯顿的项目也一样 — 货从加州发，施工队出差过去。" :
      "Our only warehouse is in City of Industry, California — we don't have a yard in other states, so local pickup outside California isn't something we can offer.\nWhat we can do is ship your order from California: send us your item list and your city/ZIP, and our team will quote a delivered price based on the quantity. Houston projects work the same way — material ships from California and our crew travels."};
    if(has('deliver','delivery','送货','运费','freight','送到')) return {type:'text',text: zh||LANG==='zh' ?
      "送。我们负责送货的话，运费按数量和距离算，会一起算进正式报价 — 所以送货时才需要你给送货地址。\n告诉我你要什么、多少、送到哪个城市/ZIP，客服连运费一起报。自提也可以，在 City of Industry 仓库。" :
      "Yes, we deliver. Freight depends on quantity and distance, so it's calculated into your formal quote — that's why we ask for the delivery address when we're the ones delivering.\nTell me what you need, how many, and the delivery city/ZIP, and our team will quote it with freight included. Pickup in City of Industry is always an option too."};
    if(has('where are you','located','location','your address','地址','在哪','哪里','在哪里','hours','营业时间','几点开门','几点营业','when are you open','are you open')) return {type:'text',text: zh||LANG==='zh' ?
      "我们的仓库和办公室在 999 South Stimson Ave, City of Industry, CA 91745。营业时间周一到周五 8:00–17:00。电话 951-742-2756，邮箱 sale@summitpalletracking.com。\n本地服务南加州，休斯顿做项目（货从加州发、施工队出差）。自提只能在 City of Industry 仓库。" :
      "Our warehouse and office are at 999 South Stimson Ave, City of Industry, CA 91745. Hours are Monday–Friday, 8:00 am–5:00 pm. Phone 951-742-2756, email sale@summitpalletracking.com.\nWe serve Southern California locally, and Houston for projects (material ships from California and our crew travels). Pickup is at the City of Industry warehouse only."};
    if(has('install process','installation process','安装流程','安装过程','安装步骤','how do you install','installation work')) return {type:'text',text: zh||LANG==='zh' ?
      "安装流程是五步：\n1. 现场勘测（南加州免费勘测按项目确认） — 量尺寸、看布局；\n2. 出正式分项报价；\n3. 需要办 permit 的，我们提供文件支持（准备材料、协调持证工程师出盖章计算）；\n4. 我们的施工队进场安装，按规范和 code 施工、货架打锚固定；\n5. 完工后和你一起验收。\n告诉我们城市和你的计划，从勘测开始。" :
      "Installation runs in five steps:\n1. Site assessment (free in Southern California case by case) — we measure and check the layout;\n2. A formal itemized quote;\n3. Permit documentation support if your job needs it (we prepare the paperwork and coordinate with a licensed engineer for stamped calculations);\n4. Installation by our crew, to spec and to code, with racks anchored;\n5. A final check of the finished rows with you.\nTell us the city and what you're planning and we'll start with the assessment."};
    if((has('prepare','准备') && has('install','安装','施工')) || has('before installation','安装前','install day')) return {type:'text',text: zh||LANG==='zh' ?
      "这些在现场勘测时就定下来：客服确认布局、看地面和施工区域，告诉你哪些地方要清空、施工怎么跟你的日常运营错开。\n如果施工区货架上的货要先卸下来，勘测时就会跟你讲明 — 不会等到开工那天才说。" :
      "Most of that gets settled at the site assessment: our team confirms the layout, checks the floor and the work area, and tells you what needs to be cleared and how the work is scheduled around your operation.\nIf goods have to come off the racks in the work area, the team will flag it then — no surprises on install day."};
    if(has('damag','bent','撞坏','撞了','变形','损坏','repair','维修','修理','forklift hit','hit by a forklift')) return {type:'text',text: zh||LANG==='zh' ?
      "立即停用并隔离受影响区域，让人员和叉车远离。请具备资质的货架设计专业人员评估，并按其指导安排卸货、维修或更换。受影响货架须经注册设计专业人员确认已恢复至至少原设计承载能力后，方可重新投入使用。\n请通知现场主管。如能在隔离区域外安全拍照，再联系我们安排后续。" :
      "Immediately stop using and isolate the affected area. Keep people and forklifts clear. Have a qualified rack design professional assess the damage and direct any unloading, repair or replacement. Do not return affected racks to service until a registered design professional certifies that at least the original design capacity has been restored.\nNotify the site supervisor. If you can take photos safely from outside the isolated area, contact us about next steps."};
    if(has('inspect','安全检查','安全巡检','巡检','检查货架','safety check')) return {type:'text',text: zh||LANG==='zh' ?
      "做 — 货架安全检查是我们维修服务的一部分。检查内容包括立柱、横梁有没有损坏、地脚锚栓、安全销、承重牌。\n给业主的通常做法：叉车撞到任何一下马上上报，主管每月巡一遍通道，全面检查一年一次 — 另外每次撞击、超载、改动布局之后都要再查。告诉我们城市和货架量，客服帮你安排。" :
      "Yes — rack safety checks are part of our repair service. An inspection covers uprights and beams for damage, anchors, safety clips, and load plaques.\nThe usual practice for owners: forklift operators report any hit immediately, a supervisor walks the aisles monthly, and a full inspection happens once a year — plus right after any impact, overload, or reconfiguration. Tell us your city and how much racking you have and the team will set it up."};
    if(has('anchor','锚固','地脚','打锚','bolt down','bolted','bolts')) return {type:'text',text: zh||LANG==='zh' ?
      "要。每根立柱的底板都要按这个工程指定的地脚螺栓固定在混凝土地面上，地面本身也要扛得住载荷。\n不打锚的货架有安全风险 — 地震时货架会移位、倾倒甚至塌。还有一点：打了锚不等于不用办证 — 锚固的货架算固定货架，小型可移动货架的豁免不适用。" :
      "Yes. Every upright base plate should be bolted to the concrete slab with the anchors specified for the job, and the slab has to be able to take the loads.\nUnanchored racks are a safety risk — in an earthquake a rack can walk, tip, or collapse. Anchoring doesn't avoid permits, either: an anchored rack is fixed racking, so the small movable-rack permit exemption doesn't apply to it."};
    // --- end v2 knowledge block ---
    if(has('buyback','回收价','卖旧','旧货架卖','撤仓','卖掉','能卖多少钱')) return {type:'text',text: zh||LANG==='zh' ?
      "收，撤仓回收是我们的主业之一。\n价格一般是市价的 30%–40%，具体看货架的成色、规格和数量；整仓拆除、清场一条龙，拆下来的货架款可以直接抵一部分人工费。\n把仓库地址和大概数量发给客服，客服安排人上门评估，给你个实在价。" :
      "Yes — buyback is one of our core services.\nWe typically pay 30%–40% of market price, depending on condition, size, and quantity. Full teardown and clear-out included, and the buyback value can offset part of the labor cost.\nSend us the warehouse address and rough quantity and we’ll arrange an on-site evaluation with a firm price."};
    if(has('price','cost','how much','quote','报价','价格','多少钱','费用')) return {type:'text',text: zh||LANG==='zh' ?
      "报价要看现场，没法直接报一个死数 — 这点我不乱报。\n\n价格主要看这几样：货架的数量和规格（立柱多高、横梁多长）、用新料还是二手料、仓库层高和所在城市、要不要办许可证。\n\n我们可以免费上门勘测，给你一份材料 + 人工分开列的分项报价，中英文都行。告诉我仓库大概多大、在哪个城市，我先帮你记下来转给客服；或者直接点「找真人客服」留电话。" :
      "I can’t give an exact price without seeing the site — and I won’t guess one.\n\nPricing depends on: rack quantity and size (upright height, beam length), new vs. used material, ceiling height and city, and whether permits are needed.\n\nWe offer a free site assessment and an itemized material + labor quote (EN / 中文). Tell me roughly how big your warehouse is and which city it’s in, and I’ll pass it to our team — or tap “Talk to a live agent” and leave your number."};
    if(has('尺寸','多高','多长','多大','size','dimension','wire deck','层网','规格') || (has('how tall','how long') && has('beam','upright','rack','deck','横梁','立柱','货架'))) return {type:'text',text: zh||LANG==='zh' ?
      "我们的标准尺寸，新货二手都有：\n• 立柱：深 42\" / 44\" / 48\"，常见高度 12 / 16 / 20 英尺（30\" 深的立柱我们没有）\n• 横梁：8 / 9 / 10 / 12 英尺\n• 层网（wire deck）：42\"×46\"\n\n其他尺寸库存会变 — 告诉我你要的高度、深度和数量，留个联系方式，客服帮你查现货确认。" :
      "Our standard range, new and used:\n• Uprights: 42\", 44\", and 48\" deep; common heights 12 ft, 16 ft, and 20 ft (we don't carry 30\"-deep uprights)\n• Beams: 8 / 9 / 10 / 12 ft\n• Wire decks: 42\"×46\"\n\nStock on other sizes changes — tell me the height, depth, and quantity you need and leave your contact info, and our team will check and confirm."};
    if(has('used','second hand','二手','旧货架')) return {type:'text',text: zh||LANG==='zh' ?
      "有，新货架和二手货架都卖，立柱、横梁、层网都有库存。\n二手按成色定价，通常比新料省不少，适合扩仓、临时仓或者预算紧的项目；新料适合要长期用、规格统一的仓。\n告诉客服你要的高度、深度和数量，客服帮你查现货、报个价。" :
      "Yes — we sell both new and used rack: uprights, beams, and wire decking in stock.\nUsed rack is priced by condition and usually saves a lot vs. new — good for expansions, temporary space, or tight budgets. New rack is best for long-term use and uniform specs.\nTell us your height, depth, and quantity and we’ll check stock and pricing."};
    if(has('remov','recycl','teardown','拆除','回收','拆掉','搬走')) return {type:'text',text: zh||LANG==='zh' ?
      "做，拆除回收是我们的主业之一。\n整仓拆除、清场、回收一条龙，都是自己的 crew，拆下来的货架还能抵一部分费用（buyback credit）。\n仓库地址和大概数量发给客服，就能安排评估和排期。" :
      "Yes — removal & recycling is one of our core services.\nFull teardown and clear-out by our own crew, with buyback credit on the racking we remove.\nSend us the address and rough quantity and we’ll arrange an evaluation and schedule."};
    if(has('install','安装','装货架','setup','erect')) return {type:'text',text: zh||LANG==='zh' ?
      "安装我们全包：新装、改造、扩仓都可以，自己的施工团队，按规范和 code 施工，装完会检查。\n工期按每个项目定 — 规模、现场条件和排期都不一样，不在这里报死。免费勘测后，客服会把确认好的工期写进分项报价里。" :
      "We handle full installation: new installs, reconfigures, and expansions, with our own crew — installed to spec and to code, and inspected after.\nTimeline depends on the project — size, site conditions and schedule. We confirm the timeline in your quote after a free site assessment, along with an itemized quote."};

    if(has('delivery','送货','运费','送到','deliver')) return {type:'text',text: zh||LANG==='zh' ?
      "可以安排送货。费用和时间看距离和数量，客服报价的时候会一起算进去。\n告诉我送货地址和要的东西，我帮你记下来转给客服。" :
      "Yes, delivery can be arranged. Cost and timing depend on distance and quantity — we include it in the quote.\nTell me the delivery address and what you need and I’ll pass it to our team."};
    if(has('付款','怎么付','payment','pay','定金','deposit','刷卡','zelle','现金','支票')) return {type:'text',text: zh||LANG==='zh' ?
      "现金、支票、Zelle 都可以。\n付款安排会在正式报价里确认 — 把你的需求发给客服，客服出报价时把付款安排一起写明跟你确认。" :
      "We accept cash, check, and Zelle.\nPayment terms are confirmed in your quote — send us what you need and our team will lay out the payment arrangement together with the formal quote."};
    if(has('timeline','多久','工期','多长时间','when can') || (has('how long') && has('install','take','job','project','done','finish'))) return {type:'text',text: zh||LANG==='zh' ? "工期按每个项目定 — 规模、现场条件和排期都不一样。客服会根据现场条件和排期，在书面报价里确认工期。\n着急的话，直接打 951-742-2756 跟客服沟通。" : "Timeline depends on the project — size, site conditions and schedule. Our team confirms the timeline in writing once site conditions and scheduling are known.\nIn a rush? Call us at 951-742-2756 and talk it through with our team."};
    if(has('houston','chicago','atlanta','new jersey','芝加哥','亚特兰大','新泽西','area','serve','location','where','区域','服务范围','哪里','哪些地方','哪些城市','休斯顿','los angeles','california')) return {type:'text',text: zh||LANG==='zh' ?
      "我们总部在 City of Industry, CA。服务范围：南加州（洛杉矶、橙县、内陆帝国一带）是主场 — 安装、拆除、回收、送货、自提都在这边；休斯顿做项目 — 货从加州发、施工队出差，那边没有仓库、不能自提。\n\n其他州的订单可以从加州发货，按数量报含运费的到货价；外州的安装项目，把城市和需求发给客服确认。" :
      "We're based in City of Industry, CA. Our service area is Southern California (LA, Orange County, Inland Empire) for installation, removal, buyback, delivery and pickup, plus Houston for projects — material ships from California and our crew travels; there's no Houston warehouse and no local pickup there.\n\nFor other states we can ship your order from California and quote a delivered price by quantity. For installation projects elsewhere, send us the city and the job and our team will confirm."};
    if(has('camera','security','监控','摄像头','安防')) return {type:'text',text: zh||LANG==='zh' ?
      "也做，仓库监控安装是我们的服务之一。\n告诉客服仓库大小和要覆盖的区域（出入口、货架区、装卸区），客服会把监控一起做到报价里。" :
      "Yes, we also install warehouse security cameras.\nTell us your warehouse size and which areas need coverage (entrances, rack aisles, dock), and we’ll include it in the quote."};
    if(has('contact','phone','email','电话','邮箱','联系方式','地址','address')) return {type:'text',text:"Summit 客服 · Customer Service\n📞 951-742-2756\n✉️ sale@summitpalletracking.com\n📍 999 South Stimson Ave, City of Industry, CA 91745\n\nYou can also tap “Talk to a live agent” and leave your number — we’ll call you back."};
    if(/^(?:hello|hi|hey|你好|您好)[!！,.。\s]*$/i.test(q.trim())) return {type:'text',text: zh||LANG==='zh' ? "你好！你想了解哪方面？我都能先帮你答：\n• 报价 / 价格\n• 买货架（新货、二手都有）\n• 安装、拆除回收\n• 许可证、服务区域\n直接问我就行，答不上来的我转给真人客服。" : "Hi there! I can help with:\n• Pricing / quotes\n• Buying rack (new or used)\n• Installation, removal & recycling\n• Permits and service areas\nJust ask — and if I can’t answer, I’ll connect you to a live agent."};
    if(has('service','服务','做什么','what do you do','业务')) return {type:'text',text: zh||LANG==='zh' ? "我们 Summit Industrial Group（2020 年成立）主要做：\n• 货架安装 / 改造 / 扩仓\n• 拆除与回收（可抵价）\n• 新 & 二手货架销售\n• 布局规划 + 许可证文档\n• 仓库监控安装\n服务南加州，休斯顿做项目（货从加州发、施工队出差），中英西三语。你现在最需要哪一项？" : "Summit Industrial Group (since 2020) does:\n• Racking installation & reconfiguration\n• Removal & recycling (with buyback credit)\n• New & used rack sales\n• Layout planning + permit documentation\n• Security camera installation\nServing Southern California, plus Houston for projects (material ships from California), in English, Chinese, and Spanish. Which one do you need?"};
    return {type:'handoff'};
  }
  function handleUser(text){
    addMsg(text,'user');
    if(handoffStep && safetyQuestion(text)){var safetyAnswer=answerFor(text);typing(function(){addMsg(safetyAnswer.text,'ai');});return;}
    if(handoffStep===1){ var t=text.replace(/^(我叫|我是)\s*/,'').replace(/^(my name is|i'm|i am)\s*/i,'').trim(); if(t.length>12 || /[?？]/.test(t) || /吗/.test(t) || /需要|need|want/i.test(t)){ lead.need=text; lead.name=''; handoffStep=2; typing(function(){addMsg(T[LANG].gotNeed,'ai');}); return; } lead.name=t; handoffStep=2; typing(function(){addMsg(T[LANG].askPhone(lead.name),'ai');}); return; }
    if(handoffStep===2){ var m=text.match(/[\d][\d\s\-()+]{6,}/); lead.phone=m?m[0].trim():text; if(lead.need){ handoffStep=0; $('sc-modeLabel').textContent=T[LANG].modeAI; typing(function(){addMsg(T[LANG].done,'ai'); showLeadCard();}); return; } handoffStep=3; typing(function(){addMsg(T[LANG].askNeed,'ai');}); return; }
    if(handoffStep===3){ lead.need=text; handoffStep=0; $('sc-modeLabel').textContent=T[LANG].modeAI; typing(function(){addMsg(T[LANG].done,'ai'); showLeadCard();}); return; }
    if(/你(会|说|讲)中文|说中文|中文吗|can you speak chinese|speak chinese/i.test(text)){ if(LANG!=='zh') setLang('zh'); typing(function(){addMsg('会，我会说中文。有什么可以帮你？','ai');}); return; }
    if(/speak english|说英文|英文吗/i.test(text)){ if(LANG!=='en') setLang('en'); typing(function(){addMsg('Yes, I speak English. How can I help?','ai');}); return; }
    var ans=answerFor(text);
    if(ans.type==='handoff'){ startHandoff(); return; }
    typing(function(){var message=addMsg(ans.text,'ai');if(ans.url){var link=document.createElement('a');link.setAttribute('href',ans.url);link.textContent=ans.label;message.appendChild(document.createElement('br'));message.appendChild(link);}});
  }
  function startHandoff(){
    handoffStep=1; $('sc-modeLabel').textContent=T[LANG].modeHuman;
    typing(function(){ addMsg(T[LANG].fallback,'ai'); addMsg(LANG==='zh'?'已切换：接下来由真人客服跟进 👤':'Switched: our team will follow up from here 👤','system'); },700);
  }
  function goLiveChat(){
    var w=null;
    try{ w=window.open('https://tawk.to/chat/6b0e67f0120b2f2d81c2052b/1k8o4c15t','_blank'); }catch(e){}
    if(w){ try{w.focus();}catch(e){} addMsg(LANG==='zh'?'已经在新窗口帮你打开了真人客服，直接在里面聊就行。':'I opened the live chat in a new window — you can talk to a real person there.','system'); return; }
    if(openLiveChat()){ return; }
    addMsg(LANG==='zh'?'真人客服暂时打开失败，请打电话 951-742-2756 或发邮件 sale@summitpalletracking.com，我们马上跟进。':'Live chat could not open — please call 951-742-2756 or email sale@summitpalletracking.com and we will follow up right away.','system');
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
    var html='<div class="sc-handoff"><b>📩 '+(LANG==='zh'?'发给客服':'Send to our team')+'</b>'+
    '<label>'+(LANG==='zh'?'姓名':'Name')+'</label><input value="'+escapeHtml(dispName)+'" readonly>'+
    '<label>'+(LANG==='zh'?'电话':'Phone')+'</label><input value="'+escapeHtml(lead.phone)+'" readonly>'+
    '<label>'+(LANG==='zh'?'需求':'Need')+'</label><textarea readonly>'+escapeHtml(lead.need)+'</textarea>'+
    '<div class="sc-actions"><button type="button" id="sc-liveChat" class="sc-primary">💬 '+(LANG==='zh'?'跟真人客服实时聊':'Chat live with an agent')+'</button><a class="sc-orange" href="'+mail+'">✉️ '+(LANG==='zh'?'邮件发给客服':'Email us')+'</a><a href="tel:+19517422756">📞 Call 951-742-2756</a><button type="button" id="sc-copyLead">📋 '+(LANG==='zh'?'复制信息':'Copy info')+'</button></div></div>';
    addHTML(html);
    var live=$('sc-liveChat');
    if(live) live.addEventListener('click',function(){ goLiveChat(); });
    var b=$('sc-copyLead');
    if(b) b.addEventListener('click',function(){var txt='Name: '+dispName+'\nPhone: '+lead.phone+'\nNeed: '+lead.need+'\n— via Summit website chat';if(navigator.clipboard) navigator.clipboard.writeText(txt);b.textContent=LANG==='zh'?'已复制 ✓':'Copied ✓';});
  }
  function escapeHtml(s){return s.replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  $('sc-launcher').addEventListener('click',openChat);
  $('sc-close').addEventListener('click',closeChat);
  $('sc-liveAlways').addEventListener('click',goLiveChat);
  $('sc-langEn').addEventListener('click',function(){setLang('en');});
  $('sc-langZh').addEventListener('click',function(){setLang('zh');});
  $('sc-composer').addEventListener('submit',function(e){e.preventDefault();var v=$('sc-input').value.trim();if(!v) return;$('sc-input').value='';handleUser(v);});
  setLang(LANG);
})();







