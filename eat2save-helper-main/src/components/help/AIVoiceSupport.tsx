import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, PhoneOff, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConversation } from "@elevenlabs/react";
import { toast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface AIVoiceSupportProps {
  isActive: boolean;
  onEndCall: () => void;
  onTalkToHuman: () => void;
}

const AIVoiceSupport: React.FC<AIVoiceSupportProps> = ({
  isActive,
  onEndCall,
  onTalkToHuman,
}) => {
  const [transcript, setTranscript] = useState("");
  const [aiState, setAiState] = useState<"idle" | "listening" | "speaking">("idle");
  const [micMuted, setMicMuted] = useState(false);
  const [status, setStatus] = useState<"disconnected" | "connecting" | "connected">("disconnected");
  const [lastTool, setLastTool] = useState<string | null>(null);
  const [lastToolArgs, setLastToolArgs] = useState<unknown>(null);
  const [callSeconds, setCallSeconds] = useState(0);
  const [transferOpen, setTransferOpen] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [debugMessages, setDebugMessages] = useState<string[]>([]);

  const agentId = useMemo(() => import.meta.env.VITE_ELEVENLABS_AGENT_ID as string | undefined, []);

  const conversation = useConversation({
    clientTools: {
      showToast: (parameters: { text?: string; variant?: "default" | "destructive" }) => {
        const text = parameters?.text ?? "";
        setLastTool("showToast");
        setLastToolArgs(parameters);
        toast({ description: text });
        return "Toast displayed";
      },
      show_toast: (parameters: { text?: string; variant?: "default" | "destructive" }) => {
        const text = parameters?.text ?? "";
        setLastTool("show_toast");
        setLastToolArgs(parameters);
        toast({ description: text });
        return "Toast displayed";
      },
      startPickup: (parameters: { time?: string }) => {
        const msg = parameters?.time ? `Pickup scheduled at ${parameters.time}` : "Pickup scheduling started";
        setLastTool("startPickup");
        setLastToolArgs(parameters);
        toast({ description: msg });
        return msg;
      },
      start_pickup: (parameters: { time?: string }) => {
        const msg = parameters?.time ? `Pickup scheduled at ${parameters.time}` : "Pickup scheduling started";
        setLastTool("start_pickup");
        setLastToolArgs(parameters);
        toast({ description: msg });
        return msg;
      },
      schedulePickup: (parameters: { time?: string }) => {
        const msg = parameters?.time ? `Pickup scheduled at ${parameters.time}` : "Pickup scheduling started";
        setLastTool("schedulePickup");
        setLastToolArgs(parameters);
        toast({ description: msg });
        return msg;
      },
      schedule_pickup: (parameters: { time?: string }) => {
        const msg = parameters?.time ? `Pickup scheduled at ${parameters.time}` : "Pickup scheduling started";
        setLastTool("schedule_pickup");
        setLastToolArgs(parameters);
        toast({ description: msg });
        return msg;
      },
    },
    micMuted,
    onMessage: (message: unknown) => {
      if (typeof message === "string") {
        setTranscript((prev) => (prev ? prev + "\n" : "") + message);
        return;
      }
      const m = message as { text?: string };
      if (m && m.text) {
        setTranscript((prev) => (prev ? prev + "\n" : "") + m.text);
      }
    },
    onModeChange: (mode: { mode: "speaking" | "listening" }) => {
      setAiState(mode.mode ?? "idle");
    },
    onStatusChange: (prop: { status: "disconnected" | "connecting" | "connected" }) => {
      setStatus(prop.status);
    },
    onError: (error: unknown) => {
      setStatus("disconnected");
      const msg = typeof error === "string" ? error : "Conversation error";
      setLastError(msg);
      toast({ description: msg });
    },
    onUnhandledClientToolCall: (params: { name: string; arguments?: unknown }) => {
      setLastTool(params.name);
      setLastToolArgs(params.arguments);
      toast({ description: `Unhandled tool: ${params.name}` });
      return "Unhandled tool";
    },
    onDebug: (msg: unknown) => {
      const text = typeof msg === "string" ? msg : JSON.stringify(msg);
      setDebugMessages((prev) => [...prev.slice(-20), text]);
    },
  });

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      if (!isActive) return;
      if (!agentId) return;
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        await conversation.startSession({ agentId, connectionType: "webrtc" });
      } catch {
        try {
          await conversation.startSession({ agentId, connectionType: "websocket" });
        } catch {
          if (!cancelled) setStatus("disconnected");
        }
      }
    };
    start();
    return () => {
      cancelled = true;
      conversation.stopSession();
    };
  }, [isActive, agentId, conversation]);

  useEffect(() => {
    if (status !== "connected" || !isActive) return;
    const id = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status, isActive]);

  useEffect(() => {
    if (status === "disconnected") setCallSeconds(0);
  }, [status]);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="bg-peach rounded-3xl p-6 shadow-card border-2 border-primary/20"
        >
          {/* AI Avatar */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative mb-4">
              {/* Pulse rings when speaking */}
              {aiState === "speaking" && (
                <>
                  <div className="absolute inset-0 bg-primary/30 rounded-full animate-pulse-ring" />
                  <div className="absolute inset-0 bg-primary/20 rounded-full animate-pulse-ring" style={{ animationDelay: "0.5s" }} />
                </>
              )}
              <div className="w-24 h-24 rounded-full bg-mint-light border-4 border-primary flex items-center justify-center overflow-hidden relative z-10">
                {/* Friendly AI Robot Avatar */}
                <svg viewBox="0 0 100 100" className="w-16 h-16">
                  <circle cx="50" cy="50" r="40" fill="hsl(var(--primary))" opacity="0.2"/>
                  <circle cx="50" cy="45" r="25" fill="hsl(var(--card))"/>
                  <circle cx="40" cy="40" r="6" fill="hsl(var(--primary))"/>
                  <circle cx="60" cy="40" r="6" fill="hsl(var(--primary))"/>
                  <circle cx="41" cy="39" r="2" fill="hsl(var(--card))"/>
                  <circle cx="61" cy="39" r="2" fill="hsl(var(--card))"/>
                  <path d="M 38 55 Q 50 65 62 55" stroke="hsl(var(--primary))" strokeWidth="3" fill="none" strokeLinecap="round"/>
                  <rect x="43" y="18" width="14" height="8" rx="4" fill="hsl(var(--primary))"/>
                  <line x1="50" y1="18" x2="50" y2="12" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round"/>
                  <circle cx="50" cy="10" r="4" fill="hsl(var(--primary))"/>
                </svg>
              </div>
              
              {/* Listening indicator */}
              {aiState === "listening" && (
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center z-20">
                  <Mic className="w-4 h-4 text-primary-foreground animate-pulse" />
                </div>
              )}
            </div>
            
            <h3 className="text-xl font-semibold text-primary mb-1">Eat2Save AI Support</h3>
            <p className="text-sm text-muted-foreground">
              {status === "connected" ? "Connected" : status === "connecting" ? "Connecting" : "Disconnected"}
              {status === "connected" && " • "}
              {status === "connected" && `${String(Math.floor(callSeconds / 60)).padStart(2, "0")}:${String(callSeconds % 60).padStart(2, "0")}`}
            </p>
          </div>

          {/* Transcription Section */}
          <div className="mb-6">
            <p className="text-sm font-medium text-foreground mb-2 text-center">Transcription</p>
            <div className="bg-card/80 rounded-2xl p-4 min-h-[80px] border border-border">
              <p className="text-sm text-foreground leading-relaxed">
                {transcript || (
                  <span className="text-muted-foreground italic">Waiting for conversation...</span>
                )}
              </p>
            </div>
          </div>

          {/* Voice Wave Indicator */}
          <div className="flex justify-center gap-1 mb-6 h-8">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1 bg-primary rounded-full"
                animate={{
                  height: aiState !== "idle" ? [8, 24, 8] : 8,
                }}
                transition={{
                  duration: 0.5,
                  repeat: aiState !== "idle" ? Infinity : 0,
                  delay: i * 0.05,
                }}
              />
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={() => {
                conversation.stopSession();
                onEndCall();
              }}
              variant="mint"
              className="flex-1"
            >
              <PhoneOff className="w-5 h-5 mr-2" />
              End Call
            </Button>
            <Button
              onClick={async () => {
                try {
                  await conversation.stopSession();
                  await navigator.mediaDevices.getUserMedia({ audio: true });
                  if (agentId) await conversation.startSession({ agentId, connectionType: "webrtc" });
                } catch (e) {
                  const msg = typeof e === "string" ? e : "Reconnect failed";
                  setLastError(msg);
                  toast({ description: msg });
                }
              }}
              variant="soft"
              className="flex-1"
            >
              Reconnect
            </Button>
            <AlertDialog open={transferOpen} onOpenChange={setTransferOpen}>
              <AlertDialogTrigger asChild>
                <Button variant="mint-outline" className="flex-1" onClick={() => setTransferOpen(true)}>
                  <User className="w-5 h-5 mr-2" />
                  Transfer to Human
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Transfer to Human Support</AlertDialogTitle>
                  <AlertDialogDescription>
                    Your AI call will end and we will connect you to human support.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="flex gap-2 justify-end">
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      conversation.stopSession();
                      toast({ description: "Transferring to human support" });
                      onTalkToHuman();
                    }}
                  >
                    Continue
                  </AlertDialogAction>
                </div>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          <div className="flex items-center justify-center gap-4 mt-4">
            <Button
              variant="soft"
              size="sm"
              onClick={() => setMicMuted((m) => !m)}
              className="min-w-[120px]"
            >
              {micMuted ? <MicOff className="w-4 h-4 mr-2" /> : <Mic className="w-4 h-4 mr-2" />}
              {micMuted ? "Unmute" : "Mute"}
            </Button>
          </div>

          {!agentId && (
            <div className="mt-4 text-center text-xs text-muted-foreground">
              Configure `VITE_ELEVENLABS_AGENT_ID` to enable live voice.
            </div>
          )}

          <div className="mt-4 bg-background rounded-2xl p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Tool</span>
              <span>{lastTool ?? "-"}</span>
            </div>
            {lastError && (
              <div className="mt-2 text-destructive">{lastError}</div>
            )}
            {debugMessages.length > 0 && (
              <div className="mt-2 max-h-24 overflow-auto text-muted-foreground">
                {debugMessages.map((m, i) => (
                  <div key={i}>{m}</div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AIVoiceSupport;
