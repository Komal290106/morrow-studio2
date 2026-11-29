import type { ReactNode } from "react";

/** A 1990s desktop window: striped title bar, bevelled paper body. */
export function Window({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`win ${className}`.trim()}>
      <div className="win-bar" aria-hidden="true">
        <span className="win-bar-box" />
        <span className="win-bar-title">{title}</span>
        <span className="win-bar-stripes" />
        <span className="win-bar-box" />
      </div>
      <div className="win-body">{children}</div>
    </section>
  );
}
