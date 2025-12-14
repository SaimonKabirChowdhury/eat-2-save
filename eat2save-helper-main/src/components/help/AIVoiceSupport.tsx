import React, { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, PhoneOff, User, ChevronDown, ChevronUp } from "lucide-react";

// Type definitions for Speech Recognition API
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: ((this: SpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: SpeechRecognition, ev: Event) => void) | null;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

declare global {
  interface Window {
    SpeechRecognition: {
      new (): SpeechRecognition;
    };
    webkitSpeechRecognition: {
      new (): SpeechRecognition;
    };
  }
}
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
  interface Message {
    id: string;
    text: string;
    sender: "user" | "ai";
    timestamp: Date;
  }

  const [messages, setMessages] = useState<Message[]>([]);
  const [aiState, setAiState] = useState<"idle" | "listening" | "speaking">("idle");
  const [micMuted, setMicMuted] = useState(false);
  const [userManuallyMuted, setUserManuallyMuted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState<"disconnected" | "connecting" | "connected">("disconnected");
  const [lastTool, setLastTool] = useState<string | null>(null);
  const [lastToolArgs, setLastToolArgs] = useState<unknown>(null);
  const [callSeconds, setCallSeconds] = useState(0);
  const [transferOpen, setTransferOpen] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [debugMessages, setDebugMessages] = useState<string[]>([]);
  const [showDebug, setShowDebug] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [isListening, setIsListening] = useState(false);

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
      let text = "";
      let sender: "user" | "ai" = "ai";
      
      if (typeof message === "string") {
        text = message;
        sender = "ai";
      } else {
        const m = message as { 
          text?: string; 
          role?: string; 
          sender?: string;
          type?: string;
          content?: string;
          message?: string;
          transcript?: string;
        };
        
        text = m.text || m.content || m.message || m.transcript || "";
        
        const role = (m.role || m.sender || m.type || "").toLowerCase();
        if (role.includes("user") || role.includes("human") || role.includes("participant") || role.includes("client")) {
          sender = "user";
        } else {
          sender = "ai";
        }
      }
      
      const trimmedText = text.trim();
      // Only add non-empty messages with meaningful content
      if (trimmedText && trimmedText.length > 0 && trimmedText !== "." && trimmedText !== "," && trimmedText !== "?") {
        setMessages((prev) => {
          // Remove any empty messages at the end
          const filteredPrev = prev.filter(msg => msg.text.trim().length > 0);
          
          const lastMessage = filteredPrev[filteredPrev.length - 1];
          if (lastMessage && lastMessage.text === trimmedText && lastMessage.sender === sender) {
            return filteredPrev;
          }
          return [
            ...filteredPrev,
            {
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
              text: trimmedText,
              sender,
              timestamp: new Date(),
            },
          ];
        });
      }
    },
    onModeChange: (mode: { mode: "speaking" | "listening" }) => {
      const newMode = mode.mode ?? "idle";
      setAiState(newMode);
      // Stop recording if AI starts speaking
      if (newMode === "speaking" && isRecording && recognitionRef.current) {
        try {
          recognitionRef.current.stop();
          setIsRecording(false);
          setIsListening(false);
        } catch (e) {
          // Ignore errors
        }
      }
    },
    onStatusChange: (prop: { status: "disconnected" | "connecting" | "connected" }) => {
      setStatus(prop.status);
    },
    onError: (error: unknown) => {
      // Handle different error types gracefully
      let errorMessage = "Conversation error";
      
      try {
        if (typeof error === "string") {
          errorMessage = error;
        } else if (error && typeof error === "object") {
          const err = error as { message?: string; error?: string; error_type?: string; code?: string | number };
          errorMessage = err.message || err.error || err.error_type || `Error: ${err.code || "Unknown"}`;
        }
      } catch (e) {
        // If error parsing fails, use default message
        errorMessage = "Conversation error";
      }
      
      // Don't disconnect on minor errors (DataChannel errors are usually non-critical)
      if (errorMessage.includes("DataChannel") || errorMessage.includes("track") || errorMessage.includes("RTC") || errorMessage.includes("error_type")) {
        // These are usually non-critical WebRTC errors, just log them
        console.warn("Non-critical WebRTC error:", errorMessage);
        return;
      }
      
      // Only disconnect on critical errors
      if (errorMessage.includes("disconnect") || errorMessage.includes("connection") || errorMessage.includes("network") || errorMessage.includes("failed")) {
        setStatus("disconnected");
      }
      
      setLastError(errorMessage);
      // Only show toast for significant errors
      if (!errorMessage.toLowerCase().includes("datachannel") && !errorMessage.toLowerCase().includes("track") && !errorMessage.toLowerCase().includes("rtc")) {
        toast({ description: errorMessage });
      }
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

  // Initialize speech recognition for user input (only when button is pressed)
  useEffect(() => {
    if (!isActive || status !== "connected") return;
    
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return;
    }

    // Only create recognition if it doesn't exist
    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
        setIsRecording(true);
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        // Don't process results if AI is speaking
        if (aiState === "speaking") {
          return;
        }

        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0]?.transcript || "";
          if (result.isFinal && transcript.trim().length > 0) {
            finalTranscript += transcript.trim() + " ";
          }
        }

        if (finalTranscript && finalTranscript.trim().length > 0) {
          const trimmedTranscript = finalTranscript.trim();
          // Only add if it's not just whitespace and has meaningful content
          if (trimmedTranscript.length > 0 && trimmedTranscript !== "." && trimmedTranscript !== "," && trimmedTranscript !== "?") {
            setMessages((prev) => {
              const lastMessage = prev[prev.length - 1];
              // Avoid duplicates and empty messages
              if (lastMessage && lastMessage.text === trimmedTranscript && lastMessage.sender === "user") {
                return prev;
              }
              // Don't add if the last message is empty
              if (lastMessage && lastMessage.text.trim().length === 0) {
                // Replace the empty message
                return [
                  ...prev.slice(0, -1),
                  {
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                    text: trimmedTranscript,
                    sender: "user",
                    timestamp: new Date(),
                  },
                ];
              }
              return [
                ...prev,
                {
                  id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                  text: trimmedTranscript,
                  sender: "user",
                  timestamp: new Date(),
                },
              ];
            });
          }
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        // Handle "no-speech" timeout - restart if button is still being held
        if (event.error === "no-speech") {
          // Restart recognition if still recording (button still held)
          if (isRecording && recognitionRef.current) {
            setTimeout(() => {
              try {
                if (recognitionRef.current && isRecording) {
                  recognitionRef.current.start();
                }
              } catch (e) {
                // Ignore errors
              }
            }, 100);
          } else {
            setIsListening(false);
            setIsRecording(false);
          }
        } else if (event.error !== "aborted" && event.error !== "network") {
          setLastError(`Speech recognition error: ${event.error}`);
          setIsListening(false);
          setIsRecording(false);
        } else if (event.error === "aborted") {
          // Aborted is normal when we stop it manually
          setIsListening(false);
          setIsRecording(false);
        }
      };

      recognition.onend = () => {
        // If button is still being held, restart recognition
        if (isRecording && recognitionRef.current && aiState !== "speaking") {
          setTimeout(() => {
            try {
              if (recognitionRef.current && isRecording && aiState !== "speaking") {
                recognitionRef.current.start();
              } else {
                setIsListening(false);
                setIsRecording(false);
              }
            } catch (e) {
              // If restart fails, stop recording
              setIsListening(false);
              setIsRecording(false);
            }
          }, 100);
        } else {
          setIsListening(false);
          setIsRecording(false);
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore errors
        }
        recognitionRef.current = null;
      }
      setIsListening(false);
      setIsRecording(false);
    };
  }, [isActive, status]);

  // Stop recording if AI starts speaking
  useEffect(() => {
    if (aiState === "speaking" && recognitionRef.current && isRecording) {
      try {
        recognitionRef.current.stop();
        setIsRecording(false);
        setIsListening(false);
      } catch (e) {
        // Ignore errors
      }
    }
  }, [aiState, isRecording]);

  useEffect(() => {
    if (!isActive) return;
    let cancelled = false;
    const start = async () => {
      if (!agentId) {
        setStatus("disconnected");
        setLastError("Agent ID not configured. Please set VITE_ELEVENLABS_AGENT_ID in your environment variables.");
        return;
      }
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        await conversation.startSession({ agentId, connectionType: "webrtc" });
      } catch (err) {
        try {
          await conversation.startSession({ agentId, connectionType: "websocket" });
        } catch (err2) {
          if (!cancelled) {
            setStatus("disconnected");
            setLastError(err2 instanceof Error ? err2.message : "Failed to connect");
          }
        }
      }
    };
    start();
    return () => {
      cancelled = true;
      try {
        conversation.stopSession();
      } catch (err) {
        // Ignore errors when stopping
      }
    };
  }, [isActive, agentId, conversation]);

  useEffect(() => {
    if (status !== "connected" || !isActive) return;
    const id = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status, isActive]);

  useEffect(() => {
    if (status === "disconnected") {
      setCallSeconds(0);
      // Optionally clear messages when disconnected, or keep them for history
      // setMessages([]);
    }
  }, [status]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!isActive) {
    return null;
  }

  return (
    <AnimatePresence>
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
              {isListening && status === "connected" && " • Listening..."}
            </p>
          </div>

          {/* Transcription Section */}
          <div className="mb-6">
            <p className="text-sm font-medium text-foreground mb-3 text-center">Conversation</p>
            <div className="bg-card/80 rounded-2xl p-4 min-h-[120px] max-h-[300px] overflow-y-auto border border-border space-y-3">
              {messages.filter(msg => msg.text && msg.text.trim().length > 0).length === 0 ? (
                <div className="text-center py-8">
                  <span className="text-muted-foreground italic">Waiting for conversation...</span>
                  <p className="text-xs text-muted-foreground mt-2">
                    Speak to start the conversation. Your words and AI responses will appear here.
                  </p>
                </div>
              ) : (
                <>
                  {messages
                    .filter(msg => msg.text && msg.text.trim().length > 0)
                    .map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                            message.sender === "user"
                              ? "bg-primary text-primary-foreground rounded-br-sm"
                              : "bg-muted text-foreground rounded-bl-sm"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-xs font-semibold opacity-90">
                              {message.sender === "user" ? "You" : "AI Assistant"}
                            </span>
                            <span className="text-xs opacity-60">
                              {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.text}</p>
                        </div>
                      </div>
                    ))}
                  <div ref={messagesEndRef} />
                </>
              )}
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
          <div className="space-y-3">
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  conversation.stopSession();
                  onEndCall();
                }}
                variant="mint"
                className="flex-1"
                size="lg"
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
                size="lg"
              >
                Reconnect
              </Button>
            </div>
            
            <AlertDialog open={transferOpen} onOpenChange={setTransferOpen}>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="mint-outline" 
                  className="w-full" 
                  size="lg"
                  onClick={() => setTransferOpen(true)}
                >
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

            <div className="flex items-center justify-center pt-2">
              <Button
                variant={isRecording ? "mint" : "soft"}
                size="lg"
                onMouseDown={() => {
                  if (aiState === "speaking" || !recognitionRef.current || status !== "connected") return;
                  setIsRecording(true);
                  try {
                    recognitionRef.current.start();
                  } catch (e) {
                    // Might already be running, try again
                    setTimeout(() => {
                      try {
                        if (recognitionRef.current && isRecording) {
                          recognitionRef.current.start();
                        }
                      } catch (e2) {
                        setIsRecording(false);
                      }
                    }, 100);
                  }
                }}
                onMouseUp={() => {
                  setIsRecording(false);
                  if (recognitionRef.current) {
                    try {
                      recognitionRef.current.stop();
                    } catch (e) {
                      // Ignore errors
                    }
                  }
                  setIsListening(false);
                }}
                onMouseLeave={() => {
                  // Stop if mouse leaves button while recording
                  if (isRecording) {
                    setIsRecording(false);
                    if (recognitionRef.current) {
                      try {
                        recognitionRef.current.stop();
                      } catch (e) {
                        // Ignore errors
                      }
                    }
                    setIsListening(false);
                  }
                }}
                onTouchStart={(e) => {
                  e.preventDefault();
                  if (aiState === "speaking" || !recognitionRef.current || status !== "connected") return;
                  setIsRecording(true);
                  try {
                    recognitionRef.current.start();
                  } catch (e) {
                    // Might already be running, try again
                    setTimeout(() => {
                      try {
                        if (recognitionRef.current && isRecording) {
                          recognitionRef.current.start();
                        }
                      } catch (e2) {
                        setIsRecording(false);
                      }
                    }, 100);
                  }
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  setIsRecording(false);
                  if (recognitionRef.current) {
                    try {
                      recognitionRef.current.stop();
                    } catch (e) {
                      // Ignore errors
                    }
                  }
                  setIsListening(false);
                }}
                className="min-w-[160px]"
                disabled={aiState === "speaking" || status !== "connected"}
              >
                {isRecording ? (
                  <>
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse" />
                    Recording...
                  </>
                ) : aiState === "speaking" ? (
                  <>
                    <MicOff className="w-5 h-5 mr-2" />
                    AI Speaking
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5 mr-2" />
                    Hold to Speak
                  </>
                )}
              </Button>
            </div>
          </div>

          {!agentId && (
            <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl text-center text-xs text-yellow-800 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-800">
              Configure `VITE_ELEVENLABS_AGENT_ID` to enable live voice.
            </div>
          )}

          {/* Error Message */}
          {lastError && (
            <div className="mt-4 p-3 bg-destructive/10 rounded-xl text-sm text-destructive border border-destructive/20">
              {lastError}
            </div>
          )}

          {/* Debug Section - Collapsible */}
          {(lastTool || debugMessages.length > 0 || lastError) && (
            <div className="mt-4 border-t border-border pt-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDebug(!showDebug)}
                className="w-full justify-between text-xs text-muted-foreground"
              >
                <span>Debug Information</span>
                {showDebug ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
              {showDebug && (
                <div className="mt-2 bg-background rounded-xl p-3 text-xs space-y-2">
                  {lastTool && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Tool:</span>
                      <span className="font-mono">{lastTool}</span>
                    </div>
                  )}
                  {debugMessages.length > 0 && (
                    <div className="mt-2">
                      <div className="text-muted-foreground mb-1">Debug Messages:</div>
                      <div className="max-h-32 overflow-y-auto bg-muted/50 rounded p-2 font-mono text-[10px]">
                        {debugMessages.slice(-5).map((m, i) => {
                          try {
                            const parsed = JSON.parse(m);
                            return (
                              <div key={i} className="mb-1 break-all">
                                {JSON.stringify(parsed, null, 2)}
                              </div>
                            );
                          } catch {
                            return (
                              <div key={i} className="mb-1 break-all">
                                {m.length > 100 ? `${m.substring(0, 100)}...` : m}
                              </div>
                            );
                          }
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </motion.div>
    </AnimatePresence>
  );
};

export default AIVoiceSupport;
