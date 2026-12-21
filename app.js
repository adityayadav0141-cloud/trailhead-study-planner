"use strict";

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const key = "trailhead.study.v1";
const examples = [
  ["Binary search",20,2], ["SQL joins",15,1], ["Graph traversal",25,2],
  ["Big O notation",10,0], ["Recursion",30,1]
];
const colors = ["#b099ff","#5ed6b3","#ffa766","#76afff","#f18ebc","#f2ce69","#71d2ec","#dc94fa"];
const palette = t => colors[icons.indexOf(t.icon)];
const line = (tag, text="", cls="") => {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  return el;
};
function button(icon, label, action, cls="icon-btn") {
  const btn = line("button","",cls);
  btn.type = "button";
  btn.title = label;
  btn.setAttribute("aria-label",label);
  btn.append(svg(icon));
  btn.onclick = action;
  return btn;
}
const topic = name => state.tasks.find(t => t.title === name);
const selection = () => state.session.map(topic);
const nextTopic = () => selection().find(t => !t.done);
const remaining = () => state.tasks.filter(t => !t.done);
const topicWord = n => n + (n === 1 ? " topic" : " topics");
const shortTime = ms => ms && ms < 60000 ? Math.floor(ms/1000)+" sec" : Math.floor(ms/60000)+" min";
const isRunning = () => state.timer?.start != null;
let state = defaults(), view, filter = 0, sortIndex = 0, editing, chosen, toastId;
let cachedDay, lastData, blocked = false;
const sorts = ["Original order", "Priority", "Shortest first", "Longest first", "A to Z"];

function warn(message) {
  $("warning").hidden = !message;
  $("warning").textContent = message;
}
function toast(message) {
  clearTimeout(toastId);
  $("toast").textContent = message;
  $("toast").hidden = false;
  toastId = setTimeout(() => $("toast").hidden = true, 3500);
}

function load() {
  try {
    lastData = localStorage.getItem(key);
    if (lastData !== null) state = restore(lastData);
    else {
      state.tasks = examples.map(([name,d,p],i) => task(name,d,[],p,icons[i]));
      state.session = state.tasks.slice(0,3).map(t => t.title);
    }
  } catch {
    blocked = true;
    warn("Couldn’t read saved topics. Changes are temporary. Export a backup in Settings before closing.");
    $("storage").textContent = "Temporary storage";
  }
}
function update() {
  if (!blocked) {
    try {
      const saved = JSON.stringify(state);
      localStorage.setItem(key,saved);
      lastData = saved;
      warn("");
      $("storage").replaceChildren(svg("saved"),"Saved on this device");
    } catch {
      warn("Couldn’t save changes. Export a backup in Settings before closing.");
      $("storage").textContent = "Changes unsaved";
    }
  }
  render();
}
function closeDialogs() {
  all("dialog[open]").reverse().forEach(d => d.close());
  closeMenu();
}
window.addEventListener("storage", e => {
  if (e.key !== key || e.newValue === lastData) return;
  try {
    const fresh = e.newValue ? restore(e.newValue) : defaults();
    closeDialogs();
    state = fresh;
    lastData = e.newValue;
    render();
  } catch { warn("Couldn’t load the changes from another tab."); }
});

function ask(title, message, action, yes, danger=false) {
  $("confirmTitle").textContent = title;
  $("detail").textContent = message;
  $("yes").textContent = action;
  $("yes").classList.toggle("danger",danger);
  $("yes").onclick = () => { $("confirm").close(); yes(); };
  $("confirm").showModal();
}
function protect(replace) {
  if (!state.timer) return replace();
  ask("Discard current timer?", "This will reset the current timer. Unfinished time won’t count toward your goal.",
      "Discard timer", () => { state.timer = null; replace(); }, true);
}

