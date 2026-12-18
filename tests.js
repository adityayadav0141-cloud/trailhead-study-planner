"use strict";
let passed = 0;
const results = document.getElementById("results");
function check(condition, label) {
  if (!condition) {
    results.textContent = "FAIL " + label;
    throw Error(label);
  }
  passed++;
}
function rejects(fn) {
  try { fn(); } catch { return true; }
  return false;
}
for (const bad of ["", "0", -1, " 2", 1.2, "2e1", "abc", 241, null, true, [1]])
  check(rejects(() => minutes(bad)), "duration " + bad);
check(minutes("240") === 240, "upper bound");
for (const name of ["  ", null, "x".repeat(61), 3])
  check(rejects(() => task(name, 2, [])), "invalid title");
const topics = [8,6,4].map(n => task("Topic " + n,n,[]));
check(rejects(() => task(" topic  8 ",5,topics)), "duplicate");
check(plan(topics,10).map(t => t.duration).join() === "6,4", "optimal subset");
check(plan(topics,3).length === 0, "nothing fits");
check(plan([],30).length === 0, "empty");
check(plan([topics[2]],8).length === 1, "no repeat");
topics[1].done = true;
check(plan(topics,10)[0] === topics[0], "skip completed");
const saved = {tasks:topics, session:["Topic 8"],budget:10};
check(restore(JSON.stringify(saved)).tasks[1].done, "restore");
check(rejects(() => restore("{")), "invalid JSON");
check(rejects(() => restore(JSON.stringify({...saved,budget:1}))), "over budget");
results.textContent = "PASS " + passed + " checks";
