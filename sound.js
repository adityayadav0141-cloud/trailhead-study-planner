"use strict";

// Generate four independent stereo loops locally. Smooth the boundaries so
// looping doesn't add clicks. Only start audio after a user gesture.
const sound = (() => {
  const channels = new Map();
  let context;
  function wake() {
    try {
      context ||= new AudioContext();
      if (context.state !== "running") context.resume().catch(() => {});
      return context;
    } catch { return null; }
  }

  function loop(kind) {
    const rate = 24000;
    const buffer = context.createBuffer(2, rate*12, rate);
    for (let c=0; c<2; c++) {
      const samples = buffer.getChannelData(c);
      let low=0, mid=0, pop=0;
      for (let i=0; i<samples.length; i++) {
        const noise = Math.random()*2-1;
        const t = i/rate;
        low = low*.97 + noise*.03;
        mid = mid*.65 + noise*.35;
        pop = Math.random() < .00045 ? .65 : pop*.99;
        const sample = kind === "rain" ? mid*.19 + noise*.05 :
          kind === "wind" ? low*(.53 + .23*Math.sin(t*1.047 + c*.3)) :
          kind === "waves" ? (low*.7 + mid*.09)*(.6 + .4*Math.sin(t*Math.PI/3)) :
          low*.35 + noise*pop;
        samples[i] = sample * Math.min(1,i/500,(samples.length-i)/500);
      }
    }
    const source = context.createBufferSource();
    const volume = context.createGain();
    volume.gain.value = 0;
    source.buffer = buffer;
    source.loop = true;
    source.connect(volume).connect(context.destination);
    source.start();
    return {source,volume};
  }

  function set(kind, value) {
    if (!value && !channels.has(kind)) return;
    if (!wake()) throw Error("Audio is unavailable in this browser.");
    if (!channels.has(kind)) channels.set(kind,loop(kind));
    const {volume, source} = channels.get(kind);
    volume.gain.setTargetAtTime(value/100,context.currentTime,.05);
    if (!value) {
      source.stop(context.currentTime+.3);
      channels.delete(kind);
    }
  }

  function ring() {
    if (!context || context.state !== "running") return;
    [523.25,659.25,784].forEach((hz,i) => {
      const start = context.currentTime + i*.14;
      const osc = context.createOscillator(), env = context.createGain();
      osc.frequency.value = hz;
      env.gain.setValueAtTime(0,start);
      env.gain.linearRampToValueAtTime(.1,start+.02);
      env.gain.exponentialRampToValueAtTime(.0001,start+1.6);
      osc.connect(env).connect(context.destination);
      osc.start(start);
      osc.stop(start+1.7);
    });
  }
  return {set,wake,ring};
})();
