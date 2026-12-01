(function(){
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ===== Edit the timetable here =====
  // Each class: [start, end, name, details, type]   type: all = everyone, kids, adv = fighters
  const SCHEDULE = {
    Monday:   [["09:00","10:30","AM Training","Technique, pad work, bag work · Coach Levo","all"],["16:00","16:50","Kids 5 to 10","Basics, drills, Muay Thai · Coach Levo","kids"],["17:00","18:00","Kids 10 to 15","Technique, pad work, bag work · Coach Levo","kids"],["18:00","19:30","Fighters Group","Technique, pad work, bag work · Coach Alexy","adv"],["19:30","21:00","Mix Adults Group","Mix training · Coach Alexy","all"]],
    Tuesday:  [["17:00","18:00","Kids 10 to 15","Technique & sparring · Coach Levo","kids"],["18:00","19:30","Fighters Group","Sparring · Coach Alexy","adv"],["19:30","21:00","Mix Adults Group","Mix training · Coach Alexy","all"]],
    Wednesday:[["09:00","10:30","AM Training","Strength & conditioning · Coach Levo","all"],["16:00","16:50","Kids 5 to 10","Circuit training · Coach Levo","kids"],["17:00","18:00","Kids 10 to 15","Muay Thai conditioning · Coach Levo","kids"],["18:00","19:30","Fighters Group","Strength & conditioning · Coach Alexy","adv"],["19:30","21:00","Mix Adults Group","Mix training · Coach Alexy","all"]],
    Thursday: [["17:00","18:00","Kids 10 to 15","Technique & sparring · Coach Levo","kids"],["18:00","19:30","Fighters Group","Sparring · Coach Alexy","adv"],["19:30","21:00","Mix Adults Group","Mix training · Coach Alexy","all"]],
    Friday:   [["09:00","10:30","AM Training","Shadow boxing & bag work · Coach Levo","all"],["16:00","16:50","Kids 5 to 10","Basics, drills, bag work · Coach Levo","kids"],["17:00","18:00","Kids 10 to 15","Shadow boxing & bag work · Coach Levo","kids"],["18:00","19:30","Fighters Group","Shadow boxing & bag work · Coach Alexy","adv"],["19:30","21:00","Mix Adults Group","Shadow boxing & bag work · Coach Alexy","all"]],
    Saturday: [],
    Sunday:   []
  };
  const LABEL = {all:["All levels","all"],adv:["Fighters",""],kids:["Kids","kids"]};
  const DAY_NAMES = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const todayName = DAY_NAMES[new Date().getDay()];
  const daysEl = document.querySelector(".days"), classesEl = document.getElementById("classes");

  const now=new Date(), mins=now.getHours()*60+now.getMinutes();
  const toMin=s=>{const [h,m]=s.split(":").map(Number);return h*60+m};
  const stateOf=(day,c)=>{if(day!==todayName)return "";const a=toMin(c[0]),b=toMin(c[1]);return mins>=a&&mins<b?"live":mins>=b?"done":""};
  const coachOf=d=>d.split(" · ").pop();
  const ARROW='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';
  const LIVE='<em class="live-tag">On now</em>';

  function render(day){
    daysEl.querySelectorAll("button").forEach(b=>{const on=b.dataset.day===day;b.classList.toggle("active",on);b.setAttribute("aria-selected",on)});
    const list = SCHEDULE[day];
    classesEl.innerHTML = list.length ? list.map(c=>{const [s,e,n,d,l]=c, st=stateOf(day,c);
      return `<button type="button" class="class-row ${l} ${st}" data-day="${day}" data-start="${s}" data-name="${n}" aria-label="Book a free trial: ${n}, ${day} at ${s}"><span><time>${s}</time><span class="until">to ${e}</span></span><span><span class="nm">${n}</span><span class="ds">${d}</span>${st==="live"?LIVE:""}</span><span class="pill ${LABEL[l][1]}">${LABEL[l][0]}</span><span class="go" aria-hidden="true">${ARROW}</span></button>`}).join("")
      : `<div class="closed">No group classes today. Rest up and see you on Monday!</div>`;
  }
  Object.keys(SCHEDULE).forEach(d=>{
    const b=document.createElement("button");
    b.className="day-btn";b.dataset.day=d;b.setAttribute("role","tab");
    b.innerHTML=`${d.slice(0,3)}${d===todayName?'<span class="today">Today</span>':''}`;
    b.onclick=()=>render(d);daysEl.appendChild(b);
  });
  render(todayName);

  // Whole week at a glance
  const WEEKDAYS=["Monday","Tuesday","Wednesday","Thursday","Friday"];
  document.getElementById("week").innerHTML=WEEKDAYS.map(day=>`<div class="wk-col${day===todayName?" today":""}"><h4>${day.slice(0,3)}${day===todayName?"<small>Today</small>":""}</h4>${SCHEDULE[day].map(c=>{const [s,e,n,d,l]=c, st=stateOf(day,c);
    return `<button type="button" class="blk ${l} ${st}" data-day="${day}" data-start="${s}" data-name="${n}" aria-label="Book a free trial: ${n}, ${day} at ${s}"><time>${s} to ${e}</time><strong>${n}</strong><span>${coachOf(d)}</span>${st==="live"?LIVE:""}</button>`}).join("")}</div>`).join("");

  // Week or day view (week on big screens)
  const toggle=document.querySelector(".view-toggle"), weekWrap=document.getElementById("week-wrap"), dayWrap=document.getElementById("day-wrap");
  const setView=v=>{toggle.querySelectorAll("button").forEach(b=>{const on=b.dataset.view===v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});weekWrap.hidden=v!=="week";dayWrap.hidden=v!=="day"};
  let userView=false;
  toggle.addEventListener("click",e=>{const b=e.target.closest("button");if(b){userView=true;setView(b.dataset.view)}});
  const wide=matchMedia("(min-width:900px)");
  setView(wide.matches?"week":"day");
  wide.addEventListener("change",e=>{if(!e.matches)setView("day");else if(!userView)setView("week")});

  // Hero card: the class on right now, or the next one
  (function(){
    const el=document.getElementById("next-class");
    const live=(SCHEDULE[todayName]||[]).find(c=>stateOf(todayName,c)==="live");
    if(live){el.textContent=`On now: ${live[2]} until ${live[1]}`;return}
    for(let i=0;i<7;i++){
      const d=DAY_NAMES[(now.getDay()+i)%7];
      const next=SCHEDULE[d].find(c=>i>0||toMin(c[0])>mins);
      if(next){el.textContent=`Next class: ${next[2]} · ${i===0?"Today":i===1?"Tomorrow":d} ${next[0]}`;return}
    }
  })();

  // Header, full screen menu, active link
  const header=document.querySelector("header"), burger=document.querySelector(".burger"), links=document.querySelector(".nav-links");
  const fab=document.querySelector(".wa-fab"), heroMedia=document.querySelector(".hero-media");
  const parallax=!reduce&&matchMedia("(min-width:981px)").matches;
  let lastY=scrollY, ticking=false;
  const onScroll=()=>{
    const y=scrollY;
    header.classList.toggle("scrolled",y>30);
    fab.classList.toggle("show",y>innerHeight*.6);
    if(!document.body.classList.contains("menu-open"))header.classList.toggle("hide",y>lastY&&y>520);
    lastY=y;
    if(parallax&&y<innerHeight*1.4)heroMedia.style.transform=`translate3d(0,${(y*.22).toFixed(1)}px,0)`;
    ticking=false;
  };
  onScroll();addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  const setMenu=open=>{if(open)header.classList.remove("hide");links.classList.toggle("open",open);burger.classList.toggle("open",open);burger.setAttribute("aria-expanded",open);document.body.classList.toggle("menu-open",open)};
  burger.addEventListener("click",()=>setMenu(!links.classList.contains("open")));
  links.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
  addEventListener("keydown",e=>{if(e.key==="Escape"&&links.classList.contains("open"))setMenu(false)});

  const navLinks=[...links.querySelectorAll('a[href^="#"]:not(.nav-cta)')];
  const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)navLinks.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+e.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
  document.querySelectorAll("section[id]").forEach(sec=>spy.observe(sec));

  // Scroll reveal, with cards in a grid appearing one after another
  document.querySelectorAll(".values,.programs,.gallery,.prices,.faq-list").forEach(grid=>{
    [...grid.children].forEach((el,i)=>{el.classList.add("reveal");el.style.setProperty("--d",((i%4)*0.09)+"s")});
  });
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12,rootMargin:"0px 0px -40px 0px"});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));

  // Count up numbers
  const runCount=el=>{
    const end=+el.dataset.count, suf=el.dataset.suffix||"";let t0=0;
    el.textContent="0"+suf;
    const step=ts=>{if(!t0)t0=ts;const p=Math.min((ts-t0)/1400,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(step)};
    setTimeout(()=>requestAnimationFrame(step),document.documentElement.classList.contains("intro")&&el.closest(".hero")?1800:400);
  };
  if(!reduce){
    const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){runCount(e.target);cio.unobserve(e.target)}}),{threshold:.6});
    document.querySelectorAll("[data-count]").forEach(el=>cio.observe(el));
  }

  // Gallery lightbox
  const tiles=[...document.querySelectorAll(".gallery .g")];
  const lb=document.getElementById("lb"), lbImg=document.getElementById("lb-img"), lbCap=document.getElementById("lb-cap");
  let cur=0, lastFocus=null, tx=null;
  const show=i=>{cur=(i+tiles.length)%tiles.length;const im=tiles[cur].querySelector("img");lbImg.src=im.currentSrc||im.src;lbImg.alt=im.alt;lbCap.textContent=tiles[cur].querySelector("figcaption").textContent+"  ·  "+(cur+1)+" of "+tiles.length};
  const openLb=i=>{lastFocus=document.activeElement;show(i);lb.classList.add("open");lb.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";lb.querySelector(".lb-close").focus()};
  const closeLb=()=>{lb.classList.remove("open");lb.setAttribute("aria-hidden","true");document.body.style.overflow="";if(lastFocus)lastFocus.focus()};
  tiles.forEach((t,i)=>{
    t.tabIndex=0;t.setAttribute("role","button");t.setAttribute("aria-label","Open photo: "+t.querySelector("figcaption").textContent);
    t.addEventListener("click",()=>openLb(i));
    t.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openLb(i)}});
  });
  lb.querySelector(".lb-close").addEventListener("click",closeLb);
  lb.querySelector(".lb-prev").addEventListener("click",()=>show(cur-1));
  lb.querySelector(".lb-next").addEventListener("click",()=>show(cur+1));
  lb.addEventListener("click",e=>{if(e.target===lb)closeLb()});
  addEventListener("keydown",e=>{if(!lb.classList.contains("open"))return;if(e.key==="Escape")closeLb();if(e.key==="ArrowLeft")show(cur-1);if(e.key==="ArrowRight")show(cur+1)});
  lb.addEventListener("touchstart",e=>{tx=e.touches[0].clientX},{passive:true});
  lb.addEventListener("touchend",e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)show(cur+(dx<0?1:-1));tx=null});

  // Free trial form, emailed to the gym via FormSubmit (formsubmit.co).
  // The FIRST submission sends a one time activation email to the gym's inbox; the gym must click "Activate".
  // After activation FormSubmit gives a random alias: swap it in for the email below to hide the address.
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/muaythai2000@mail.ru";
  const form = document.getElementById("trial-form"), ok = document.getElementById("form-ok"), btn = form.querySelector("button[type=submit]");
  const formShownAt = Date.now();
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data._honey) return;               // spam bot filled the hidden field
    if (Date.now() - formShownAt < 3000) return;  // filled in faster than a person can type: a bot
    let last = 0;
    try { last = Number(sessionStorage.getItem("trialSentAt") || 0); } catch (_) {}
    if (Date.now() - last < 60000) {        // one request a minute from the same visitor
      ok.textContent = "We already have your request. Give us a moment to get back to you.";
      ok.style.display = "block"; return;
    }
    delete data._honey;
    data._subject = `Free trial request: ${data.name} (${data.program})`;
    data._template = "table";
    data._replyto = data.email;
    btn.disabled = true; btn.textContent = "Sending…"; ok.style.display = "none";
    try {
      const res = await fetch(FORM_ENDPOINT, {method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"}, body:JSON.stringify(data)});
      const json = await res.json().catch(()=>({}));
      if (!res.ok || String(json.success) === "false") throw new Error(json.message || res.status);
      ok.style.background = ""; ok.style.color = "";
      ok.textContent = "Thanks! We'll be in touch shortly to book your free class.";
      form.reset();
      try { sessionStorage.setItem("trialSentAt", String(Date.now())); } catch (_) {}
    } catch (err) {
      const msg = encodeURIComponent(`Hi, I'd like to book a free trial class.\nName: ${data.name}\nInterested in: ${data.program}\nExperience: ${data.experience}${data.message ? "\n" + data.message : ""}`);
      ok.style.background = "rgba(215,25,42,.12)"; ok.style.color = "#ff8590";
      ok.innerHTML = `Sorry, that didn't send. <a href="https://wa.me/35796539444?text=${msg}" target="_blank" rel="noopener" style="text-decoration:underline">Send it on WhatsApp instead</a> or call +357 96 539444.`;
    } finally {
      ok.style.display = "block"; btn.disabled = false; btn.textContent = "Send request";
    }
  });

  // Book a class: fill in the form for them and jump to it
  const fProg=document.getElementById("f-program"), fMsg=document.getElementById("f-msg"), fName=document.getElementById("f-name");
  let autoMsg="";
  const book=(program,msg)=>{
    if(program&&[...fProg.options].some(o=>o.value===program))fProg.value=program;
    if(!fMsg.value||fMsg.value===autoMsg){fMsg.value=msg;autoMsg=msg}
    form.scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"});
    setTimeout(()=>fName.focus({preventScroll:true}),reduce?0:800);
  };
  document.addEventListener("click",e=>{
    const c=e.target.closest("[data-name][data-day]");
    if(c){book(c.dataset.name,`I'd like to try ${c.dataset.name} on ${c.dataset.day} at ${c.dataset.start}.`);return}
    const t=e.target.closest(".try[data-program]");
    if(t){e.preventDefault();book(t.dataset.program,"")}
  });

  // Class finder: two taps to the right group
  const CLASS_INFO={
    "Mix Adults Group":{when:"Weekdays · 19:30 to 21:00",coach:"Coach Alexy",why:"Our main adult class. Beginners are welcome and you learn Muay Thai, K1 and kickboxing together."},
    "AM Training":{when:"Mon, Wed & Fri · 09:00 to 10:30",coach:"Coach Levo",why:"Start the day with technique, pad work and conditioning in the morning group."},
    "Fighters Group":{when:"Weekdays · 18:00 to 19:30",coach:"Coach Alexy",why:"Hard technical work and conditioning, with sparring on Tuesdays and Thursdays."},
    "Kids 5 to 10":{when:"Mon, Wed & Fri · 16:00 to 16:50",coach:"Coach Levo",why:"Basics, drills and circuit training that build coordination, focus and confidence."},
    "Kids 10 to 15":{when:"Weekdays · 17:00 to 18:00",coach:"Coach Levo",why:"Technique, pad work and controlled sparring for older kids and teens."}
  };
  const GOAL_CLASS={fit:"Mix Adults Group",skill:"Mix Adults Group",compete:"Fighters Group",morning:"AM Training"};
  const finder=document.getElementById("finder"), qGoal=document.getElementById("q-goal"), resEl=document.getElementById("finder-result");
  const pick={who:null,goal:null};
  const pickClass=()=>pick.who==="kid1"?"Kids 5 to 10":pick.who==="kid2"?"Kids 10 to 15":(pick.who==="adult"&&pick.goal)?GOAL_CLASS[pick.goal]:null;
  const showResult=()=>{
    const name=pickClass();
    if(!name){resEl.innerHTML="";return}
    const c=CLASS_INFO[name];
    resEl.innerHTML=`<div class="result-card"><div><small>We recommend</small><strong>${name}</strong><p>${c.why}</p><p class="meta">${c.when} · ${c.coach}</p></div><button type="button" class="btn btn-red" data-book="${name}">Book a free trial ${ARROW}</button></div>`;
  };
  finder.addEventListener("click",e=>{
    const b=e.target.closest(".chips button");
    if(b){
      const group=b.parentElement, q=group.dataset.q;
      pick[q]=b.dataset.v;
      group.querySelectorAll("button").forEach(x=>{const on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)});
      if(q==="who"){
        const adult=pick.who==="adult";
        qGoal.hidden=!adult;qGoal.classList.toggle("off",!adult);
        if(!adult){pick.goal=null;qGoal.querySelectorAll("button").forEach(x=>{x.classList.remove("on");x.setAttribute("aria-pressed",false)})}
      }
      showResult();return;
    }
    const bk=e.target.closest("[data-book]");
    if(bk)book(bk.dataset.book,`I'd like to try ${bk.dataset.book}.`);
  });

  document.getElementById("yr").textContent=new Date().getFullYear();
})();
