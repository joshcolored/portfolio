import { useCallback, useEffect, useRef, useState } from "react";

const SOUND_PREFERENCE = "portfolio-interface-sounds";
const SOUND_TARGETS = 'button:not(:disabled):not([aria-disabled="true"]), a[href]:not([aria-disabled="true"])';
const HOVER_DURATION = 0.12;

const soundTarget = (target) => target instanceof Element ? target.closest(SOUND_TARGETS) : null;

const readPreference = () => {
  try {
    return localStorage.getItem(SOUND_PREFERENCE) !== "off";
  } catch {
    return true;
  }
};

const playClick = (context) => {
  const start = context.currentTime;
  const oscillator = context.createOscillator();
  const volume = context.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(540, start);
  oscillator.frequency.exponentialRampToValueAtTime(185, start + 0.042);
  volume.gain.setValueAtTime(0.001, start);
  volume.gain.exponentialRampToValueAtTime(0.065, start + 0.004);
  volume.gain.exponentialRampToValueAtTime(0.001, start + 0.05);
  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.05);
};

const makeNoise = (context) => {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * HOVER_DURATION), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }
  return buffer;
};

const playHover = (context, noise) => {
  const start = context.currentTime;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();

  source.buffer = noise;
  filter.type = "bandpass";
  filter.Q.value = 0.7;
  filter.frequency.setValueAtTime(650, start);
  filter.frequency.exponentialRampToValueAtTime(1800, start + HOVER_DURATION);
  volume.gain.setValueAtTime(0.001, start);
  volume.gain.exponentialRampToValueAtTime(0.09, start + 0.038);
  volume.gain.exponentialRampToValueAtTime(0.001, start + HOVER_DURATION);
  source.connect(filter);
  filter.connect(volume);
  volume.connect(context.destination);
  source.start(start);
};

const useInterfaceSounds = () => {
  const [soundsEnabled, setSoundsEnabled] = useState(readPreference);
  const contextRef = useRef(null);
  const noiseRef = useRef(null);
  const lastHover = useRef(-Infinity);

  const unlockAudio = () => {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;

    try {
      const context = (contextRef.current ??= new AudioContext());
      if (context.state !== "running") context.resume().catch(() => {});
      return context;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (!soundsEnabled) return;

    const handleClick = (event) => {
      if (!event.isTrusted) return;
      const context = unlockAudio();
      if (context && soundTarget(event.target)) playClick(context);
    };

    const handlePointerOver = (event) => {
      const context = contextRef.current;
      if (event.pointerType !== "mouse" || context?.state !== "running") return;

      const target = soundTarget(event.target);
      if (!target || (event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) return;
      if (context.currentTime - lastHover.current < HOVER_DURATION) return;

      lastHover.current = context.currentTime;
      playHover(context, (noiseRef.current ??= makeNoise(context)));
    };

    document.addEventListener("click", handleClick, true);
    document.addEventListener("pointerover", handlePointerOver);
    return () => {
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("pointerover", handlePointerOver);
    };
  }, [soundsEnabled]);

  useEffect(() => () => {
    const context = contextRef.current;
    if (context) context.close().catch(() => {});
    contextRef.current = null;
    noiseRef.current = null;
  }, []);

  const toggleSounds = () => {
    const next = !soundsEnabled;
    setSoundsEnabled(next);
    try {
      localStorage.setItem(SOUND_PREFERENCE, next ? "on" : "off");
    } catch {
      // The change still applies for the current page when storage is unavailable.
    }

    if (next) {
      const context = unlockAudio();
      if (context) playClick(context);
    }
  };

  const playNotes = useCallback((...frequencies) => {
    const context = contextRef.current;
    if (!soundsEnabled || context?.state !== "running") return;
    frequencies.forEach((frequency, index) => {
      const start = context.currentTime + index * 0.075;
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.type = "square";
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0.018, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.095);
      tone.connect(gain);
      gain.connect(context.destination);
      tone.start(start);
      tone.stop(start + 0.1);
    });
  }, [soundsEnabled]);

  return { soundsEnabled, toggleSounds, playNotes };
};

export default useInterfaceSounds;
