"use strict";

const byId = id => document.getElementById(id);
const key = "trailhead.study.v1";
const examples = [["Binary search",20], ["SQL joins",15], ["Graph traversal",25],
                  ["Big O notation",10], ["Recursion",30]];
let state = {tasks: examples.map(([title,d]) => task(title,d,[])), budget:60,
             session: examples.slice(0,3).map(pair => pair[0])};
try {
  const raw = localStorage.getItem(key);
  if (raw !== null) state = restore(raw);
} catch {
  state = {tasks:[],session:[],budget:60};
  byId("storage").textContent = "Couldn’t load saved topics";
}
byId("budget").value = state.budget;

function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function update() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    byId("storage").textContent = "Saved locally";
  } catch {
    byId("storage").textContent = "Storage unavailable · changes are temporary";
  }
  render();
}

byId("add").onsubmit = event => {
  event.preventDefault();
  try {
    state.tasks.push(task(byId("title").value, byId("duration").value, state.tasks));
  } catch (error) {
    byId("taskError").textContent = error.message;
    return;
  }
  byId("taskError").textContent = "";
  event.target.reset();
  byId("title").focus();
  update();
};

byId("build").onsubmit = event => {
  event.preventDefault();
  try {
    state.budget = minutes(byId("budget").value);
  } catch (error) {
    byId("budgetError").textContent = error.message;
    return;
  }
  state.session = plan(state.tasks, state.budget).map(t => t.title);
  byId("budgetError").textContent = "";
  update();
};

function removeTopics(remove) {
  state.tasks = state.tasks.filter(t => !remove(t));
  state.session = state.session.filter(name => state.tasks.some(t => t.title === name));
  byId("taskError").textContent = "";
  update();
}

byId("clear").onclick = () => removeTopics(t => t.done);

function row(t, inSession, index) {
  const line = element("div", "", t.done ? "row done" : "row");
  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = t.done;
  check.setAttribute("aria-label", "Finished " + t.title);
  check.onchange = () => {
    t.done = check.checked;
    update();
    byId(inSession ? "session" : "bank").querySelectorAll("input")[index].focus();
  };
  line.append(check, element("span", t.title), element("small", t.duration + " min"));
  if (!inSession) {
    const remove = element("button", "×");
    remove.setAttribute("aria-label", "Remove " + t.title);
    remove.onclick = () => removeTopics(item => item === t);
    line.append(remove);
  }
  return line;
}

function render() {
  const {tasks, session, budget} = state;
  const selected = tasks.filter(t => session.includes(t.title));
  const total = selected.reduce((sum,t) => sum+t.duration,0);
  const done = selected.filter(t => t.done).length;
  byId("count").textContent = tasks.length;
  byId("clear").disabled = !tasks.some(t => t.done);
  byId("bank").replaceChildren(...tasks.map((t,i) => row(t,false,i)));
  if (!tasks.length) byId("bank").append(element("p","Add a topic and its estimated minutes to start."));
  byId("session").replaceChildren(...selected.map((t,i) => row(t,true,i)));
  const bar = element("progress","");
  bar.max = selected.length || 1;
  bar.value = done;
  bar.setAttribute("aria-label","Topics finished");
  byId("summary").replaceChildren(
    element("strong",total + " / " + budget + " min"),
    element("span",done + " of " + selected.length + " done"),bar);
  let hint = budget === total ? "Exact fit · All minutes planned" : (budget-total) + " min spare";
  if (!selected.length) {
    hint = !tasks.length ? "Your study plan will appear here." :
      tasks.every(t => t.done) ? "All topics finished!" :
      tasks.some(t => !t.done && t.duration <= budget) ? "Build a session to select topics." :
      "No topic fits yet. Try a longer session.";
  } else if (done === selected.length) hint = "Session complete! Take a break.";
  byId("hint").textContent = hint;
}
render();