function show(id) {
  if (id === "editor") {
    $("editTitle").textContent = editing ? "Edit topic" : "Add topic";
    $("saveTopic").textContent = editing ? "Save changes" : "Add topic";
    $("title").value = editing?.title ?? "";
    $("duration").value = editing?.duration ?? 25;
    $("priority").selectedIndex = editing?.priority ?? 1;
    chooseIcon(editing?.icon || icons[state.tasks.length % icons.length]);
  }
  if (id === "builder") {
    $("minutes").value = state.budget;
    $("strategy").selectedIndex = state.mode;
    preview();
  }
  if (id === "settings") {
    $("name").value = state.name;
    $("goal").value = state.goal;
    $("motion").checked = state.motion;
    $("chime").checked = state.chime;
  }
  if (id === "arrange") arrange();
  $(id).querySelectorAll(".error").forEach(el => el.textContent = "");
  $(id).showModal();
}

all("[data-open]").forEach(btn => btn.onclick = () => show(btn.dataset.open));
all("[data-close]").forEach(btn => btn.onclick = () => btn.closest("dialog").close());
all("dialog").forEach(d => {
  d.append(button("close","Close", () => d.close(),"dismiss icon-btn"));
  d.addEventListener("click",e => {
    const r = d.getBoundingClientRect();
    if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))
      d.close();
  });
});

let anchor = null;
function closeMenu() {
  $("menu").hidden = true;
  anchor?.setAttribute("aria-expanded","false");
  anchor = null;
}
function menu(btn, entries) {
  if (anchor === btn) return closeMenu();
  closeMenu();
  anchor = btn;
  btn.setAttribute("aria-expanded","true");
  const box = $("menu");
  box.replaceChildren(...entries.map(([name,icon,act]) => {
    const option = line("button",name);
    if (icon) option.prepend(svg(icon));
    option.onclick = () => { closeMenu(); btn.focus(); act(); };
    return option;
  }));
  box.hidden = false;
  const r = btn.getBoundingClientRect();
  box.style.left = Math.max(6,r.right-box.offsetWidth)+"px";
  box.style.top = (r.bottom+box.offsetHeight+10 > innerHeight ? Math.max(5,r.top-box.offsetHeight-5) : r.bottom+5)+"px";
  box.firstChild.focus({preventScroll:true});
}
document.addEventListener("click",e => {
  if (!anchor?.contains(e.target) && !$("menu").contains(e.target)) closeMenu();
});
document.addEventListener("focusin",e => {
  if (anchor && !anchor.contains(e.target) && !$("menu").contains(e.target)) closeMenu();
});
window.addEventListener("resize",closeMenu);
window.addEventListener("scroll",closeMenu);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && anchor) { anchor.focus(); closeMenu(); }
  if (e.code === "Space" && !e.repeat && e.target === document.body && view === "focus" && !document.querySelector("dialog[open]")) {
    e.preventDefault();
    $("toggle").click();
  }
});

// Topic bank
function chooseIcon(name) {
  chosen = name;
  [...$("icons").children].forEach((b,i) => b.setAttribute("aria-pressed",icons[i] === name));
}
icons.forEach((name,i) => {
  const b = button(name,name,() => chooseIcon(name),"tile");
  b.style.setProperty("--accent",colors[i]);
  $("icons").append(b);
});
function edit(t) { editing = t; show("editor"); }
$("add").onclick = () => edit(null);
$("editForm").onsubmit = e => {
  e.preventDefault();
  const error = $("editForm").querySelector(".error");
  let entry;
  try {
    entry = task($("title").value, $("duration").value, state.tasks.filter(t => t !== editing),
      $("priority").selectedIndex, chosen);
  } catch (err) { error.textContent = err.message; return; }
  const inPlan = editing && state.session.includes(editing.title);
  if (inPlan && total(selection())-editing.duration+entry.duration > state.budget) {
    error.textContent = "That exceeds this session’s budget. Remove this topic from the session first.";
    return;
  }
  function save() {
    if (editing) {
      if (inPlan) state.session[state.session.indexOf(editing.title)] = entry.title;
      if (state.timer?.title === editing.title) state.timer.title = entry.title;
      Object.assign(editing,entry,{done:editing.done});
    } else {
      state.tasks.push(entry);
      sortIndex = 0;
    }
    resetFilters();
    $("editor").close();
    update();
    toast(editing ? "Topic updated" : "Topic added. Build a session to include it.");
  }
  if (editing && state.timer?.title === editing.title && entry.duration !== editing.duration) protect(save);
  else save();
};

