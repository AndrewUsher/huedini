import { useEffect, useEffectEvent, useState } from "react";

export function Slideshow({ onAdvance, disabled }: { onAdvance: () => void; disabled: boolean }) {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(5);
  const advance = useEffectEvent(onAdvance);

  useEffect(() => {
    if (!running) return;

    function pauseIfHidden() {
      if (document.hidden) setRunning(false);
    }
    document.addEventListener("visibilitychange", pauseIfHidden);
    return () => document.removeEventListener("visibilitychange", pauseIfHidden);
  }, [running]);

  useEffect(() => {
    if (!running || disabled) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) advance();
    }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [running, seconds, disabled]);

  return (
    <div className="mx-auto mt-2 flex flex-wrap justify-center gap-2">
      <button
        type="button"
        disabled={disabled && !running}
        onClick={() => setRunning(!running)}
        className="h-11 cursor-pointer rounded-xl bg-[#141528] px-4 text-white enabled:hover:bg-black disabled:cursor-default disabled:text-white/50"
      >
        {running ? "Pause slideshow" : "Start slideshow"}
      </button>
      <select
        aria-label="Slideshow interval"
        value={seconds}
        onChange={(event) => setSeconds(Number(event.target.value))}
        className="h-11 cursor-pointer rounded-xl bg-[#141528] px-3 text-white"
      >
        {[5, 10, 30, 60].map((interval) => (
          <option key={interval} value={interval}>
            {interval} seconds
          </option>
        ))}
      </select>
    </div>
  );
}
