"use strict";

function minutes(value, max = 240) {
  if (!["number", "string"].includes(typeof value) ||
      !/^[1-9][0-9]{0,2}$/.test(String(value)) || Number(value) > max) {
    throw Error("Enter whole minutes from 1 to " + max + ".");
  }
  return Number(value);
}

function task(title, duration, tasks) {
  if (typeof title !== "string" || !title.trim() || title.length > 60)
    throw Error("Give your topic a name of 1–60 characters.");
  title = title.trim().replace(/\s+/g, " ");
  if (tasks.some(t => t.title.toLowerCase() === title.toLowerCase()))
    throw Error("That topic is already on your list.");
  if (tasks.length >= 50) throw Error("Remove a topic before adding more than 50.");
  return {title, duration: minutes(duration), done: false};
}

// Each slot stores one way to fill exactly that many minutes.
// Work backwards so the current topic cannot be used twice.
function plan(tasks, budget) {
  const slots = Array(minutes(budget) + 1);
  slots[0] = [];
  for (const t of tasks) {
    if (t.done) continue;
    for (let i = slots.length - 1; i >= t.duration; i--) {
      if (!slots[i] && slots[i - t.duration])
        slots[i] = [...slots[i - t.duration], t];
    }
  }
  return slots.reverse().find(Boolean);
}

function restore(raw) {
  const data = JSON.parse(raw);
  if (!data || !Array.isArray(data.tasks) || !Array.isArray(data.session))
    throw Error("Invalid saved list");
  const tasks = [];
  for (const row of data.tasks) {
    if (typeof row.done !== "boolean") throw Error("Invalid progress");
    tasks.push({...task(row.title, row.duration, tasks), done: row.done});
  }
  const budget = minutes(data.budget);
  const session = data.session;
  if (session.length > tasks.length || new Set(session).size !== session.length ||
      session.some(name => !tasks.some(t => t.title === name)) ||
      tasks.filter(t => session.includes(t.title)).reduce((n,t) => n+t.duration,0) > budget)
    throw Error("Invalid session");
  return {tasks, budget, session};
}
