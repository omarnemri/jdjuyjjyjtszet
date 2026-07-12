import React, { useEffect, useRef, useState } from "react";
import { Terminal as XTerminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { useExecuteCommand, useGetMyLogs, getGetMyLogsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Terminal as TerminalIcon, Clock, ChevronRight, Activity, Shield, LogOut } from "lucide-react";

export default function TerminalWorkspace({
  username,
  onSignOut,
}: {
  username: string;
  onSignOut?: () => void;
}) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const executeCommand = useExecuteCommand();
  const queryClient = useQueryClient();
  const { data: logs, isLoading: logsLoading } = useGetMyLogs();

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new XTerminal({
      theme: {
        background: '#0e0e11', // hsl(240 6% 8%)
        foreground: '#e4e4e7',
        cursor: '#f91515', // primary color
        selectionBackground: 'rgba(249, 21, 21, 0.3)',
      },
      fontFamily: '"Spline Sans Mono", monospace',
      fontSize: 14,
      cursorBlink: true,
      scrollback: 10000,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    const handleResize = () => {
      fitAddon.fit();
    };
    window.addEventListener("resize", handleResize);

    const prompt = () => {
      term.write(`\r\n\x1b[31m${username}@reps\x1b[0m:\x1b[34m~\x1b[0m$ `);
    };

    term.writeln("\x1b[31m[REPs] Terminal session initialized.\x1b[0m");
    term.writeln("Warning: All activity is logged and monitored.");
    prompt();

    let inputBuffer = "";
    let isExecuting = false;

    term.onData((data) => {
      if (isExecuting) return;

      const code = data.charCodeAt(0);
      if (code === 13) { // enter
        const cmd = inputBuffer.trim();
        inputBuffer = "";
        term.write("\r\n");

        if (!cmd) {
          prompt();
          return;
        }

        isExecuting = true;
        executeCommand.mutate({ data: { command: cmd } }, {
          onSuccess: (res) => {
            const outputLines = res.output.split('\n');
            outputLines.forEach(line => {
              term.write(line + "\r\n");
            });
            prompt();
            queryClient.invalidateQueries({ queryKey: getGetMyLogsQueryKey() });
            isExecuting = false;
          },
          onError: (err) => {
            const message = err instanceof Error && err.message
              ? err.message
              : "Command execution failed: unknown error";
            term.write(`\x1b[31m${message}\x1b[0m\r\n`);
            prompt();
            isExecuting = false;
          }
        });
      } else if (code === 127) { // backspace
        if (inputBuffer.length > 0) {
          inputBuffer = inputBuffer.slice(0, -1);
          term.write("\b \b");
        }
      } else if (code < 32 || code === 127) {
        // ignore other control characters
      } else {
        inputBuffer += data;
        term.write(data);
      }
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      term.dispose();
    };
  }, [username]);

  return (
    <div className="flex h-[100dvh] w-full bg-background overflow-hidden font-sans text-foreground">
      {/* Sidebar Logs */}
      <div className="w-80 flex flex-col border-r border-border bg-sidebar shrink-0 relative z-10">
        <div className="h-14 flex items-center px-4 border-b border-sidebar-border bg-sidebar-accent/30 gap-2 shrink-0">
          <Activity className="w-4 h-4 text-primary" />
          <span className="font-semibold text-sm tracking-wider uppercase text-sidebar-foreground">Session Log</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {logsLoading ? (
            <div className="text-xs text-muted-foreground animate-pulse flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full" />
              Syncing telemetry...
            </div>
          ) : logs && logs.length > 0 ? (
            logs.map(log => (
              <div key={log.id} className="text-xs space-y-1">
                <div className="flex items-center justify-between text-muted-foreground mb-1">
                  <span className="font-mono">{format(new Date(log.createdAt), "HH:mm:ss.SSS")}</span>
                  <span className="opacity-50">[{log.ipAddress}]</span>
                </div>
                <div className="font-mono text-primary bg-primary/5 px-2 py-1 border-l-2 border-primary">
                  $ {log.command}
                </div>
              </div>
            ))
          ) : (
            <div className="text-xs text-muted-foreground italic">No commands executed yet.</div>
          )}
        </div>
      </div>

      {/* Main Terminal Area */}
      <div className="flex-1 flex flex-col relative">
        <div className="absolute inset-0 scanlines pointer-events-none opacity-20 z-10" />
        
        <header className="h-14 flex items-center justify-between px-6 border-b border-border bg-background shrink-0 z-20">
          <div className="flex items-center gap-3">
            <TerminalIcon className="w-5 h-5 text-primary" />
            <span className="font-mono text-sm tracking-widest text-muted-foreground uppercase">Target Instance // <span className="text-foreground">{username}</span></span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 bg-secondary text-xs font-mono uppercase tracking-widest text-primary border border-border">
              <Shield className="w-4 h-4" />
              Active
            </div>
            {onSignOut && (
              <button
                onClick={onSignOut}
                title="Sign out"
                className="flex items-center gap-2 px-3 py-1 bg-secondary text-xs font-mono uppercase tracking-widest text-muted-foreground border border-border hover:text-destructive hover:border-destructive/40 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            )}
          </div>
        </header>
        
        <div className="flex-1 p-4 bg-[#0e0e11] overflow-hidden z-0">
          <div ref={terminalRef} className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
