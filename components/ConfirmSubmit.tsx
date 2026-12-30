"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useFormStatus } from "react-dom";

/** Geri alınamayan işlemler için: ilk basışta sorar, 3 sn içinde ikinci basışta gönderir. */
export default function ConfirmSubmit({
  label,
  confirmLabel = "Emin misin? Tekrar bas",
  className = "",
}: {
  label: string;
  confirmLabel?: string;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();

  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(id);
  }, [armed]);

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (!armed) {
      e.preventDefault();
      setArmed(true);
    }
  };

  return (
    <button type="submit" className={`${className}${armed ? " armed" : ""}`} onClick={onClick} disabled={pending}>
      {pending ? "Siliniyor…" : armed ? confirmLabel : label}
    </button>
  );
}
