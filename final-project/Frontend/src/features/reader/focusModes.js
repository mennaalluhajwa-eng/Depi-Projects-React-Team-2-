import { Type, Minus, PanelTopDashed, AlignLeft, Sun } from "lucide-react";

export const FOCUS_MODES = [
  { key: "bionic", name: "Bionic Reading", icon: Type, desc: "Bolds the start of each word so your eyes glide through the text." },
  { key: "line", name: "Focus Line", icon: Minus, desc: "A highlighted band follows your pointer or arrow keys, one line at a time." },
  { key: "ruler", name: "Reading Ruler", icon: PanelTopDashed, desc: "Shades everything except a three-line window around the ruler." },
  { key: "paragraph", name: "Paragraph Focus", icon: AlignLeft, desc: "Highlights the paragraph you are reading with an accent marker." },
  { key: "dim", name: "Dim Surroundings", icon: Sun, desc: "Fades every paragraph except the one you are on." },
];
