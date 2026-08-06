import { Link } from "react-router";
import { TerminalWindow, StatusDot } from "@/components/terminal";

export default function NotFound() {
  return (
    <div className="terminal-grid flex min-h-screen flex-col">
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-xl">
          <TerminalWindow
            title="jantleqa router — 404"
            status={<StatusDot tone="red" label="not found" />}
          >
            <div className="p-5 sm:p-6">
              <p className="text-term-red">
                <span className="select-none text-term-ink">$ </span>
                <span className="text-term-ink">ls</span> /routes
              </p>
              <pre className="mt-3 overflow-x-auto text-[12px] leading-relaxed text-term-muted">
{`drwxr-xr-x  /           → JantleQA.ai landing
drwxr-xr-x  /auth       → session bootstrap
drwxr-xr-x  /dashboard  → qa console
error: no such route — ${"unknown"}          [404]`}
              </pre>
              <p className="mt-4 text-term-muted">
                The requested route does not exist. <span className="term-cursor" />
              </p>
              <div className="mt-6 border-t border-term-line/70 pt-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded border border-term-green bg-term-green px-4 py-2 font-mono text-[12px] text-primary-foreground transition-colors hover:bg-term-green-bright"
                >
                  <span className="select-none">$</span> cd / — back to JantleQA
                </Link>
              </div>
            </div>
          </TerminalWindow>
        </div>
      </div>
    </div>
  );
}
