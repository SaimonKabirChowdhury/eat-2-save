import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import FAQSection, { VideoModal } from "@/components/help/FAQSection";
import ContactSupport from "@/components/help/ContactSupport";
import AIVoiceSupport from "@/components/help/AIVoiceSupport";
import { Button } from "@/components/ui/button";
import { Mic, FileText } from "lucide-react";

interface HelpCentreScreenProps {
  onBack: () => void;
  onOpenDrawer: () => void;
}

const HelpCentreScreen: React.FC<HelpCentreScreenProps> = ({ onBack, onOpenDrawer }) => {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [currentVideoId, setCurrentVideoId] = useState("");
  const [aiCallActive, setAiCallActive] = useState(false);
  const aiComponentRef = useRef<HTMLDivElement>(null);

  const handleOpenVideo = (videoId: string) => {
    setCurrentVideoId(videoId);
    setVideoModalOpen(true);
  };

  const handleStartAICall = () => {
    setAiCallActive(true);
  };

  useEffect(() => {
    if (aiCallActive && aiComponentRef.current) {
      // Scroll to AI component when it becomes active
      setTimeout(() => {
        aiComponentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [aiCallActive]);

  const handleEndAICall = () => {
    setAiCallActive(false);
  };

  return (
    <div className="flex flex-col min-h-screen safe-bottom">
      <Header
        title="Help Centre"
        onBack={onBack}
        onProfileClick={onOpenDrawer}
      />

      <main className="flex-1 px-4 pb-24 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          {/* FAQ Section */}
          {!aiCallActive && (
            <FAQSection onOpenVideo={handleOpenVideo} />
          )}

          {/* AI Voice Support */}
          <div ref={aiComponentRef}>
            <AIVoiceSupport
              isActive={aiCallActive}
              onEndCall={handleEndAICall}
              onTalkToHuman={handleEndAICall}
            />
          </div>

          {/* Contact Support - Only show when AI call is not active */}
          {!aiCallActive && <ContactSupport onTalkToAI={handleStartAICall} />}

          {/* Action Buttons - Only show when AI call is not active */}
          {!aiCallActive && (
            <div className="space-y-3 pt-2">
              <Button
                onClick={handleStartAICall}
                variant="mint"
                size="lg"
                className="w-full"
              >
                <Mic className="w-5 h-5 mr-2" />
                Talk to AI Support (Live in 2 mins)
              </Button>

              <Button
                variant="soft"
                size="lg"
                className="w-full"
              >
                <FileText className="w-5 h-5 mr-2" />
                Terms & conditions
              </Button>
            </div>
          )}
        </motion.div>
      </main>

      {aiCallActive && (
        <div className="fixed bottom-0 left-0 right-0 px-4 pb-4 pt-3 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t border-border">
          <div className="max-w-md mx-auto flex items-center gap-3">
            <div className="flex-1 text-sm">
              <div className="font-medium">AI Call Active</div>
              <div className="text-muted-foreground">You’re connected to Eat2Save AI Support</div>
            </div>
            <Button variant="mint" onClick={handleEndAICall}>End</Button>
          </div>
        </div>
      )}

      {/* Video Modal */}
      <VideoModal
        isOpen={videoModalOpen}
        videoId={currentVideoId}
        onClose={() => setVideoModalOpen(false)}
      />
    </div>
  );
};

export default HelpCentreScreen;