function remove(t) {
  ask("Delete topic?", "Remove “"+t.title+"” from the bank and session? Any active timer for it will be discarded.",
    "Delete",() => {
      if (state.timer?.title === t.title) state.timer = null;
      state.tasks = state.tasks.filter(row => row !== t);
      state.session = state.session.filter(name => name !== t.title);
      update();
    },true);
}
$("clear").onclick = () => ask("Clear finished topics?", "Remove all checked topics from the bank and session. Timed history will stay in Insights.",
  "Clear finished",() => {
    state.session = state.session.filter(name => !topic(name).done);
    state.tasks = remaining();
    resetFilters();
    update();
  },true);

function include(t) {
  const selected = state.session.includes(t.title);
  const toggle = () => {
    if (selected) state.session = state.session.filter(name => name !== t.title);
    else if (total(selection())+t.duration <= state.budget) state.session.push(t.title);
    else {
      const need = total(selection())+t.duration;
      if (need > 240) return toast("Remove another topic first. The limit is 240 minutes.");
      return ask("Extend session to "+need+" min?", "This topic takes more time than you have left in the plan.", "Extend & add", () => {
        state.budget = need;
        state.session.push(t.title);
        update();
      });
    }
    update();
  };
  if (state.timer?.title === t.title) protect(toggle);
  else toggle();
}
function toggleDone(t) {
  if (state.timer?.title === t.title) return finishNow();
  t.done = !t.done;
  update();
  if (t.done && state.session.includes(t.title) && !nextTopic()) celebrate();
}
function bankRow(t) {
  const row = line("div","","topic");
  const check = button("check",(t.done ? "Reopen " : "Complete ")+t.title,() => toggleDone(t),"check-btn");
  check.setAttribute("aria-pressed",t.done);
  const tile = line("span","","tile");
  tile.style.setProperty("--accent",palette(t));
  tile.append(svg(t.icon));
  const title = line("button",t.title,"topic-title");
  title.title = "Edit "+t.title;
  title.onclick = () => edit(t);
  const priority = line("span",levels[t.priority],"priority p"+t.priority);
  priority.prepend(svg("bars"));
  const duration = line("span",t.duration+" min","duration");
  duration.prepend(svg("clock"));
  const more = button("more","Options for "+t.title,() => {
    const options = [["Edit topic","edit",() => edit(t)]];
    if (state.session.includes(t.title)) options.push(["Remove from session","close",() => include(t)]);
    else if (!t.done) options.push(["Add to session","plus",() => include(t)]);
    options.push(["Delete topic","trash",() => remove(t)]);
    menu(more,options);
  });
  row.classList.toggle("done",t.done);
  row.append(check,tile,title,priority,duration,more);
  return row;
}
function renderBank() {
  const term = $("query").value.toLowerCase().trim();
  const list = state.tasks.filter(t => (!filter || t.done === (filter===2)) && t.title.toLowerCase().includes(term));
  if (sortIndex) list.sort([null,byPriority,(a,b)=>a.duration-b.duration,(a,b)=>b.duration-a.duration,
    (a,b) => a.title.localeCompare(b.title)][sortIndex]);
  $("sort").classList.toggle("active",!!sortIndex);
  $("sort").title = "Sort · "+sorts[sortIndex];
  $("bank").replaceChildren(...list.map(bankRow));
  if (!list.length) $("bank").append(line("p",!state.tasks.length ? "Add a topic to start planning." :
    term ? "No matching topics." : filter === 2 ? "Check off a topic to see it here." : "All topics complete!","empty"));
  $("count").textContent = state.tasks.length;
  $("clear").hidden = !state.tasks.some(t => t.done);
  [...$("filters").children].forEach((b,i) => b.setAttribute("aria-pressed",i===filter));
}
function resetFilters() {
  filter = 0;
  $("query").value = "";
  $("query").hidden = true;
  $("filters").hidden = false;
  $("search").replaceChildren(svg("search"));
  $("search").setAttribute("aria-label","Search topics");
}
[...$("filters").children].forEach((btn,i) => btn.onclick = () => { filter=i; renderBank(); });
$("sort").onclick = () => menu($("sort"),sorts.map((s,i) => [s,sortIndex === i ? "check" : "",
  () => { sortIndex=i; renderBank(); }]));
