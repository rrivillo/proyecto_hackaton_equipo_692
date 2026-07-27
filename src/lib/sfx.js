// Sound effects for Garden Restorer, powered by jsfxr.
// Sounds are generated procedurally (8-bit style) and cached at first use.
// AudioContext / HTMLAudio only works after a user gesture, so we lazy-init
// the first time playSound() is called (which is always inside a click/drag).

import { sfxr } from 'jsfxr';

const MUTE_KEY = 'garden-restorer-muted';

// Each entry is a jsfxr synth definition. Definitions were tuned for the
// garden theme: softer sines/triangles for pleasant events, sawtooth/noise
// for breaks and losses. Values follow the jsfxr param schema.
//
// wave_type: 0=square 1=sawtooth 2=sine 3=noise
const PRESETS = {
  // A tiny "tick" when swapping two tiles
  swap: {
    oldParams: true, wave_type: 0,
    p_env_attack: 0, p_env_sustain: 0.03, p_env_punch: 0, p_env_decay: 0.08,
    p_base_freq: 0.42, p_freq_limit: 0, p_freq_ramp: 0, p_freq_dramp: 0,
    p_vib_strength: 0, p_vib_speed: 0, p_arp_mod: 0, p_arp_speed: 0,
    p_duty: 0.5, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.18, sample_rate: 44100, sample_size: 8,
  },

  // 3-in-a-row: cheerful pickup chime
  match: {
    oldParams: true, wave_type: 2,
    p_env_attack: 0, p_env_sustain: 0.06, p_env_punch: 0.28, p_env_decay: 0.28,
    p_base_freq: 0.52, p_freq_limit: 0, p_freq_ramp: 0.28, p_freq_dramp: 0,
    p_vib_strength: 0, p_vib_speed: 0, p_arp_mod: 0, p_arp_speed: 0,
    p_duty: 0, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.22, sample_rate: 44100, sample_size: 8,
  },

  // 4-in-a-row special "best match" bonus
  bestMatch: {
    oldParams: true, wave_type: 2,
    p_env_attack: 0, p_env_sustain: 0.14, p_env_punch: 0.4, p_env_decay: 0.42,
    p_base_freq: 0.44, p_freq_limit: 0, p_freq_ramp: 0.34, p_freq_dramp: 0,
    p_vib_strength: 0.18, p_vib_speed: 0.5, p_arp_mod: 0.55, p_arp_speed: 0.62,
    p_duty: 0, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.28, sample_rate: 44100, sample_size: 8,
  },

  // Rising arpeggio for cascades / combos (base pitch scaled by chain)
  combo: {
    oldParams: true, wave_type: 0,
    p_env_attack: 0, p_env_sustain: 0.12, p_env_punch: 0.35, p_env_decay: 0.32,
    p_base_freq: 0.48, p_freq_limit: 0, p_freq_ramp: 0.22, p_freq_dramp: 0,
    p_vib_strength: 0, p_vib_speed: 0, p_arp_mod: 0.5, p_arp_speed: 0.55,
    p_duty: 0.4, p_duty_ramp: 0,
    p_repeat_speed: 0.55, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.26, sample_rate: 44100, sample_size: 8,
  },

  // XP floating text - a light blip
  xp: {
    oldParams: true, wave_type: 2,
    p_env_attack: 0, p_env_sustain: 0.04, p_env_punch: 0.1, p_env_decay: 0.18,
    p_base_freq: 0.62, p_freq_limit: 0, p_freq_ramp: 0.18, p_freq_dramp: 0,
    p_vib_strength: 0, p_vib_speed: 0, p_arp_mod: 0, p_arp_speed: 0,
    p_duty: 0, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.14, sample_rate: 44100, sample_size: 8,
  },

  // Player level-up fanfare
  levelUp: {
    oldParams: true, wave_type: 1,
    p_env_attack: 0, p_env_sustain: 0.22, p_env_punch: 0.45, p_env_decay: 0.55,
    p_base_freq: 0.36, p_freq_limit: 0, p_freq_ramp: 0.42, p_freq_dramp: 0,
    p_vib_strength: 0.22, p_vib_speed: 0.5, p_arp_mod: 0.58, p_arp_speed: 0.5,
    p_duty: 0.3, p_duty_ramp: 0,
    p_repeat_speed: 0.5, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.32, sample_rate: 44100, sample_size: 8,
  },

  // Vine cleared - short, leafy rustle (noise)
  vineBreak: {
    oldParams: true, wave_type: 3,
    p_env_attack: 0, p_env_sustain: 0.08, p_env_punch: 0.2, p_env_decay: 0.22,
    p_base_freq: 0.32, p_freq_limit: 0, p_freq_ramp: -0.12, p_freq_dramp: 0,
    p_vib_strength: 0, p_vib_speed: 0, p_arp_mod: 0, p_arp_speed: 0,
    p_duty: 0, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 0.65, p_lpf_ramp: 0, p_lpf_resonance: 0.2,
    p_hpf_freq: 0.05, p_hpf_ramp: 0,
    sound_vol: 0.22, sample_rate: 44100, sample_size: 8,
  },

  // Stone hit but not destroyed - dull thud
  stoneHit: {
    oldParams: true, wave_type: 3,
    p_env_attack: 0, p_env_sustain: 0.05, p_env_punch: 0.15, p_env_decay: 0.14,
    p_base_freq: 0.18, p_freq_limit: 0, p_freq_ramp: -0.2, p_freq_dramp: 0,
    p_vib_strength: 0, p_vib_speed: 0, p_arp_mod: 0, p_arp_speed: 0,
    p_duty: 0, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 0.45, p_lpf_ramp: 0, p_lpf_resonance: 0.3,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.24, sample_rate: 44100, sample_size: 8,
  },

  // Stone destroyed - louder crumble
  stoneBreak: {
    oldParams: true, wave_type: 3,
    p_env_attack: 0, p_env_sustain: 0.12, p_env_punch: 0.42, p_env_decay: 0.4,
    p_base_freq: 0.25, p_freq_limit: 0, p_freq_ramp: -0.2, p_freq_dramp: 0,
    p_vib_strength: 0, p_vib_speed: 0, p_arp_mod: 0, p_arp_speed: 0,
    p_duty: 0, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 0.55, p_lpf_ramp: 0, p_lpf_resonance: 0.25,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.3, sample_rate: 44100, sample_size: 8,
  },

  // Hint chime
  hint: {
    oldParams: true, wave_type: 2,
    p_env_attack: 0.02, p_env_sustain: 0.08, p_env_punch: 0.15, p_env_decay: 0.22,
    p_base_freq: 0.72, p_freq_limit: 0, p_freq_ramp: 0.06, p_freq_dramp: 0,
    p_vib_strength: 0.18, p_vib_speed: 0.4, p_arp_mod: 0, p_arp_speed: 0,
    p_duty: 0, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.12, sample_rate: 44100, sample_size: 8,
  },

  // Level complete - triumphant arpeggio
  levelComplete: {
    oldParams: true, wave_type: 1,
    p_env_attack: 0, p_env_sustain: 0.28, p_env_punch: 0.5, p_env_decay: 0.62,
    p_base_freq: 0.42, p_freq_limit: 0, p_freq_ramp: 0.28, p_freq_dramp: 0,
    p_vib_strength: 0.2, p_vib_speed: 0.5, p_arp_mod: 0.62, p_arp_speed: 0.48,
    p_duty: 0.3, p_duty_ramp: 0,
    p_repeat_speed: 0.5, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.32, sample_rate: 44100, sample_size: 8,
  },

  // Whole game victory - longer and richer
  victory: {
    oldParams: true, wave_type: 1,
    p_env_attack: 0, p_env_sustain: 0.42, p_env_punch: 0.55, p_env_decay: 0.9,
    p_base_freq: 0.38, p_freq_limit: 0, p_freq_ramp: 0.34, p_freq_dramp: 0,
    p_vib_strength: 0.28, p_vib_speed: 0.55, p_arp_mod: 0.65, p_arp_speed: 0.42,
    p_duty: 0.3, p_duty_ramp: 0,
    p_repeat_speed: 0.55, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.35, sample_rate: 44100, sample_size: 8,
  },

  // Failed level - descending sad tone
  lose: {
    oldParams: true, wave_type: 1,
    p_env_attack: 0, p_env_sustain: 0.3, p_env_punch: 0.3, p_env_decay: 0.6,
    p_base_freq: 0.32, p_freq_limit: 0, p_freq_ramp: -0.32, p_freq_dramp: 0,
    p_vib_strength: 0.15, p_vib_speed: 0.3, p_arp_mod: 0, p_arp_speed: 0,
    p_duty: 0.5, p_duty_ramp: 0,
    p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
    p_lpf_freq: 0.8, p_lpf_ramp: 0, p_lpf_resonance: 0,
    p_hpf_freq: 0, p_hpf_ramp: 0,
    sound_vol: 0.28, sample_rate: 44100, sample_size: 8,
  },
};

