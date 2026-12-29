"use client";

import { useState, type FormEvent } from "react";
import type { Profile } from "@/lib/types";

type Props = {
  initial: Profile | null;
  onSave: (name: string, role: string) => void;
  onCancel?: () => void;
};

export default function NameGate({ initial, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const ok = name.trim().length >= 2;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (ok) onSave(name, role);
  };

  return (
    <form className="panel gate" onSubmit={submit}>
      <h2>{initial ? "Bilgilerini düzenle" : "Önce tanışalım"}</h2>
      <p>Adın koltuğa oturduğunda arkadaşların seni böyle görecek.</p>

      <label className="field">
        <span>Adın soyadın</span>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Örn. Serhat Bülbül"
          autoComplete="name"
          maxLength={60}
          autoFocus
        />
      </label>

      <label className="field">
        <span>Ünvan ve birim (arabası olanlar için)</span>
        <input
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Örn. Baş Mühendis, Haddehane"
          maxLength={80}
        />
      </label>

      <button className="btn" type="submit" disabled={!ok}>
        {initial ? "Kaydet" : "Başla"}
      </button>
      {onCancel && (
        <button className="link" type="button" onClick={onCancel}>
          Vazgeç
        </button>
      )}
    </form>
  );
}
