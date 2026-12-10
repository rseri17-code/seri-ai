import type { ReactNode } from "react";
import "./editorial.css";

export default function IdeasLayout({ children }: { children: ReactNode }) {
  return <div className="editorial-surface">{children}</div>;
}
