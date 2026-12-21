"use strict";

const paths = {
  grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  timer:"M9 2h6M12 2v3M19 7l1.5-1.5M20.5 13.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM12 13.5l3-4",
  bars:"M5 20v-8M12 20V4M19 20V9",
  flame:"M12 22c-5 0-8-4-8-8 0-3 2-6 4-7 0 3 1 4 2 4 3-3 3-7 2-10 4 2 8 8 8 13 0 5-4 8-8 8Z",
  settings:"M9 4l1-2h4l1 2 2 1 2.5-.2 2 3.5L20 11v2l1.5 2.7-2 3.5L17 19l-2 1-1 2h-4l-1-2-2-1-2.5.2-2-3.5L4 13v-2L2.5 8.3l2-3.5L7 5z M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0",
  calendar:"M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4M16 3v4",
  play:"M6 4q0-2 2-1l13 8q1.6 1 0 2L8 21q-2 1-2-1Z",
  pause:"M6 4h4v16H6zM15 4h4v16h-4z",
  headphones:"M3 16v-4a9 9 0 0 1 18 0v4M3 14q0-2 2-2h3v9H6q-3 0-3-3ZM21 14q0-2-2-2h-3v9h2q3 0 3-3Z",
  plus:"M5 12h14M12 5v14", close:"M6 6l12 12M6 18 18 6",
  search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  sort:"M4 7l4-4 4 4M8 3v17M20 17l-4 4-4-4M16 21V4",
  clock:"M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 6.5V12l3 2",
  down:"M6 9l6 6 6-6", up:"M6 15l6-6 6 6", left:"M20 12H4m6-6-6 6 6 6",
  spark:"M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6M16 5h6M4 3v3M2.5 4.5h3",
  list:"M4 5h6m4 0h6M4 12h10m4 0h2M4 19h3m4 0h9M10 3v4M14 10v4M8 17v4",
  repeat:"M4 5v6h6M4 11a8 8 0 1 1 2 7",
  check:"M4 12l5 5L20 6",
  coffee:"M3 9h14v6q0 6-7 6t-7-6zM17 10q5-1 5 3t-5 3M6 3v2m4-2v2m4-2v2",
  target:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  history:"M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l4 2",
  saved:"M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13 0 5 5 0 0 1 0 10M8 15l3 3 5-6",
  help:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17h.1",
  mute:"M4 9h4l5-5v16l-5-5H4zM17 10l5 5m-5 0 5-5",
  download:"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  upload:"M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4",
  code:"M7 6 1 12l6 6M17 6l6 6-6 6M14 4l-4 16",
  database:"M20 6a8 3 0 1 1-16 0 8 3 0 1 1 16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  graph:"M4 12l6-6m4 0 6 6M6 15l5 4m3 0 5-4M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M7 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0M23 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0M15 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  chart:"M3 3v17h18M7 15l5-6 4 3 5-7",
  braces:"M9 3Q6 3 6 6v3q0 3-4 3 4 0 4 3v3q0 3 3 3M15 3q3 0 3 3v3q0 3 4 3-4 0-4 3v3q0 3-3 3",
  book:"M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  math:"M2 12h3l4 8L14 4h8M15 11l6 6m0-6-6 6",
  atom:"M12 12h.2M9 15Q-2 4 4 3C12 1 26 19 20 21Q16 22 9 15ZM15 15Q26 4 20 3C12 1-2 19 4 21Q8 22 15 15Z",
  edit:"M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4",
  trash:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  more:"M4 12h.1M12 12h.1M20 12h.1",
  rain:"M6 14a4 4 0 1 1 0-8 6 6 0 0 1 12 1 4 4 0 0 1 0 7M9 13l-2 5m7-5-2 5m5 0-1 3M5 21h.1",
  wind:"M3 8h8a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3",
  waves:"M2 6q3-3 6 0t6 0 7 0M2 12q3-3 6 0t6 0 7 0M2 18q3-3 6 0t6 0 7 0",
  sound:"M2 10v4m5-8v12m5-16v20m5-15v10m5-7v4"
};

function svg(name) {
  const ns = "http://www.w3.org/2000/svg";
  const node = document.createElementNS(ns,"svg");
  node.setAttribute("viewBox","0 0 24 24");
  node.setAttribute("aria-hidden","true");
  node.setAttribute("class","ico " + name);
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d",paths[name]);
  node.append(path);
  return node;
}
document.querySelectorAll("[data-icon]").forEach(i => i.replaceWith(svg(i.dataset.icon)));
