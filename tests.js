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

const priorityTopics = [
  task("Revision", 10, [], 0),
  task("Exam", 9, [], 2),
  task("Recap", 4, [], 1),
  task("Notes", 5, [], 1)
];
check(plan(priorityTopics,10,1)[0].title === "Exam","high priority beats a longer low-priority topic");
check(plan(priorityTopics,10,2).length === 2,"most topics");
check(plan(priorityTopics,10)[0].title === "Revision","best fit");
check(trace(solve(priorityTopics,10,0).slots[9],0)[0].title === "Exam","first equal combination wins");
check(rejects(() => task("bad",10,[],5)), "invalid priority");
check(rejects(() => task("bad",10,[],1,"missing")), "invalid icon");
check(rejects(() => task("full",10,Array(50).fill(topics[0]))),"topic limit");

// Compare every solver mode to exhaustive enumeration on a small bank.
const bank = [11,7,3,4,6,8,5,9].map((d,i) => task("T"+i,d,[],i%3));
bank[2].done = true;
const subsets = [[]];
for (const t of bank) if (!t.done) subsets.push(...subsets.map(group => [...group,t]));
for (const mode of [0,1,2]) {
  function score(group) {
    const high = group.filter(t => t.priority === 2).length;
    const medium = group.filter(t => t.priority === 1).length;
    const weight = mode === 1 ? high*100+medium : mode === 2 ? group.length : 0;
    return weight*1000 + total(group);
  }
  for (let b=1; b<=60; b++) {
    const selected = plan(bank,b,mode);
    const best = Math.max(...subsets.filter(s => total(s)<=b).map(score));
    check(score(selected)===best && new Set(selected).size===selected.length &&
      !selected.some(t => t.done) && total(selected)<=b, "optimal mode "+mode+" at "+b);
  }
}
const timer = newTimer("Exam", 1);
timer.start = 10000;
check(elapsed(timer, 12000) === 2000, "elapsed while running");
check(elapsed(timer, 5000) === 0, "clock moving backwards");
check(elapsed(timer, 100000) === 60000, "timer capped after suspended tab");
timer.start = null;
timer.elapsed = 2000;
check(elapsed(timer, 80000) === 2000, "pause");
timer.start = 80000;
check(elapsed(timer, 81000) === 3000, "resume");
const old = {tasks:[{title:"Topic",duration:1,done:false}],session:["Topic"],budget:1};
const migrated = restore(JSON.stringify(old));
check(migrated.tasks[0].priority===1 && migrated.log.length===0, "migrate original save");
check(rejects(() => restore(JSON.stringify({...old, timer}))), "timer must match topic");
check(rejects(() => restore(JSON.stringify({...old, log:[{title:"Test",ms:-1,end:0}]}))), "reject corrupt log");
check(rejects(() => restore(JSON.stringify({...old, session:["Topic","Topic"]}))), "duplicate session item");
check(rejects(() => restore(JSON.stringify({...old, mode:4}))), "invalid mode");
const day = new Date(2026,0,1,10);
const log = [0,1,2,6,7].map(n => ({title:"Test",end:new Date(2026,0,1-n,9).getTime(),ms:60000}));
const summary = stats(log,day);
check(summary.today === 60000 && summary.week === 240000,"seven days across year boundary");
check(summary.streak === 3,"gap stops streak");
check(stats(log.slice(1),day).streak === 2,"streak still active until end of today");
check(stats([],day).streak === 0,"empty history");
results.textContent = "PASS " + passed + " checks";
