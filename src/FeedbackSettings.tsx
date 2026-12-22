import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Vibrate } from "lucide-react";

function preference(key: string) {
  try {
    return localStorage.getItem(key) !== "off";
  } catch {
    return true;
  }
}

function remember(key: string, enabled: boolean) {
  try {
    localStorage.setItem(key, enabled ? "on" : "off");
  } catch {
    // Private browsing can restrict storage. Keep this session's settings.
  }
}

// A short, softly damped tick generated locally after a visitor activates a control.
function tick(context: AudioContext, frequency: number) {
  const start = context.currentTime;
  const tone = context.createOscillator();
  const gain = context.createGain();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(frequency, start);
  tone.frequency.exponentialRampToValueAtTime(frequency * 0.48, start + 0.038);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.045, start + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.06);
  tone.connect(gain).connect(context.destination);
  tone.onended = () => {
    tone.disconnect();
    gain.disconnect();
  };
  tone.start(start);
  tone.stop(start + 0.065);
}

export function FeedbackSettings() {
  const [sound, setSound] = useState(() => preference("ashish.sound"));
  const [haptic, setHaptic] = useState(() => preference("ashish.vibration"));
  const audio = useRef<AudioContext | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const supportsSound = mounted && typeof window.AudioContext === "function";
  const supportsVibration = mounted && typeof navigator.vibrate === "function";
  useEffect(
    () => () => {
      void audio.current?.close();
      audio.current = null;
    },
    [],
  );
  useEffect(() => {
    // A single click covers touch, mouse and keyboard without duplicate pointer sounds.
    function activate(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const el = event.target.closest<HTMLElement>(
        "button:not(:disabled),a[href],summary",
      );
      if (!el || el.closest('[inert],[aria-disabled="true"]')) return;
      const setting = el.dataset.feedback;
      const arrow = el.closest(".switcher");
      const isSwitch = el.getAttribute("role") === "switch";
      if (arrow && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.animate?.(
          [
            { scale: "1" },
            { scale: ".91", offset: 0.3 },
            { scale: "1.035", offset: 0.76 },
            { scale: "1" },
          ],
          { duration: 170, easing: "ease-out" },
        );
      }
      if (supportsVibration && (setting === "vibration" ? !haptic : haptic)) {
        try {
          navigator.vibrate(arrow ? 14 : 10);
        } catch {
          /* Device policy can block haptics. */
        }
      }
      if (!supportsSound || !(setting === "sound" ? !sound : sound)) return;
      try {
        const context = (audio.current ??= new AudioContext({
          latencyHint: "interactive",
        }));
        if (context.state !== "running") void context.resume().catch(() => {});
        const frequency = arrow
          ? el === arrow.firstElementChild
            ? 640
            : 870
          : isSwitch
            ? el.getAttribute("aria-checked") === "true"
              ? 540
              : 920
            : 740;
        tick(context, frequency);
      } catch {
        /* Audio is optional in embedded or restricted browsers. */
      }
    }
    document.addEventListener("click", activate, true);
    return () => document.removeEventListener("click", activate, true);
  }, [sound, haptic, supportsSound, supportsVibration]);
  const Speaker = sound ? Volume2 : VolumeX;
  return (
    <>
      {supportsSound && (
        <button
          className="feedback-key"
          type="button"
          data-feedback="sound"
          aria-label="Sound effects"
          aria-pressed={sound}
          onClick={() => {
            remember("ashish.sound", !sound);
            setSound(!sound);
          }}
        >
          <Speaker size={17} aria-hidden />
          Sound effects <span>{sound ? "On" : "Off"}</span>
        </button>
      )}
      {supportsVibration && (
        <button
          className="feedback-key"
          type="button"
          data-feedback="vibration"
          aria-label="Vibration"
          aria-pressed={haptic}
          onClick={() => {
            remember("ashish.vibration", !haptic);
            setHaptic(!haptic);
          }}
        >
          <Vibrate size={17} aria-hidden />
          Vibration <span>{haptic ? "On" : "Off"}</span>
        </button>
      )}
    </>
  );
}
