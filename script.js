(function(){
'use strict';
var doc=document.documentElement;
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---------- nav, progress, active section ---------- */
var nav=$('.nav'),bar=$('#progress');
function onScroll(){
  var h=document.documentElement;var max=h.scrollHeight-h.clientHeight;
  bar.style.width=(max>0?(h.scrollTop/max*100):0)+'%';
  nav.classList.toggle('scrolled',h.scrollTop>30);
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
var links=$$('.nav-links a');
if('IntersectionObserver' in window){
  var secIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
  $$('main section[id]').forEach(function(s){secIO.observe(s)});
}

/* ---------- reveal + meters + counters ---------- */
function countUp(el){
  var to=parseFloat(el.dataset.to),dec=(el.dataset.to.split('.')[1]||'').length,suf=el.dataset.suffix||'',pre=el.dataset.prefix||'';
  if(reduce){el.textContent=pre+to.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;return}
  var t0=null,dur=1400;
  function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
    el.textContent=pre+(to*e).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;if(p<1)requestAnimationFrame(step)}
  requestAnimationFrame(step);
}
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;el.classList.add('in');
    $$('.count',el).forEach(countUp);if(el.classList.contains('count'))countUp(el);io.unobserve(el)})},{threshold:.18});
  $$('.rv,.meters').forEach(function(el){io.observe(el)});
}else{$$('.rv,.meters').forEach(function(el){el.classList.add('in')})}

/* ---------- marquees: duplicate for seamless loop ---------- */
$$('.ticker-track,.lane').forEach(function(t){t.innerHTML+=t.innerHTML;$$('[id]',t).forEach(function(n){n.removeAttribute('id')})});

/* ---------- hero network canvas ---------- */
(function(){
  var c=$('#net');if(!c||reduce)return;var x=c.getContext('2d'),W,H,pts=[],mouse={x:-999,y:-999},dpr=Math.min(window.devicePixelRatio||1,2);
  function size(){var r=c.getBoundingClientRect();W=r.width;H=r.height;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.round(Math.min(90,W*H/16000));pts=[];for(var i=0;i<n;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,hot:Math.random()<.12})}
  size();window.addEventListener('resize',size);
  c.parentElement.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top});
  c.parentElement.addEventListener('mouseleave',function(){mouse.x=mouse.y=-999});
  var visible=true;new IntersectionObserver(function(es){visible=es[0].isIntersecting}).observe(c);
  function frame(){requestAnimationFrame(frame);if(!visible)return;x.clearRect(0,0,W,H);
    for(var i=0;i<pts.length;i++){var p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      var dx=p.x-mouse.x,dy=p.y-mouse.y,d=Math.sqrt(dx*dx+dy*dy);if(d<140){p.x+=dx/d*.8;p.y+=dy/d*.8}}
    for(i=0;i<pts.length;i++)for(var j=i+1;j<pts.length;j++){var a=pts[i],b=pts[j],ddx=a.x-b.x,ddy=a.y-b.y,dd=ddx*ddx+ddy*ddy;
      if(dd<15000){var o=1-dd/15000;x.strokeStyle=(a.hot||b.hot)?'rgba(255,154,31,'+(o*.55)+')':'rgba(138,150,166,'+(o*.28)+')';x.lineWidth=1;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
    for(i=0;i<pts.length;i++){var q=pts[i];x.fillStyle=q.hot?'#FF9A1F':'#4a5768';x.beginPath();x.arc(q.x,q.y,q.hot?2.4:1.6,0,6.283);x.fill()}
  }
  frame();
})();

/* ---------- typewriter role ---------- */
(function(){
  var el=$('.typed');if(!el)return;var roles=JSON.parse(el.dataset.roles);if(reduce){el.textContent=roles[0];return}
  var i=0,j=0,del=false;
  function tick(){var w=roles[i];el.textContent=w.slice(0,j);
    if(!del&&j<w.length){j++;setTimeout(tick,55)}else if(!del){del=true;setTimeout(tick,1700)}
    else if(j>0){j--;setTimeout(tick,25)}else{del=false;i=(i+1)%roles.length;setTimeout(tick,250)}}
  tick();
})();