$("search").onclick = () => {
  if (!$("query").hidden) resetFilters();
  else {
    filter = 0;
    $("filters").hidden = true;
    $("query").hidden = false;
    $("query").focus();
    $("search").replaceChildren(svg("close"));
    $("search").setAttribute("aria-label","Close search");
  }
  renderBank();
};
$("query").oninput = renderBank;
$("query").onkeydown = e => { if(e.key === "Escape") $("search").click(); };

// Session planning
function preview() {
  const mode = $("strategy").selectedIndex;
  $("why").textContent = [
    "Fill as many minutes as possible without going over.",
    "Maximize high-priority topics, then medium, then total minutes.",
    "Fit the most topics, then use any remaining time."
  ][mode];
  const box = $("preview");
  box.replaceChildren();
  $("apply").disabled = true;
  $("explore").hidden = true;
  const error = $("buildForm").querySelector(".error");
  error.textContent = "";
  let budget;
  try { budget = minutes($("minutes").value); }
  catch (err) { error.textContent = err.message; return; }
  const picks = plan(state.tasks,budget,mode);
  if (!picks.length) {
    box.textContent = remaining().length ? "Nothing fits. Try at least "+Math.min(...remaining().map(t => t.duration))+" minutes." : "Add an unfinished topic to plan a session.";
    return;
  }
  box.append(line("strong",topicWord(picks.length)+" · "+total(picks)+" of "+budget+" min"));
  for (const t of picks) {
    const entry = line("div","","row-between");
    entry.append(line("span",t.title),line("span",t.duration+" min"));
    box.append(entry);
  }
  $("apply").disabled = false;
  $("explore").hidden = false;
  return {budget, mode, session:picks.map(t => t.title)};
}

// Rerun the same solver on a prefix of topics so the visualizer and
// the session builder cannot disagree about ties or topic priority.
let step = 0;
function showStep() {
  const tasks = remaining();
  const mode = $("strategy").selectedIndex;
  const budget = minutes($("minutes").value);
  const {slots,best} = solve(tasks.slice(0,step),budget,mode);
  $("prevStep").disabled = step === 0;
  $("nextStep").disabled = step === tasks.length;
  const current = tasks[step-1];
  $("step").textContent = step ? step+"/"+tasks.length+" · "+current.title+" ("+current.duration+" min)" : "Start · No topics yet";
  function describe(i) {
    const path = trace(slots[i],mode);
    $("explain").textContent = !i ? "Zero minutes is always reachable by selecting nothing." :
      i+" min = "+path.map(t=>t.title+" ("+t.duration+")").join(" + ")+".";
    $("cells").querySelector("[aria-pressed=true]")?.setAttribute("aria-pressed","false");
    $("cells").children[i].setAttribute("aria-pressed","true");
  }
  $("cells").replaceChildren(...Array.from(slots,(slot,i) => {
    const cell = line("button",i,slot === best ? "best" : "");
    cell.disabled = !slot;
    cell.setAttribute("aria-label",i+" min"+(slot === best ? ", best plan" : ""));
    cell.onclick = () => describe(i);
    return cell;
  }));
  describe(slots.indexOf(best));
}
$("explore").onclick = () => {
  step = remaining().length;
  showStep();
  $("lab").showModal();
};
$("prevStep").onclick = () => { step--; showStep(); };
$("nextStep").onclick = () => { step++; showStep(); };
$("buildForm").oninput = preview;
all("#presets button").forEach(b => b.onclick = () => { $("minutes").value = b.textContent; preview(); });
$("buildForm").onsubmit = e => {
  e.preventDefault();
  const result = preview();
  if (!result) return;
  const apply = () => {
    Object.assign(state,result);
    $("builder").close();
    update();
    toast(modes[result.mode]+" · "+topicWord(result.session.length)+" planned");
  };
  if (state.timer?.title && !result.session.includes(state.timer.title)) protect(apply);
  else apply();
};

