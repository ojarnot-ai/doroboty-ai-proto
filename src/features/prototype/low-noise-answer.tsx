import { useId, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Low-noise answer for the employer (E4, idea I8): the candidate's original answer first,
 * the assistant-polished answer only on request. The Match Score is omitted by the caller.
 */
export function LowNoiseAnswer({ original, polished }: { original: string; polished: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="low-noise-answer">
      <h3>Odpowiedź kandydata</h3>
      <p className="low-noise-original">{original}</p>
      <Button
        variant="outline"
        size="sm"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Ukryj wersję po asystencie" : "Pokaż wersję po asystencie"}
      </Button>
      <div id={panelId} className="low-noise-polished" hidden={!open}>
        <h3>Wersja po asystencie</h3>
        <p>{polished}</p>
      </div>
    </div>
  );
}

/** One-line excerpt of the original answer for list cards. */
export function originalExcerpt(original: string, max = 220) {
  const value = original.trim();
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}