/* ---------- hero terminal: agent evaluates the candidate ---------- */
var TERM=[
  ['<span class="t-m">$</span> agent run --goal <span class="t-k">"hire a Senior Solutions Architect, GenAI"</span>',350],
  ['<span class="t-k">[plan]</span>    fetch profile → verify evidence → decide',500],
  ['<span class="t-k">[tool]</span>    profile.fetch("vipult1994.github.io") <span class="t-ok">✓</span>',650],
  ['<span class="t-k">[check]</span>   AWS Certified Solutions Architect – Professional <span class="t-ok">✓</span>',420],
  ['<span class="t-k">[check]</span>   10+ GenAI &amp; agentic AI solutions shipped <span class="t-ok">✓</span>',420],
  ['<span class="t-k">[check]</span>   VP-level technical advisor · led teams of 20+ <span class="t-ok">✓</span>',420],
  ['<span class="t-k">[check]</span>   Bedrock · AgentCore · MCP · RAG · Step Functions <span class="t-ok">✓</span>',420],
  ['<span class="t-k">[check]</span>   discovery → prototype → production → adoption <span class="t-ok">✓</span>',520],
  ['<span class="t-k">[verdict]</span> <span class="verdict">STRONG MATCH</span> → schedule the interview',0]
];
var termRun=0;
function runTerm(){
  var pre=$('#term-out');if(!pre)return;var run=++termRun;pre.innerHTML='';
  if(reduce){pre.innerHTML=TERM.map(function(l){return l[0]}).join('\n');return}
  var k=0;(function next(){if(run!==termRun||k>=TERM.length)return;pre.innerHTML+=(k?'\n':'')+TERM[k][0];var d=TERM[k][1];k++;setTimeout(next,d+180)})();
}
runTerm();
var rr=$('#term-rerun');if(rr)rr.addEventListener('click',runTerm);