$("reorder").onclick = () => show("arrange");
function arrange() {
  $("order").replaceChildren(...selection().map((t,i) => {
    const row = line("div","","order-row");
    function move(delta) {
      const list = state.session;
      [list[i], list[i+delta]] = [list[i+delta],list[i]];
      update();
    }
    const up = button("up","Move up "+t.title,() => move(-1));
    const down = button("down","Move down "+t.title,() => move(1));
    up.disabled = i === 0;
    down.disabled = i === state.session.length-1;
    row.append(line("span",t.title),up,down,button("close","Remove "+t.title,() => include(t)));
    return row;
  }));
  if (!state.session.length) $("order").textContent = "Session empty";
}
function queueRow(t,i) {
  const row = line("div","","queue-item");
  row.style.setProperty("--accent",palette(t));
  row.classList.toggle("done",t.done);
  const num = line("span",String(i+1).padStart(2,"0"),"number");
  if (t.done) num.replaceChildren(svg("check"));
  const active = state.timer?.title === t.title;
  const action = t.done ? "repeat" : active ? "timer" : "play";
  const btn = button(action,(t.done ? "Reopen " : active ? "View timer for " : "Start ")+t.title,
    () => t.done ? toggleDone(t) : launch(t), "round");
  row.append(num,line("span",t.title,"queue-title"),line("span",t.duration+" min","duration"),btn);
  return row;
}

function renderSession() {
  const list = selection();
  const used = total(list);
  const pending = list.filter(t => !t.done);
  const spare = state.budget - used;
  $("budget").textContent = state.budget+" min";
  $("planned").replaceChildren(line("strong",used+" min")," planned");
  $("fit").classList.toggle("exact",!spare);
  $("fit").textContent = spare ? spare+" min free" : "Perfect fit";
  if (!spare) $("fit").prepend(svg("check"));
  $("segments").replaceChildren(...list.map(t => {
    const seg = line("div");
    seg.style.flex = t.duration;
    seg.style.background = palette(t);
    seg.title = t.title+" · "+t.duration+" min";
    return seg;
  }));
  if (spare) {
    const rest = line("div");
    rest.style.flex = spare;
    $("segments").append(rest);
  }
  const empty = remaining().length ? "Build a plan to give your next study session a starting point." :
    state.tasks.length ? "Everything’s done. Add a new topic when you’re ready." : "Add a topic to build your first session.";
  for (const id of ["queue","focusQueue"]) {
    $(id).replaceChildren(...list.map(queueRow));
    if (!list.length) $(id).append(line("p",empty,"empty"));
  }
  $("queueCount").textContent = list.length-pending.length+" of "+list.length+" complete";
  $("completion").hidden = list.length === pending.length;
  $("completion").firstChild.textContent = $("queueCount").textContent;
  const progress = $("completion").lastChild;
  progress.max = list.length || 1;
  progress.value = list.length-pending.length;
  $("message").textContent = pending.length ?
    topicWord(pending.length)+" · "+total(pending)+" min "+(list.length === pending.length ? "planned for this session" : "left in this session") :
    list.length ? "All "+topicWord(list.length)+" complete. Enjoy your break!" : "Choose your topics and plan your next study session.";
  $("start").querySelector("span").textContent = state.timer ? (isRunning() ? "View timer" : "Resume") :
    pending.length ? "Start focus" : remaining().length ? "New session" : "Add topic";
  $("reorder").disabled = !list.length;
}

