"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SnowflakeIcon } from "./Icons";

function message(now: Date): ReactNode {
  const m = now.getMonth();
  const d = now.getDate();
  if (m === 11 && d === 24) return <>Đêm nay là <b>đêm Noel</b> rồi</>;
  if (m === 11 && d === 25) return <>Hôm nay là <b>Giáng sinh</b></>;
  if (m === 11 && d > 25) return <>Giáng sinh vừa qua, nhưng lời chúc thì <b>vẫn còn nguyên</b></>;
  const eve = new Date(now.getFullYear(), 11, 24);
  const today = new Date(now.getFullYear(), m, d);
  const days = Math.round((eve.getTime() - today.getTime()) / 86_400_000);
  return (
    <>
      Còn <b>{days} ngày</b> nữa là đến đêm Noel
    </>
  );
}

/** Rendered only in the browser, so it always uses the visitor's own date. */
export default function Countdown() {
  const [text, setText] = useState<ReactNode>(null);
  useEffect(() => setText(message(new Date())), []);
  return (
    <p className={`countdown${text ? " is-ready" : ""}`}>
      <SnowflakeIcon size={15} />
      <span>{text ?? " "}</span>
    </p>
  );
}
