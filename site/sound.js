// A tiny music box and distant fireworks, synthesized locally on the first gesture.
const sound = (() => {
  const button = document.querySelector('.sound');
  const Engine = window.AudioContext || window.webkitAudioContext;
  let audio, master, grain, muted = false;
  if (!Engine) button.hidden = true;
  function unlock() {
    if (!Engine || muted) return;
    if (!audio) {
      audio = new Engine();
      master = audio.createGain();
      master.gain.value = .4;
      master.connect(audio.destination);
      grain = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const samples = grain.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (audio.state !== 'running') audio.resume().catch(() => {});
  }
  function play(source, duration, level, filter) {
    const t = audio.currentTime, gain = audio.createGain();
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(level,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    if (filter) {source.connect(filter);filter.connect(gain)} else source.connect(gain);
    gain.connect(master);
    source.onended = () => {source.disconnect();gain.disconnect();if(filter)filter.disconnect()};
    source.start(t); source.stop(t+duration);
  }
  function audible() {return audio && !muted && !document.hidden && audio.state==='running'}
  function note(hz, end, duration, level) {
    if (!audible()) return;
    const oscillator = audio.createOscillator();
    oscillator.frequency.setValueAtTime(hz,audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(end,audio.currentTime+duration);
    play(oscillator,duration,level);
  }
  function noise(hz, duration, level) {
    if (!audible()) return;
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
    source.buffer = grain; filter.type='lowpass';filter.frequency.value=hz;
    play(source,duration,level,filter);
  }
  button.onclick = () => {
    muted = !muted;
    button.textContent = muted?'声音 · 关':'声音 · 开';
    button.setAttribute('aria-pressed',String(!muted));
    if (!muted) unlock();
    if(audio)master.gain.setTargetAtTime(muted?0:.4,audio.currentTime,.012);
  };
  const chimes=[[.205,523.25],[.277,659.25],[.345,783.99]];
  function cue(before,now) {
    if(now-before>.10)return;
    for(const [at,hz] of chimes)if(before<at && now>=at)note(hz,hz,.83,.11);
    if(reduced)return;
    for(const [i,shell] of shells.entries()){
      const burst=shell.start+.19*shell.duration;
      if(i%4===0 && before<shell.start && now>=shell.start)note(420,880,.32,.037);
      if(before<burst && now>=burst){noise(1000+i%3*450,.45,.13);note(115,49,.31,.09)}
      if(i%3===0 && before<burst+.013 && now>=burst+.013)noise(3100,.12,.065);
    }
  }
  return {unlock,cue,tick:()=>noise(2300,.045,.20)};
})();