// The timer is derived from timestamps, never from counting interval ticks.
function go(id) {
  if (location.hash !== "#"+id) location.hash = id;
  route();
}
function run(timer) {
  if (state.chime) sound.wake();
  timer.start = Date.now();
  state.timer = timer;
  update();
  go("focus");
}
function launch(t) {
  if (!t) {
    go("planner");
    return remaining().length ? show("builder") : edit(null);
  }
  if (state.timer?.title === t.title) return go("focus");
  protect(() => run(newTimer(t.title,t.duration)));
}
$("start").onclick = () => {
  if (state.timer) isRunning() ? go("focus") : run(state.timer);
  else launch(nextTopic());
};
$("toggle").onclick = () => {
  const timer = state.timer;
  if (!timer) return launch(nextTopic());
  if (!isRunning()) return run(timer);
  timer.elapsed = elapsed(timer,Date.now());
  timer.start = null;
  if (timer.elapsed === timer.length) return complete(timer);
  update();
};
$("break").onclick = () => protect(() => run(newTimer(null,5)));
$("stop").onclick = () => protect(update);
$("reset").onclick = () => {
  const t = state.timer;
  if (t) ask("Reset timer?", "Elapsed time for this timer will be discarded.","Reset",() => {
    state.timer = newTimer(t.title,t.length/60000);
    update();
  });
};
$("finish").onclick = finishNow;
function finishNow() {
  const t = state.timer;
  if (!t) return;
  if (t.title === null) return complete(t);
  ask("Finish this topic?", "Mark “"+t.title+"” complete and record only your elapsed focus time.", "Finish topic", () => complete(t));
}
function complete(t) {
  if (state.timer !== t) return;
  const ms = elapsed(t,Date.now());
  const end = t.start === null ? Date.now() : Math.min(Date.now(),t.start + t.length - t.elapsed);
  // Don't interrupt an open topic editor or settings form when time runs out.
  $("confirm").close();
  $("lab").close();
  closeMenu();
  if (t.title) {
    topic(t.title).done = true;
    if (ms >= 1000) {
      state.log.unshift({title:t.title,ms,end});
      state.log.length = Math.min(state.log.length,2000);
    }
  }
  state.timer = null;
  update();
  if ($("builder").open) preview();
  if (state.chime) sound.ring();
  if (t.title && !nextTopic()) celebrate();
  toast(t.title ? (ms >= 1000 ? shortTime(ms)+" logged · " : "")+"Topic complete!" : "Break over. Ready when you are.");
}
function renderFocus() {
  const active = state.timer, rest = active?.title === null, next = nextTopic();
  const title = active ? active.title : next?.title;
  const position = state.session.indexOf(title)+1;
  $("phase").textContent = rest ? "Recovery" : title ? "Topic "+position+" of "+state.session.length : "Trailhead";
  $("current").textContent = rest ? "Take a breather" : title || (state.session.length ? "Session complete" : "Ready to plan?");
  $("finish").hidden = $("reset").hidden = !active;
  $("finish").title = rest ? "End break" : "Finish topic early";
  $("finish").setAttribute("aria-label",$("finish").title);
  $("break").hidden = !!active;
  $("stop").hidden = !active || rest;
  $("time").hidden = $("progress").hidden = !active && !next;
  const label = active ? (isRunning() ? "Pause" : "Resume") : next ? "Start focus" : remaining().length ? "New session" : "Add topic";
  $("toggle").replaceChildren(svg(isRunning() ? "pause" : active || next ? "play" : "plus"), label);
  $("liveDot").hidden = !isRunning();
  tick();
}
function tick() {
  const now = new Date();
  if (cachedDay !== dayKey(now)) return render();
  const timer = state.timer;
  if (!timer && view !== "focus") return;
  const length = timer?.length || (nextTopic()?.duration || 0)*60000;
  const ms = timer ? elapsed(timer,now.getTime()) : 0;
  if (timer && ms >= length) return complete(timer);
  const sec = Math.ceil((length-ms)/1000);
  const stamp = [Math.floor(sec/60),sec%60].map(n => String(n).padStart(2,"0")).join(":");
  if ($("time").textContent !== stamp) $("time").textContent = stamp;
  $("progress").value = ms/(length||1);
  if (timer) document.title = stamp+" · "+(timer.title || "Break")+" | Trailhead";
}