/* ---------- project tabs + architecture diagrams ---------- */
var DG={
 qual:{title:'Most leads take the orange path: queue, rules check, value model, ranked list',
  nodes:[['src','Lead sources','up to 10K / day',0,150],['q','Team queues','Amazon SQS',1,150],['sf','Orchestrator','Step Functions',2,150],
   ['cls','Classify','Bedrock',3,20],['rule','Rules check','45+ rules · RAG',3,150],['enr','Enrich','AgentCore + MCP',3,280],
   ['val','Value model','SageMaker',4,150],['am','AM review','ranked, explained',5,150]],
  edges:[['src','q','raw leads',1],['q','sf','batches',1],['sf','cls','page text'],['sf','rule','lead + rules',1],['sf','enr','domain'],['cls','val','classes'],['rule','val','verdict + reasons',1],['enr','val','~18 fields'],['val','am','prioritized',1]]},
 acct:{title:'Every agent draft passes six guardrail layers and a human before it reaches a seller',
  nodes:[['lake','Seller data','weekly signals',0,150],['orc','Orchestrator','playbook as data',1,150],
   ['a1','Catalog agent','quality issues',2,6],['a2','Stock agent','out-of-stock',2,98],['a3','Delivery agent','late deliveries',2,190],['a4','Signup agent','signup blockers',2,282],
   ['gr','Guardrails','6 layers · KMS',3,150],['hm','AM approval','human in the loop',4,150],['sl','Seller','email sent',5,150]],
  edges:[['lake','orc','triggers',1],['orc','a1','seller context',1],['orc','a2',''],['orc','a3',''],['orc','a4',''],['a1','gr','draft',1],['a2','gr',''],['a3','gr',''],['a4','gr',''],['gr','hm','checked draft',1],['hm','sl','approved send',1]]},
 mail:{title:'The fix targets the agent step: one runaway response caused most failures',
  nodes:[['in','Inbound email','seller question',0,150],['cl','Classifier','Lambda',1,150],['aq','Async queue','retry-safe',2,150],
   ['ag','Agent','AgentCore Runtime',3,150],['mem','Memory','AgentCore Memory',3,16],['tl','Tools','MCP · KB search',3,284],
   ['gd','Guardrails','PII · grounding',4,150],['dr','Draft review','DynamoDB → AM',5,150]],
  edges:[['in','cl','message',1],['cl','aq','reply needed',1],['aq','ag','job',1],['mem','ag','history'],['tl','ag','search results'],['ag','gd','draft',1],['gd','dr','grounded draft',1]]},
 prof:{title:'Unmatched products go through Bedrock, and doubtful ones through a person',
  nodes:[['up','Catalog upload','S3',0,150],['mt','Product match','Athena',1,150],['ct','Categorize','Bedrock',2,30],['hr','Human review','low confidence',2,272],
   ['fc','Forecast','Lambda',3,150],['sc','3 scenarios','worst/avg/best',4,150],['jb','Business plan','with the seller',5,150]],
  edges:[['up','mt','catalog rows',1],['mt','ct','unmatched items',1],['mt','fc','matched items'],['ct','hr','doubtful'],['ct','fc','category',1],['hr','fc','confirmed'],['fc','sc','sales · fees · margin',1],['sc','jb','chosen scenario',1]]}
};
var NW=128,NH=62,COL=212.8,NS='http://www.w3.org/2000/svg';
function svgEl(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function drawDiagram(host){
  var spec=DG[host.dataset.dg];if(!spec)return;host.innerHTML='';
  var h4=document.createElement('h4');h4.textContent=spec.title;host.appendChild(h4);
  var svg=svgEl('svg',{viewBox:'0 0 1200 360',role:'img','aria-label':spec.title});var pos={};
  spec.nodes.forEach(function(n){n.x=4+n[3]*COL;pos[n[0]]={x:n.x,y:n[4]}});
  var hotIds={};spec.edges.forEach(function(e){if(e[3]){hotIds[e[0]]=1;hotIds[e[1]]=1}});
  var gE=svgEl('g',{}),gL=svgEl('g',{}),gN=svgEl('g',{}),gP=svgEl('g',{});
  spec.edges.forEach(function(e,i){var a=pos[e[0]],b=pos[e[1]];var x1,y1,x2,y2;
    if(Math.abs(a.x-b.x)<10){x1=a.x+NW/2;x2=b.x+NW/2;if(a.y<b.y){y1=a.y+NH;y2=b.y}else{y1=a.y;y2=b.y+NH}}
    else{x1=a.x+NW;y1=a.y+NH/2;x2=b.x;y2=b.y+NH/2}
    var mx=(x1+x2)/2,d=Math.abs(a.x-b.x)<10?('M'+x1+','+y1+' L'+x2+','+y2):('M'+x1+','+y1+' C'+mx+','+y1+' '+mx+','+y2+' '+x2+','+y2);
    var p=svgEl('path',{d:d,class:'dg-edge'+(e[3]?' hot':''),id:host.dataset.dg+'-e'+i,'marker-end':'url(#arr-'+(e[3]?'h':'c')+')'});gE.appendChild(p);
    if(e[2]){var lines=[e[2]];if(e[2].length>11){var sp=e[2].split(' '),best=0,bd=99,acc=0;for(var s=0;s<sp.length-1;s++){acc+=sp[s].length+1;var dd=Math.abs(acc-e[2].length/2);if(dd<bd){bd=dd;best=s}}
        lines=[sp.slice(0,best+1).join(' '),sp.slice(best+1).join(' ')]}
      var vert=Math.abs(a.x-b.x)<10,f=vert?0.36:(Math.abs(a.x-b.x)>COL*1.5?0.3:0.5),lx=x1+(x2-x1)*f,ly=y1+(y2-y1)*f,mw=Math.max.apply(null,lines.map(function(l){return l.length}))*6.1+10,lh=lines.length*12+4;
      gL.appendChild(svgEl('rect',{x:lx-mw/2,y:ly-lh/2,width:mw,height:lh,rx:3,class:'dg-label-bg'}));
      var t=svgEl('text',{x:lx,y:ly-lh/2+12,'text-anchor':'middle',class:'dg-label'});
      lines.forEach(function(l,li){var ts=svgEl('tspan',{x:lx,dy:li?12:0});ts.textContent=l;t.appendChild(ts)});gL.appendChild(t)}
    if(e[3]&&!reduce){var c=svgEl('circle',{r:4,class:'packet'});var am=svgEl('animateMotion',{dur:(1.6+Math.random()*.8)+'s',repeatCount:'indefinite',begin:(i*.25)+'s'});
      var mp=svgEl('mpath',{});mp.setAttributeNS('http://www.w3.org/1999/xlink','href','#'+host.dataset.dg+'-e'+i);mp.setAttribute('href','#'+host.dataset.dg+'-e'+i);am.appendChild(mp);c.appendChild(am);gP.appendChild(c)}
  });
  spec.nodes.forEach(function(n){var g=svgEl('g',{class:'dg-node'+(hotIds[n[0]]?' hot':''),transform:'translate('+n.x+','+n[4]+')'});
    g.appendChild(svgEl('rect',{width:NW,height:NH,rx:8}));
    var t=svgEl('text',{x:12,y:26});t.textContent=n[1];g.appendChild(t);
    var s=svgEl('text',{x:12,y:45,class:'sub'});s.textContent=n[2];g.appendChild(s);gN.appendChild(g)});
  var defs=svgEl('defs',{});[['h','#FF9A1F'],['c','#3a4656']].forEach(function(m){var mk=svgEl('marker',{id:'arr-'+m[0],viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'});
    mk.appendChild(svgEl('path',{d:'M0,0 L10,5 L0,10 z',fill:m[1]}));defs.appendChild(mk)});
  svg.appendChild(defs);svg.appendChild(gE);svg.appendChild(gL);svg.appendChild(gN);svg.appendChild(gP);host.appendChild(svg);
}
$$('.diagram[data-dg]').forEach(drawDiagram);
var tabs=$$('.tab');
function showTab(id){tabs.forEach(function(t){t.setAttribute('aria-selected',t.dataset.p===id?'true':'false')});
  $$('.proj').forEach(function(p){p.classList.toggle('on',p.id==='p-'+id)})}
tabs.forEach(function(t){t.addEventListener('click',function(){showTab(t.dataset.p)})});
if(tabs.length)showTab(tabs[0].dataset.p);

/* ---------- confetti + toast ---------- */
var cv=$('#confetti'),cx=cv&&cv.getContext('2d'),bits=[],raf=null;
function confetti(n){if(!cv||reduce)return;cv.width=innerWidth;cv.height=innerHeight;var cols=['#FF9A1F','#7CF5C9','#E8EDF3','#ffd18a'];
  for(var i=0;i<(n||160);i++)bits.push({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.55,vx:(Math.random()-.5)*16,vy:-Math.random()*16-6,r:Math.random()*6+3,c:cols[i%4],a:Math.random()*6,va:(Math.random()-.5)*.3,life:0});
  if(!raf)raf=requestAnimationFrame(loop)}
function loop(){cx.clearRect(0,0,cv.width,cv.height);bits=bits.filter(function(b){return b.life<180&&b.y<cv.height+40});
  bits.forEach(function(b){b.life++;b.vy+=.42;b.vx*=.99;b.x+=b.vx;b.y+=b.vy;b.a+=b.va;cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.fillStyle=b.c;cx.fillRect(-b.r/2,-b.r/4,b.r,b.r/2);cx.restore()});
  raf=bits.length?requestAnimationFrame(loop):null;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}
var toastEl=$('.toast'),tt;
function toast(m){if(!toastEl)return;toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('show')},3200)}
$$('[data-confetti]').forEach(function(b){b.addEventListener('click',function(){confetti(180);if(b.dataset.confetti)toast(b.dataset.confetti)})});
var kon=[38,38,40,40,37,39,37,39,66,65],kp=0;
document.addEventListener('keydown',function(e){kp=(e.keyCode===kon[kp])?kp+1:0;if(kp===kon.length){kp=0;confetti(300);toast('Cheat code accepted. Next step: an interview.')}});

/* ---------- overlays: recruiter summary + command palette ---------- */
var ovR=$('#ov-recruiter'),ovC=$('#ov-cmd'),cmdIn=$('#cmd-in'),cmdList=$('#cmd-list');
function open(o){o.classList.add('open');document.body.style.overflow='hidden';var f=o.querySelector('input,button');if(f)setTimeout(function(){f.focus()},20)}
function close(o){o.classList.remove('open');document.body.style.overflow=''}
$$('.overlay').forEach(function(o){o.addEventListener('click',function(e){if(e.target===o||e.target.closest('[data-close]'))close(o)})});
$$('[data-open-recruiter]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();open(ovR)})});
$$('[data-open-cmd]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();openCmd()})});
var CMDS=[['Go to projects','#projects','section'],['Go to experience','#experience','section'],['Go to skills & certifications','#skills','section'],['Go to recognition','#recognition','section'],['Go to testimonials','#words','section'],['Go to articles','#writing','section'],['Go to contact','#contact','section'],
  ['Ask my AI twin','#ask','section'],['30-second recruiter summary','recruiter','action'],['Download resume (PDF)','Vipul_Tiwari_Senior_Solutions_Architect_Resume.pdf','file'],['Text resume (ATS-friendly)','resume.html','page'],['Cover letter','cover-letter.html','page'],
  ['Email Vipul','mailto:vipult1994@gmail.com','email'],['Open LinkedIn','https://www.linkedin.com/in/vipul-tiwari-7277a2146/','link'],['Open GitHub','https://github.com/vipult1994','link'],['Re-run the hiring agent','rerun','action'],['Celebrate','confetti','action']];
var sel=0,shown=[];
function renderCmd(){var q=(cmdIn.value||'').toLowerCase();shown=CMDS.filter(function(c){return c[0].toLowerCase().indexOf(q)>-1});sel=Math.min(sel,Math.max(0,shown.length-1));
  cmdList.innerHTML=shown.map(function(c,i){return '<li><button data-i="'+i+'" class="'+(i===sel?'sel':'')+'">'+c[0]+'<span>'+c[2]+'</span></button></li>'}).join('')||'<li style="padding:12px;color:#8A96A6">No match</li>'}
function runCmd(c){close(ovC);var t=c[1];
  if(t==='recruiter')open(ovR);else if(t==='rerun'){location.hash='top';runTerm()}else if(t==='confetti'){confetti(220);toast('Hiring a Senior SA is a good reason to celebrate.')}
  else if(t.charAt(0)==='#'){var s=$(t);if(s)s.scrollIntoView({behavior:reduce?'auto':'smooth'})}
  else if(c[2]==='file'){var a=document.createElement('a');a.href=t;a.download='';document.body.appendChild(a);a.click();a.remove()}
  else if(c[2]==='link')window.open(t,'_blank','noopener');else location.href=t}
function openCmd(){cmdIn.value='';sel=0;renderCmd();open(ovC)}
if(cmdIn){cmdIn.addEventListener('input',function(){sel=0;renderCmd()});
  cmdIn.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){sel=Math.min(sel+1,shown.length-1);renderCmd();e.preventDefault()}
    else if(e.key==='ArrowUp'){sel=Math.max(sel-1,0);renderCmd();e.preventDefault()}else if(e.key==='Enter'&&shown[sel]){runCmd(shown[sel])}});
  cmdList.addEventListener('click',function(e){var b=e.target.closest('button[data-i]');if(b)runCmd(shown[+b.dataset.i])})}
