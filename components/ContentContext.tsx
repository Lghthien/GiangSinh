"use client";

import { createContext, useContext } from "react";
import type { Content } from "@/content/config";

const ContentContext = createContext<Content | null>(null);

export const ContentProvider = ContentContext.Provider;

export function useContent(): Content {
  const c = useContext(ContentContext);
  if (!c) throw new Error("useContent must be used inside <ContentProvider>");
  return c;
}