// Focus history
function renderStats(now) {
  const {days,streak,today,week} = stats(state.log,now);
  $("streak").querySelector("span").textContent = streak+" day"+(streak === 1 ? "" : "s");
  const activeDays = days.filter(d=>d.ms).length;
  $("metrics").replaceChildren(...[
    ["target","Today",shortTime(today),Math.floor(today/(state.goal*60000)*100)+"% of "+state.goal+" min goal"],
    ["clock","Last 7 days",shortTime(week),activeDays+" active day"+(activeDays === 1 ? "" : "s")],
    ["flame","Current streak",streak+(streak===1?" day":" days"),"Consecutive study days"]
  ].map(([icon,label,value,detail]) => {
    const metric = line("div","","panel metric");
    const title = line("span",label);
    title.prepend(svg(icon));
    metric.append(title,line("strong",value),line("small",detail));
    return metric;
  }));
  const max = Math.max(60000,...days.map(d => d.ms));
  $("week").replaceChildren(...days.reverse().map(d => {
    const bar = line("div","","bar");
    bar.style.height = (d.ms*100/max)+"%";
    const track = line("div","","track");
    track.append(bar);
    const col = line("div","","col");
    col.title = d.date.toDateString()+" · "+shortTime(d.ms);
    col.append(line("small",shortTime(d.ms).replace(" min","m").replace(" sec","s")),track,
      line("small",d.date.toLocaleDateString("en-US",{weekday:"short"})));
    return col;
  }));
  if (!state.log.length) $("history").replaceChildren(line("p","Finish a timed topic to start your study log.","empty"));
  else showLog(10);
}
function showLog(count) {
  const rows = state.log.slice(0,count).map(entry => {
    const row = line("div","","log-entry");
    const date = new Date(entry.end).toLocaleString(undefined,{month:"short", day:"numeric",hour:"numeric",minute:"2-digit"});
    const text = line("span",entry.title);
    text.append(line("small",date));
    row.append(text,line("span",shortTime(entry.ms)));
    return row;
  });
  if (count < state.log.length) {
    const more = line("button","Load more","link");
    more.onclick = () => showLog(count+20);
    rows.push(more);
  }
  $("history").replaceChildren(...rows);
}

// Settings and backup
$("preferences").onsubmit = e => {
  e.preventDefault();
  try { state.goal = minutes($("goal").value,720); }
  catch (err) { $("preferences").querySelector(".error").textContent = err.message; return; }
  state.name = $("name").value.trim().slice(0,20);
  state.chime = $("chime").checked;
  state.motion = $("motion").checked;
  $("settings").close();
  update();
  toast("Settings saved");
};
$("export").onclick = () => {
  try {
    const data = {...state};
    if (data.timer) data.timer = {...data.timer,elapsed:elapsed(data.timer,Date.now()),start:null};
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));
    const a = line("a");
    a.href = url;
    a.download = "trailhead-"+dayKey(new Date())+".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  } catch { $("fileError").textContent = "Couldn’t create the backup in this browser."; }
};
$("import").onclick = () => $("file").click();
$("file").onchange = async () => {
  const file = $("file").files[0];
  if (!file) return;
  $("file").value = "";
  $("fileError").textContent = "";
  try {
    if (file.size > 2000000) throw Error();
    const data = restore(await file.text());
    if (!$("settings").open) return;
    ask("Replace local data?", "This backup contains "+topicWord(data.tasks.length)+" and "+data.log.length+
      " log entries. Importing replaces your current topics, timer, history and settings.", "Import",() => {
      state = data;
      blocked = false;
      closeDialogs();
      resetFilters();
      update();
      toast("Backup imported");
    });
  } catch { $("fileError").textContent = "Choose a valid Trailhead JSON backup under 2 MB."; }
};

