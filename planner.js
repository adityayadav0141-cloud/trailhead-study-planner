"use strict";

const icons = ["code", "database", "graph", "chart", "braces", "book", "math", "atom"];
const levels = ["Low", "Medium", "High"];
const modes = ["Best fit", "Priority first", "Most topics"];

function minutes(value, max = 240) {
  if (!["number", "string"].includes(typeof value) ||
      !/^[1-9][0-9]{0,2}$/.test(String(value)) || Number(value) > max) {
    throw Error("Enter whole minutes from 1 to " + max + ".");
  }
  return Number(value);
}

function task(title, duration, tasks, priority = 1, icon = icons[tasks.length % icons.length]) {
  if (typeof title !== "string" || !title.trim() || title.length > 60)
    throw Error("Give your topic a name of 1–60 characters.");
  title = title.trim().replace(/\s+/g, " ");
  if (tasks.some(t => t.title.toLowerCase() === title.toLowerCase()))
    throw Error("That topic is already on your list.");
  if (tasks.length >= 50) throw Error("Remove a topic before adding more than 50.");
  if (![0,1,2].includes(priority) || !icons.includes(icon)) throw Error("Choose an icon and priority.");
  return {title, duration: minutes(duration), done: false, priority, icon};
}

const total = tasks => tasks.reduce((n,t) => n + t.duration, 0);
const byPriority = (a,b) => b.priority - a.priority;

// Each slot holds the best score and a path to that exact duration.
// Walking backwards prevents one topic being used twice. A high topic
// beats up to 50 medium topics. Equal scores favor more minutes.
function solve(tasks, budget, mode = 0) {
  const slots = Array(minutes(budget) + 1);
  slots[0] = {score:0};
  for (const t of tasks) {
    if (t.done) continue;
    const value = mode === 1 ? [0, 1, 51][t.priority] : mode === 2 ? 1 : 0;
    for (let i = slots.length - 1; i >= t.duration; i--) {
      const prev = slots[i - t.duration];
      if (prev && (!slots[i] || prev.score + value > slots[i].score))
        slots[i] = {score:prev.score + value, prev, topic:t};
    }
  }
  let best = slots[0];
  for (const slot of slots) if (slot && slot.score >= best.score) best = slot;
  return {slots,best};
}

function trace(slot,mode) {
  const result = [];
  while (slot?.topic) {
    result.push(slot.topic);
    slot = slot.prev;
  }
  result.reverse();
  return mode === 1 ? result.sort(byPriority) : result;
}

function plan(tasks, budget, mode = 0) {
  return trace(solve(tasks,budget,mode).best,mode);
}

function newTimer(title, duration) {
  return {title, length:minutes(duration)*60000, elapsed:0, start:null};
}

function elapsed(timer, now) {
  const running = timer.start === null ? 0 : Math.max(0, now - timer.start);
  return Math.min(timer.length, timer.elapsed + running);
}

function dayKey(date) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()].join("-");
}

function recentDays(now, count) {
  return Array.from({length:count}, (_,i) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate()-i));
}

function stats(log, now) {
  const daily = new Map();
  for (const entry of log) {
    const key = dayKey(new Date(entry.end));
    daily.set(key,(daily.get(key) || 0) + entry.ms);
  }
  const days = recentDays(now, 7).map(date => ({date, ms:daily.get(dayKey(date)) || 0}));
  let streak = 0;
  const dates = recentDays(now, daily.size+1);
  for (const date of dates.slice(days[0].ms ? 0 : 1)) {
    if (!daily.has(dayKey(date))) break;
    streak++;
  }
  return {days, streak, today:days[0].ms, week:days.reduce((n,d) => n+d.ms,0)};
}

function defaults() {
  return {tasks:[], budget:60, session:[], mode:0, log:[], timer:null, name:"",
    goal:60, chime:true, motion:true};
}

// The first release stored just tasks, budget and session. Validate before
// replacing the in-memory state, including when importing a backup.
function restore(raw) {
  const data = JSON.parse(raw);
  if (!data || !Array.isArray(data.tasks) || !Array.isArray(data.session))
    throw Error("Invalid saved list");
  const tasks = [];
  for (const row of data.tasks) {
    if (typeof row.done !== "boolean") throw Error("Invalid progress");
    tasks.push({...task(row.title, row.duration, tasks, row.priority, row.icon), done:row.done});
  }
  const budget = minutes(data.budget);
  const {session, mode=0, name="", goal=60, motion=true, chime=true, log=[], timer=null} = data;
  if (session.length > tasks.length || new Set(session).size !== session.length ||
      session.some(title => !tasks.some(t => t.title === title)) ||
      total(tasks.filter(t => session.includes(t.title))) > budget) throw Error("Invalid session");
  if (![0,1,2].includes(mode) || typeof name !== "string" || name.length > 20 ||
      typeof motion !== "boolean" || typeof chime !== "boolean") throw Error("Invalid settings");
  if (!Array.isArray(log) || log.length > 2000 || log.some(e =>
      !e || typeof e.title !== "string" || !e.title.trim() || e.title.length > 60 ||
      !Number.isSafeInteger(e.ms) || e.ms <= 0 || e.ms > 14400000 ||
      !Number.isSafeInteger(e.end) || e.end < 0 || e.end > 8640000000000000))
    throw Error("Invalid history");
  if (timer !== null) {
    const topic = tasks.find(t => t.title === timer.title);
    const isBreak = timer.title === null;
    if ((!isBreak && (!topic || topic.done || !session.includes(timer.title))) ||
        timer.length !== (isBreak ? 5 : topic.duration)*60000 ||
        !Number.isSafeInteger(timer.elapsed) || timer.elapsed < 0 || timer.elapsed > timer.length ||
        (timer.start !== null && (!Number.isSafeInteger(timer.start) || timer.start < 0 ||
          timer.start > 8640000000000000 - timer.length))) throw Error("Invalid timer");
  }
  return {tasks, budget, session, mode, name:name.trim(), goal:minutes(goal,720),
    motion, chime, timer, log:log.map(({title,ms,end}) => ({title,ms,end}))};
}