document.addEventListener('keydown',function(e){var typing=/input|textarea/i.test((e.target.tagName||''));
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openCmd();return}
  if(e.key==='Escape'){$$('.overlay.open').forEach(close);return}
  if(typing)return;if(e.key==='/'){e.preventDefault();openCmd()}else if(e.key.toLowerCase()==='r'&&!e.metaKey&&!e.ctrlKey){open(ovR)}});

/* ---------- ask my AI twin (scripted, runs in the browser) ---------- */
var A={
 why:'Three reasons:<ul><li>I take GenAI from the first discovery session to production and then to adoption across regions.</li><li>I still build: prototypes and MVPs on Bedrock, AgentCore, Step Functions and Lambda, and I lead 5 engineers.</li><li>Executives trust me: I am the technical advisor to VP-level leaders for Amazon\'s EU Marketplace AI Incubator.</li></ul>',
 agentic:'A few I architect or lead at Amazon:<ul><li>An <b>AI lead-qualification engine</b> (Bedrock, Step Functions, RAG over 45+ rules) at 97% country and 98% product-fit accuracy.</li><li>An <b>agentic account-management platform</b> on AgentCore with six guardrail layers and human approval; 46% of drafts are sent unchanged.</li><li>An <b>agentic email copilot</b> whose production failures I traced to one runaway response.</li></ul><a href="#projects">See the architecture diagrams</a>.',
 aws:'Daily: Amazon Bedrock (AgentCore Runtime, Memory, Gateway, Knowledge Bases, Guardrails), SageMaker, Lambda, Step Functions, SQS, EventBridge, DynamoDB, RDS, S3, Glue, Athena, API Gateway, KMS and CDK. Patterns: RAG, multi-agent orchestration, MCP tools, LLM evaluation, cost and token budgeting.',
 hands:'Yes. Roughly 70% of my role is customer-facing discovery, design and enablement, and 30% is engineering leadership and hands-on prototyping. I write the Python, the prompts and the CDK for prototypes myself.',
 lead:'I lead a team of 5 engineers today. Before that I led 20+ people across Accounts Receivable, Accounts Payable and SSA in four countries, managed 7 developers directly, and ran 6 bootcamps for 600+ people. I also created the GenAI Champions program (170+ employees trained).',
 cert:'AWS Certified Solutions Architect – Professional and – Associate, UiPath Certified Professional, Blue Prism Professional Developer, Appian Level 1, Cisco CCNA and Ericsson Certified – IP. I am also a 6x Blue Prism MVP and MVP of the Year 2022.',
 where:'I am based in Madrid, Spain, and I am open to Senior and Principal Solutions Architect roles in GenAI and agentic AI. <a href="mailto:vipult1994@gmail.com">Email me</a> to talk about the role, location and timing.',
 impact:'Some numbers: 10+ GenAI solutions with multi-million-dollar impact, 99K hours saved by one statement-of-account automation, collection rate up from 91.5% to 97.47% across 36 teams, and 18M+ delivery documents ingested from 14 carriers.',
 contact:'The fastest way is email: <a href="mailto:vipult1994@gmail.com">vipult1994@gmail.com</a>. You can also find me on <a href="https://www.linkedin.com/in/vipul-tiwari-7277a2146/" target="_blank" rel="noopener">LinkedIn</a>, or <a href="Vipul_Tiwari_Senior_Solutions_Architect_Resume.pdf" download>download my resume</a>.',
 community:'I have been a Blue Prism MVP six times, judge The AI Journal Global Excellence Awards and several hackathons, speak at events like Automation Days Asia, and have published 11 articles.',
 hello:'Hi! I am a scripted version of Vipul. Ask me why you should hire him, what he has built with agentic AI, which AWS services he uses, or how to reach him.',
 fallback:'I am a scripted demo, so I only know what is on this site. Try one of the suggested questions, or <a href="mailto:vipult1994@gmail.com">ask the real Vipul</a>.'
};
var INTENTS=[['hello',/^(hi|hello|hey|hola)\b/],['why',/why|hire|best|stand out|fit|strength/],['agentic',/agent|project|built|build|genai|gen ai|rag|llm|case/],['aws',/aws|service|stack|bedrock|tech|tool|sagemaker|lambda/],
 ['hands',/hands|code|coding|technical|build yourself|prototype/],['lead',/lead|team|manage|people|mentor/],['cert',/cert|qualif|professional|exam|mvp/],['where',/where|locat|madrid|relocat|remote|availab|notice|start|open to/],
 ['impact',/impact|number|metric|result|saving|saved|roi/],['contact',/contact|email|reach|call|linkedin|resume|cv|phone/],['community',/speak|judge|award|article|blog|community/]];
