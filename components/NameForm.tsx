"use client";

import { useState, type FormEvent } from "react";
import { DEFAULT_PRONOUN, NAME_MAX_LEN, YEAR, type Personal } from "@/content/config";

type Props = {
  onSubmit: (p: Personal) => void;
};

/** Only asks for her name; signature and pronouns come from the defaults in content/config.ts. */
export default function NameForm({ onSubmit }: Props) {
  const [ten, setTen] = useState("");
  const name = ten.trim();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name) onSubmit({ ten: name, tu: "", xung: DEFAULT_PRONOUN });
  };

  return (
    <section className="setup">
      <form className="setup__card" onSubmit={submit} aria-labelledby="setup-title">
        <p className="eyebrow">Thiệp Giáng sinh {YEAR}</p>
        <h1 id="setup-title" className="setup__title">
          Viết tên lên thiệp
        </h1>
        <p className="setup__lead">Mọi lời chúc trong thiệp sẽ tự điền theo tên của bạn.</p>

        <label className="field">
          <span className="field__label">Nhập tên bạn</span>
          <input
            className="field__input"
            value={ten}
            onChange={(e) => setTen(e.target.value)}
            placeholder="Ví dụ: Linh"
            maxLength={NAME_MAX_LEN}
            autoComplete="off"
            autoFocus
            required
          />
        </label>

        <button type="submit" className="btn-glow setup__submit" disabled={!name}>
          Mở thiệp
        </button>
      </form>
    </section>
  );
}
