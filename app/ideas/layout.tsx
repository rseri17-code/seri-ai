import type { ReactNode } from "react";
import "../editorial-tokens.css";
import "./editorial.css";

export default function IdeasLayout({ children }: { children: ReactNode }) {
  return <div className="editorial-surface">{children}</div>;
}