// Independent ambience controls
const tracks = [["rain","Soft rain"],["wind","Pine wind"],["waves","Lakeshore"],["flame","Campfire"]];
tracks.forEach(([kind,name]) => {
  const row = line("div","","mix-row");
  const slider = line("input");
  slider.type = "range";
  slider.value = 0;
  slider.setAttribute("aria-label",name+" volume");
  const toggle = button(kind,name,() => adjust(slider.valueAsNumber ? 0 : 38),"sound-btn");
  toggle.append(name);
  toggle.setAttribute("aria-pressed","false");
  function adjust(volume) {
    try {
      sound.set(kind,volume);
      slider.value = volume;
      toggle.setAttribute("aria-pressed",volume > 0);
      const playing = all("#mix input").some(s => s.valueAsNumber);
      all(".sounds").forEach(b => {
        b.classList.toggle("playing",playing);
        b.firstChild.replaceWith(svg(playing ? "sound" : "headphones"));
      });
    } catch {
      slider.value = 0;
      $("soundboard").querySelector(".error").textContent = "Sound unavailable. Check browser audio permissions.";
    }
  }
  slider.oninput = () => adjust(slider.valueAsNumber);
  row.append(toggle,slider);
  $("mix").append(row);
});
$("mute").onclick = () => all("#mix input").forEach(slider => {slider.value=0;slider.oninput();});

function celebrate() {
  if (!state.motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i=0; i<60; i++) {
    const bit = line("span","","confetti");
    bit.style.background = colors[i%colors.length];
    bit.style.left = Math.random()*100+"vw";
    bit.style.animationDelay = Math.random()*.45+"s";
    bit.style.animationDuration = (1.2+Math.random()*1.4)+"s";
    document.body.append(bit);
    setTimeout(() => bit.remove(),3300);
  }
}
function render() {
  const today = new Date();
  cachedDay = dayKey(today);
  document.body.classList.toggle("still",!state.motion);
  document.title = "Trailhead · "+view[0].toUpperCase()+view.slice(1);
  $("date").textContent = today.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
  const hour = today.getHours();
  const period = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  $("greeting").textContent = state.name ? "Good "+period+", "+state.name : "Ready to focus?";
  renderBank();
  renderSession();
  if ($("arrange").open) arrange();
  renderStats(today);
  renderFocus();
}
function route() {
  const hash = location.hash.slice(1);
  const dest = ["planner","focus","insights"].includes(hash) ? hash : "planner";
  if (view !== dest) {
    closeDialogs();
    view = dest;
    for (const a of all("nav a")) {
      const id = a.hash.slice(1);
      $(id).hidden = id !== view;
      if (id === view) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
    window.scrollTo(0,0);
  }
  render();
}
$("streak").onclick = () => go("insights");
for (const sky of all(".sky")) {
  for (let i=0;i<23;i++) {
    const star = line("i");
    star.style.left = 3+Math.random()*94+"%";
    star.style.top = Math.random()*42+"%";
    star.style.animationDelay = -Math.random()*6+"s";
    sky.append(star);
  }
}
load();
route();
window.addEventListener("hashchange",route);
document.addEventListener("visibilitychange", tick);
setInterval(tick,250);
