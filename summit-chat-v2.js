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
      done:'Perfect — I’ve got everything. Tap below to chat live with our team now, or email or call us directly.'},
    zh:{title:'Summit 助手',sub:'通常秒回 · AI 先答，答不上来转真人客服',placeholder:'输入你的问题…',modeAI:'状态：AI 回答中',modeHuman:'状态：正在转真人客服',
      greet:"你好，我是 Summit 助手 👋\n货架安装、新/二手货架、拆除回收、布局与许可证、服务区域这些我都能答。\n\n需要准确报价的话我会转给真人客服 — 直接问我，或点下面的话题。",
      quick:['💰 价格 / 报价','📍 服务区域','📦 二手货架','📐 许可证','👤 找真人客服'],
      fallback:"这个问题我不想乱猜，最好让真人客服来答。\n我帮你转过去 — 先告诉我你的名字可以吗？（只留名字就行）",
      askPhone:function(n){return '谢谢，'+n+'。留一个客服能联系到你的电话？';},
      askNeed:'好的。一句话说一下你的需求就行（比如仓库多大、在哪个城市、要安装 / 拆除 / 买货架）',
      gotNeed:'好的，我记下了。留一个客服能联系到你的电话？',
      done:'信息齐了。点下面就能跟真人客服实时聊，也可以发邮件或直接打电话。'}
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
  function answerFor(qRaw){
    var q=qRaw.toLowerCase();
    var has=function(){for(var i=0;i<arguments.length;i++){if(q.indexOf(arguments[i])>-1) return true;}return false;};
    var zh=/[\u4e00-\u9fff]/.test(qRaw);
    if(has('forklift hit','hit by a forklift','struck by a forklift','forklift struck','货架被撞','撞了货架','叉车撞','货架倾斜','rack is leaning','racking is leaning','leaning rack') || (has('rack','upright','beam','货架','立柱','横梁') && has('damag','bent','leaning','buckled','撞弯','撞坏','变形','损坏','倾斜'))) return {type:'text',text: zh||LANG==='zh' ?
      "立即停用并隔离受影响区域，让人员和叉车远离。请具备资质的货架设计专业人员评估，并按其指导安排卸货、维修或更换。受影响货架须经注册设计专业人员确认已恢复至至少原设计承载能力后，方可重新投入使用。\n请通知现场主管。如能在隔离区域外安全拍照，再联系我们安排后续。" :
      "Immediately stop using and isolate the affected area. Keep people and forklifts clear. Have a qualified rack design professional assess the damage and direct any unloading, repair or replacement. Do not return affected racks to service until a registered design professional certifies that at least the original design capacity has been restored.\nNotify the site supervisor. If you can take photos safely from outside the isolated area, contact us about next steps."};
    if(has('你是真人','你是机器人','你是ai','are you a robot','are you human','are you ai','are you real','你是人吗','真人还是机器人')) return {type:'text',text: zh||LANG==='zh' ?
      "我是 Summit 的 AI 助手，先帮你答常见问题；答不上来的就转给真人客服。\n想直接找真人客服的话，点下面「找真人客服」就行。" :
      "I’m Summit’s AI assistant — I answer common questions first, and anything I can’t answer goes to a live agent, a real person.\nWant a live agent directly? Tap “Talk to a live agent” below."};
    if(has('谢谢','thank','thanks','thx','多谢')) return {type:'text',text: zh||LANG==='zh' ? "不客气！还有别的想问的随时说，或者点「找真人客服」让客服跟进。" : "You’re welcome! Ask me anything else, or tap “Talk to a live agent” and our team will follow up."};
    if(has('在吗','有人吗','在么','anyone there','are you there','在不在线')) return {type:'text',text: zh||LANG==='zh' ? "在，我在。AI 先回答，答不上来的转给真人客服。\n你想问什么？报价、买货架、安装、拆除都可以。" : "Here — I’m online. I answer first, and a live agent takes over anything I can’t handle.\nWhat do you need — a quote, racking, installation, or removal?"};
    if(has('talk to a person','real person','human','agent','真人','人工','找joe','找 joe','联系人')) return {type:'handoff'};
    if(has('guarantee','inspector','seismic inspection','next tuesday','contract','legally','保证','承诺','具体日期','检查员')) return {type:'handoff'};
    // --- Permit knowledge (permit-knowledge-base.md, 2026-12-01) ---
    // Building permit line: over 5 ft 9 in. Engineering line: 8 ft and over.
    // High-pile line: top of goods over 12 ft (6 ft high-hazard). CA fire area: 500 sq ft; Houston city: 2,500 sq ft.
    if(has('houston','休斯顿','休士顿') && has('permit','许可','办证','high-pile','high pile','高堆','fire','消防','rack','货架')) return {type:'text',text: zh||LANG==='zh' ?
      "休斯顿和加州有点不一样。\n\n• 建筑许可：货架超过 5 英尺 9 英寸就要办，和加州一样。\n• 工程计算：8 英尺及以上要德州注册工程师（PE）盖章的结构计算。\n• 消防许可：货物顶部超过 12 英尺（轮胎、A 类塑料等高危物品超过 6 英尺）要消防局审核存放方案。休斯顿市内高堆面积超过 2,500 平方英尺才要消防运营许可；但出了市界、在 Harris County 未建制地区是 500 平方英尺 — 所以一定要告诉我们仓库的确切地址。\n\n我们帮你准备全套申请材料、协调两边的审核 — 把仓库地址、货架高度和存什么货发给客服就行。" :
      "Houston works a bit differently from California.\n\n• Building permit: racks over 5 ft 9 in need one — same line as California.\n• Engineering: at 8 ft and above, expect structural calculations stamped by a Texas-licensed PE.\n• Fire permit: if the top of your goods is over 12 ft (6 ft for high-hazard goods like tires or Group A plastics), the Fire Department reviews the storage plan. Inside Houston city limits the fire operational permit kicks in at 2,500 sq ft of high-piled area — but just outside the city in unincorporated Harris County it's 500 sq ft, so tell us your exact address.\n\nWe prepare the permit package and coordinate both reviews for you — send us the warehouse address, rack heights, and what you store."};
    if(has('high-pile','high pile','高堆')) return {type:'text',text: zh||LANG==='zh' ?
      "高堆（high-pile）看的是货，不是货架。\n\n货物顶部超过 12 英尺就算高堆；轮胎、A 类塑料、易燃液体、空托盘等高危物品超过 6 英尺就算。到了这个高度，消防局要审核存放方案（存什么、多高、通道多宽、烟道间隙、喷淋），通过了才能装。\n高堆面积超过 500 平方英尺（含通道）还要另外办消防运营许可 — 休斯顿市内是 2,500 平方英尺。\n\n告诉客服你存什么、多高，客服帮你确认是不是高堆。" :
      "High-pile storage is about the goods, not the rack.\n\nIt starts when the top of the stored goods is over 12 ft high — or over 6 ft for high-hazard goods like tires, Group A plastics, flammable liquids, or idle pallets. At that point the fire department reviews your storage plan (what's stored, how high, aisle widths, flue spaces, sprinklers) and must approve it. If the high-piled area is over 500 sq ft including aisles, you also need an operational fire permit — except inside Houston city limits, where the line is 2,500 sq ft.\n\nTell us what you store and how high, and we'll check whether your job is high-pile."};
    if(has('12 ft','12 feet','12英尺','12 英尺','12尺','12-foot','12foot') && has('permit','许可','办证','fire','消防')) return {type:'text',text: zh||LANG==='zh' ?
      "要，12 英尺要办两个证。\n\n• 建筑许可（超过 5 英尺 9 英寸的货架都要），附持证工程师的结构图纸和计算。\n• 消防局的高堆审批 — 货物顶部超过 12 英尺了，高堆面积超过 500 平方英尺还要消防运营许可。\n\n具体去哪个部门看城市 — 洛杉矶是 LADBS + LAFD，City of Industry 是 LA County Building & Safety + LA County Fire。告诉客服仓库在哪个城市，客服帮你确认流程、准备材料。" :
      "Yes — at 12 ft you need two permits.\n\n• A building permit (any rack over 5'9\" needs one), with structural plans and calculations from a licensed engineer.\n• A fire-department high-piled storage approval, because the top of your goods is over 12 ft — plus an operational fire permit if the high-piled area is over 500 sq ft.\n\nWhich offices depends on your city — in Los Angeles it's LADBS + LAFD, in the City of Industry it's LA County Building & Safety + LA County Fire. Tell us the warehouse city and we'll confirm the exact route and prepare the paperwork."};
    if(has('vernon') && has('permit','许可','办证','rack','货架','top shelf')) return {type:'text',text: zh||LANG==='zh' ?
      "Vernon 是个例外。\n\nVernon 自己的规定是：顶层超过 8 英尺的货架要图纸、工程计算和许可证，而且消防检查员的批准必须先拿到，之后才能发建筑许可。5 英尺 9 英寸到 8 英尺之间是灰色地带 — 州法规的豁免只到 5'9\"，但 Vernon 的文件只写了 8 英尺以上，所以这个区间的货架我们会先打电话给 Building Division（(323) 583-8811 转 236 或 284）确认再报价。\n\n另外注意：搬进 Vernon 的仓库之前要先拿到 Certificate of Occupancy 和营业执照。告诉客服你的货架多高，客服帮你跟市里确认。" :
      "Vernon is the one exception to the usual rule.\n\nVernon's own guide requires plans, engineered calculations, and a permit for storage racks with the top shelf above 8 ft — and fire inspector approval must come first, before the permit is issued. The 5'9\"–8' band is a gray zone: the state code exemption ends at 5'9\", but Vernon's guide only calls out above 8 ft, so for a rack in that range we call the Building Division at (323) 583-8811 ext. 236 or 284 to verify before you install.\n\nAlso note: new tenants in Vernon need a Certificate of Occupancy and a business license before moving anything in. Tell us your rack height and we'll check with the city."};
    if(has('los angeles','洛杉矶','l.a.') && has('permit','许可','办证')) return {type:'text',text: zh||LANG==='zh' ?
      "要，洛杉矶要办两个证。\n\n• LADBS 建筑许可：超过 5 英尺 9 英寸的货架都要，附加州持证工程师的结构图纸和计算。\n• LAFD 高堆审核：货物到 12 英尺要消防审核，高堆面积超过 500 平方英尺还要消防运营许可。\n\n在线申请走 ePlanLA（eplanla.lacity.org）。注意：申请递交后 18 个月过期，别拖着。布局、图纸和工程师协调我们都包了 — 把地址和货架高度发给客服就能开始准备。" :
      "Yes — two permits in Los Angeles.\n\n• LADBS building permit: any rack over 5'9\" needs one, with structural plans and calculations from a California-licensed engineer.\n• LAFD high-piled review: at 12 ft of stored goods, plus an operational fire permit if the high-piled area is over 500 sq ft.\n\nYou apply online through ePlanLA (eplanla.lacity.org). One thing to watch: the application expires 18 months after the plan-check submittal, so don't let it sit. We prepare the layout, drawings, and engineer coordination — tell us the address and rack height and we'll start the package."};
    if(has('industry') && has('permit','许可','办证')) return {type:'text',text: zh||LANG==='zh' ?
      "要，City of Industry 要过三个部门，按顺序来。\n\n1. 先是 City of Industry 的 Planning Department 批项目。\n2. 然后 LA County Building & Safety 做建筑图纸审核并发证（在线走 County 的 BSOP 系统）。\n3. 再由 LA County Fire（East Region，Irwindale）审核高堆。\n\n这个市没有自己的建筑部门，建筑和消防都包给了 County。许可证必须由有执照的承包商去领。我们帮你准备全套材料、协调这三步 — 把地址和货架高度发给客服就行。" :
      "Yes — and in the City of Industry it goes through three agencies, in order.\n\n1. City of Industry Planning Department approves the project first.\n2. LA County Building & Safety does the building plan check and issues the permit (online, through the County's BSOP portal).\n3. LA County Fire (East Region, Irwindale) reviews the high-piled storage.\n\nThe city doesn't run its own building department — it contracts building and fire to the County. A licensed contractor must pull the permit. We prepare the package and coordinate all three steps — tell us the address and rack height."};
    if(has('permit','许可','办证','threshold','门槛') && has("5'9","5 ft 9","5 feet 9","5英尺9","5 英尺 9","5尺9","7 ft","7 feet","7英尺","7 英尺","7尺","7-foot","7foot","seven foot","8 ft","8 feet","8英尺","8 英尺","8尺","8-foot","8foot")) return {type:'text',text: zh||LANG==='zh' ?
      "要 — 办证的线是 5 英尺 9 英寸，不是 8 英尺。\n\n只有可移动的、5'9\" 及以下的货架不用办建筑许可。7 英尺的货架要办建筑许可（附布局图和锚固细节），只是一般不需要全套盖章工程计算 — 那个从 8 英尺开始。大家常说的 8 英尺是工程计算的线，不是办证的线。\n\n一个灰色地带：Vernon。那个市自己的文件只写了顶层超过 8 英尺的货架，7 英尺的我们会先打电话跟市里确认。" :
      "Yes — the permit line is 5 feet 9 inches, not 8 feet.\n\nOnly movable racks 5'9\" or shorter are exempt from a building permit. A 7 ft rack needs a building permit (plus a layout plan and anchoring details) — it just usually doesn't need full stamped engineering, which starts at 8 ft. The 8-foot number people quote is the engineering line, not the permit line.\n\nOne gray zone: Vernon. The city's own guide only calls out racks with a top shelf above 8 ft, so for a 7 ft rack in Vernon we call the city to verify first."};
    if(has('8 ft','8 feet','8英尺','8 英尺','8尺','8-foot','8foot') && has('engineer','工程师','calculation','计算','seismic','抗震')) return {type:'text',text: zh||LANG==='zh' ?
      "8 英尺及以上，市里要看到货架抗震的证明。\n\n需要持证工程师盖章的结构图纸和计算（加州要加州执照，休斯顿要德州 PE）— 包括抗震设计、地脚锚固、地面承重验算。南加州大部分地区属于抗震 D/E/F 区，完工后还要一份合规证书，安装地脚时还要有第三方检查员在场看。\n\n8 英尺以下也要办建筑许可（超过 5'9\" 就要），但一般不需要全套盖章计算 — 除非审查员要求。盖章计算我们找持证工程师做，章是他们的，我们负责协调。" :
      "At 8 feet and above, the city wants proof the rack will stand up in an earthquake.\n\nThat means structural plans, details, and calculations stamped by a licensed engineer (California-licensed in CA, Texas-licensed PE in Houston) — seismic design, anchorage, and a check that the floor slab can take the loads. In most of Southern California (seismic zones D/E/F) the job also needs a certificate of compliance when it's finished, and a special inspector observes the anchor installation.\n\nBelow 8 ft you still need the building permit (anything over 5'9\" does), but full stamped engineering usually isn't required — unless the building official asks for it. We work with licensed engineers for the stamped calculations; the stamp is theirs, we coordinate."};
    if(has('permit','许可','办证') && has('who','谁','owner','业主','房东','me or you','pull')) return {type:'text',text: zh||LANG==='zh' ?
      "法律上许可证是业主的名义。\n\n布局、货架规格、锚固细节和全套材料我们准备，需要盖章计算时我们找持证工程师；有你签的授权书，我们可以作为你的代理去领证。City of Industry 要求有执照的承包商领证，LADBS 则要求 CSLB 执照、工伤保险证明和市营业执照。\n\n不管谁去领，市里认的责任人还是业主 — 跑腿的活我们来做。" :
      "Legally, the property owner holds the permit.\n\nWe prepare the layout, rack specs, anchorage details, and all the paperwork, work with a licensed engineer for stamped calculations when needed, and can pull the permit for you as your authorized agent with a signed authorization letter. A licensed contractor must pull the permit in the City of Industry, and LADBS requires a CSLB license, workers' comp certificate, and a City Business Tax Registration Certificate at issuance.\n\nEither way, the owner is the one the city holds responsible — we just do the legwork."};
    if(has('permit','许可','办证') && has('cost','fee','price','多少钱','费用','charge','how much')) return {type:'text',text: zh||LANG==='zh' ?
      "许可证费用按项目造价算，没有统一价 — 具体金额我们在递交时跟市里确认。\n\n给几个已公布的参考：LA County Fire 的高堆运营许可 $390，图纸审核 $565。Fontana 2026 年 1 月的收费表：货架图纸审核 $390–$781，建筑许可 $368–$525，看高度和面积。休斯顿行政费 $33.56，图纸审核费是许可费的 25%。\n\n把仓库地址、货架高度和面积发给客服，报价前我们先帮你问到准确费用。" :
      "Permit fees are based on project value, so there's no flat number — and we confirm the exact total at submittal.\n\nAs a published example: LA County Fire charges $390 for a high-pile operational permit and $565 for plan check. Fontana's January 2026 schedule prices rack plan check at $390–$781 and the building permit at $368–$525, depending on height and floor area. In Houston the admin fee is $33.56 and plan review is 25% of the permit fee.\n\nSend us the warehouse address, rack heights, and floor area and we'll get the exact fees for your city before we quote."};
    if(has('permit','许可','办证') && has('how long','多久','多长时间','工期','timeline','take','long does')) return {type:'text',text: zh||LANG==='zh' ?
      "看城市和审查排队情况 — 材料不全是最常见的拖延原因。\n\n已公布的时间：Chino，交图纸审核费后 3–5 周出第一次审核；Gardena，第一次图纸审核约 10 个工作日；休斯顿，新建商业项目 15 个工作日（一般 2–6 周）。洛杉矶、City of Industry 和其他大部分城市没有公布货架许可的官方审核时间 — 我们开工时会先问当时的排队情况，不乱承诺日期。\n\n最省时间的办法是第一次递交就材料齐全 — 我们的许可证资料包就是干这个的。" :
      "It varies by city and by how busy the plan-check queue is — and an incomplete submittal is the most common cause of delay.\n\nPublished figures: Chino, 3–5 weeks for the first review after the plan-check fee is paid; Gardena, about 10 business days for the first plan check; Houston, 15 business days for new commercial construction (typically 2–6 weeks). For Los Angeles, City of Industry, and most other cities we cover, no official rack-permit turnaround is published — we check the current queue when we start your job rather than promise a date.\n\nThe fastest way to avoid delays is a complete submittal the first time — that's what our permit package is for."};
    if(has('used','二手') && has('permit','许可','办证')) return {type:'text',text: zh||LANG==='zh' ?
      "要 — 新货架和二手货架的办证规则是一样的。\n\n实际差别在材料上：市里要看到这批货架的厂家规格和承重参数。如果二手货架牌子不明、参数查不到，工程师就得另外评估，会拖慢审批。所以我们卖的每批二手货架都会把品牌、型号、承重记清楚。\n\n告诉客服城市、货架高度和你要买的货，客服帮你确认要交哪些材料。" :
      "Yes — the permit rules are the same for new and used racks.\n\nThe practical difference is paperwork: the city wants the manufacturer's specs and load ratings for the exact racks being installed. If the used racks are an unknown brand or the ratings can't be documented, the engineer has to evaluate them, which can slow the permit down. That's why we document the brand, model, and capacity of every used rack we sell.\n\nTell us the city, rack height, and what you're buying and we'll confirm the exact submittal."};
    if(has('permit','许可','办证','permit-ready','city approval','图纸','high-pile','high pile','高堆')) return {type:'text',text: zh||LANG==='zh' ?
      "可以帮忙。我们做布局规划，也提供 permit-ready 的文档支持（图纸和资料按城市要求准备）。\n\n简单说：超过 5 英尺 9 英寸的货架要办建筑许可；8 英尺及以上要持证工程师的盖章计算；货物顶部超过 12 英尺（轮胎、A 类塑料等高危物品超过 6 英尺），消防局还要审核存放方案。\n\n能不能过、要多久，要看城市和货架高度 — 这些细节客服会在免费勘测时跟你确认，不会先给你打包票。告诉客服仓库在哪个城市、货架多高，我们帮你查。" :
      "Yes, we can help. We do layout planning and permit-ready documentation — drawings and paperwork prepared to city requirements.\n\nThe short version: racks over 5 ft 9 in need a building permit; racks 8 ft and over need stamped engineering from a licensed engineer; and if the top of your goods is over 12 ft (6 ft for high-hazard goods like tires or Group A plastics), the fire department also has to approve the storage plan.\n\nApproval timing depends on the city and rack height, so our team confirms the specifics during the free site assessment — no empty promises up front. Tell us the warehouse city and rack height and we'll check."};
    // --- end permit knowledge ---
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
      "安装流程是五步：\n1. 免费上门勘测 — 量尺寸、看布局；\n2. 出正式分项报价；\n3. 需要办 permit 的，我们提供文件支持（准备材料、协调持证工程师出盖章计算）；\n4. 我们的施工队进场安装，按规范和 code 施工、货架打锚固定；\n5. 完工后和你一起验收。\n告诉我们城市和你的计划，从勘测开始。" :
      "Installation runs in five steps:\n1. Free site assessment — we measure and check the layout;\n2. A formal itemized quote;\n3. Permit documentation support if your job needs it (we prepare the paperwork and coordinate with a licensed engineer for stamped calculations);\n4. Installation by our crew, to spec and to code, with racks anchored;\n5. A final check of the finished rows with you.\nTell us the city and what you're planning and we'll start with the assessment."};
    if((has('prepare','准备') && has('install','安装','施工')) || has('before installation','安装前','install day')) return {type:'text',text: zh||LANG==='zh' ?
      "这些在免费勘测时就定下来：客服确认布局、看地面和施工区域，告诉你哪些地方要清空、施工怎么跟你的日常运营错开。\n如果施工区货架上的货要先卸下来，勘测时就会跟你讲明 — 不会等到开工那天才说。" :
      "Most of that gets settled at the free site assessment: our team confirms the layout, checks the floor and the work area, and tells you what needs to be cleared and how the work is scheduled around your operation.\nIf goods have to come off the racks in the work area, the team will flag it then — no surprises on install day."};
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
    if(has('timeline','多久','工期','多长时间','when can') || (has('how long') && has('install','take','job','project','done','finish'))) return {type:'text',text: zh||LANG==='zh' ? "工期按每个项目定 — 规模、现场条件和排期都不一样。免费勘测后，客服会把工期写进报价里确认。\n着急的话，直接打 951-742-2756 跟客服沟通。" : "Timeline depends on the project — size, site conditions and schedule. We confirm the timeline in your quote after a free site assessment.\nIn a rush? Call us at 951-742-2756 and talk it through with our team."};
    if(has('houston','chicago','atlanta','new jersey','芝加哥','亚特兰大','新泽西','area','serve','location','where','区域','服务范围','哪里','哪些地方','哪些城市','休斯顿','los angeles','california')) return {type:'text',text: zh||LANG==='zh' ?
      "我们总部在 City of Industry, CA。服务范围：南加州（洛杉矶、橙县、内陆帝国一带）是主场 — 安装、拆除、回收、送货、自提都在这边；休斯顿做项目 — 货从加州发、施工队出差，那边没有仓库、不能自提。\n\n其他州的订单可以从加州发货，按数量报含运费的到货价；外州的安装项目，把城市和需求发给客服确认。" :
      "We're based in City of Industry, CA. Our service area is Southern California (LA, Orange County, Inland Empire) for installation, removal, buyback, delivery and pickup, plus Houston for projects — material ships from California and our crew travels; there's no Houston warehouse and no local pickup there.\n\nFor other states we can ship your order from California and quote a delivered price by quantity. For installation projects elsewhere, send us the city and the job and our team will confirm."};
    if(has('camera','security','监控','摄像头','安防')) return {type:'text',text: zh||LANG==='zh' ?
      "也做，仓库监控安装是我们的服务之一。\n告诉客服仓库大小和要覆盖的区域（出入口、货架区、装卸区），客服会把监控一起做到报价里。" :
      "Yes, we also install warehouse security cameras.\nTell us your warehouse size and which areas need coverage (entrances, rack aisles, dock), and we’ll include it in the quote."};
    if(has('contact','phone','email','电话','邮箱','联系方式','地址','address')) return {type:'text',text:"Summit 客服 · Customer Service\n📞 951-742-2756\n✉️ sale@summitpalletracking.com\n📍 999 South Stimson Ave, City of Industry, CA 91745\n\nYou can also tap “Talk to a live agent” and leave your number — we’ll call you back."};
    if(has('hello','hi','你好','您好','hey')) return {type:'text',text: zh||LANG==='zh' ? "你好！你想了解哪方面？我都能先帮你答：\n• 报价 / 价格\n• 买货架（新货、二手都有）\n• 安装、拆除回收\n• 许可证、服务区域\n直接问我就行，答不上来的我转给真人客服。" : "Hi there! I can help with:\n• Pricing / quotes\n• Buying rack (new or used)\n• Installation, removal & recycling\n• Permits and service areas\nJust ask — and if I can’t answer, I’ll connect you to a live agent."};
    if(has('service','服务','做什么','what do you do','业务')) return {type:'text',text: zh||LANG==='zh' ? "我们 Summit Industrial Group（2020 年成立）主要做：\n• 货架安装 / 改造 / 扩仓\n• 拆除与回收（可抵价）\n• 新 & 二手货架销售\n• 布局规划 + 许可证文档\n• 仓库监控安装\n服务南加州，休斯顿做项目（货从加州发、施工队出差），中英西三语。你现在最需要哪一项？" : "Summit Industrial Group (since 2020) does:\n• Racking installation & reconfiguration\n• Removal & recycling (with buyback credit)\n• New & used rack sales\n• Layout planning + permit documentation\n• Security camera installation\nServing Southern California, plus Houston for projects (material ships from California), in English, Chinese, and Spanish. Which one do you need?"};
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