var log=$('#chat-log'),form=$('#chat-form'),inp=$('#chat-in');
function add(html,who){var d=document.createElement('div');d.className='msg '+who;d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
function answer(q){var s=q.toLowerCase(),k='fallback';for(var i=0;i<INTENTS.length;i++)if(INTENTS[i][1].test(s)){k=INTENTS[i][0];break}
  var t=add('<span class="typing"><span></span><span></span><span></span></span>','bot');setTimeout(function(){t.innerHTML=A[k];log.scrollTop=log.scrollHeight},reduce?0:650)}
function ask(q){if(!q.trim())return;add(q.replace(/[<>&]/g,''),'me');answer(q)}
if(form){form.addEventListener('submit',function(e){e.preventDefault();ask(inp.value);inp.value=''});
  $$('.chips-q button').forEach(function(b){b.addEventListener('click',function(){ask(b.textContent)})});
  add(A.hello,'bot')}

/* ---------- cursor glow (desktop only) ---------- */
if(window.matchMedia('(pointer:fine)').matches&&!reduce){var g=$('.cursor-glow');if(g)window.addEventListener('mousemove',function(e){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'},{passive:true})}

/* ---------- deep links from old site (#experience, #skills...) ---------- */
var legacy={'case-studies':'projects',cases:'projects',profile:'top',awards:'recognition',testimonials:'words',articles:'writing'};
var h=location.hash.replace('#','');if(legacy[h]){var tgt=document.getElementById(legacy[h]);if(tgt)setTimeout(function(){tgt.scrollIntoView()},50)}
})();
