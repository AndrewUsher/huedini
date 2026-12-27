import { Button } from "@/components/glass/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/glass/select";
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
      <Button
        variant="glass"
        type="button"
        disabled={disabled && !running}
        onClick={() => setRunning(!running)}
        className="h-11 cursor-pointer px-4 text-white disabled:cursor-default disabled:text-white/50"
      >
        {running ? "Pause slideshow" : "Start slideshow"}
      </Button>
      <Select value={String(seconds)} onValueChange={(value) => setSeconds(Number(value))}>
        <SelectTrigger
          aria-label="Slideshow interval"
          className="glass bg-[#141528]/85 hover:bg-[#141528]/90 data-[state=open]:bg-[#141528]/90 cursor-pointer data-[size=default]:h-11"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[5, 10, 30, 60].map((item) => (
            <SelectItem key={item} value={String(item)}>
              {item} seconds
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