// Cache: name -> jsfxr toAudio object (has .play())
const audioCache = {};
let muted = false;
let initialized = false;

function ensureInit() {
  if (initialized || typeof window === 'undefined') return;
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch { /* ignore */ }
  initialized = true;
}

function getAudio(name) {
  if (audioCache[name]) return audioCache[name];
  const def = PRESETS[name];
  if (!def) return null;
  try {
    audioCache[name] = sfxr.toAudio(def);
  } catch (e) {
    console.warn('[sfx] failed to build sound', name, e);
    return null;
  }
  return audioCache[name];
}

// Build a one-off audio node with tweaked params (used for combo pitch scaling).
function playOneOff(baseName, overrides) {
  const base = PRESETS[baseName];
  if (!base) return;
  const def = { ...base, ...overrides };
  try {
    sfxr.toAudio(def).play();
  } catch (e) {
    // Silent on failure - audio is never critical to gameplay
  }
}

export function playSound(name) {
  ensureInit();
  if (muted || typeof window === 'undefined') return;

  // Combo scales pitch upward with chain length: name="combo:N"
  if (name.startsWith('combo:')) {
    const chain = Math.max(2, Math.min(8, parseInt(name.split(':')[1], 10) || 2));
    const bump = (chain - 2) * 0.06;
    playOneOff('combo', { p_base_freq: Math.min(0.9, 0.48 + bump) });
    return;
  }

  const audio = getAudio(name);
  if (!audio) return;
  try {
    audio.play();
  } catch {
    // Some browsers throw if audio isn't ready yet; ignore.
  }
}

export function isMuted() {
  ensureInit();
  return muted;
}

export function toggleMute() {
  ensureInit();
  muted = !muted;
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch { /* ignore */ }
  return muted;
}
