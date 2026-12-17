"use client";
import { createContext } from "react";
import type { Language } from "./run";

export type Example = { language: Language; code: string };
export const OpenExample = createContext<((example: Example) => void) | null>(null);
