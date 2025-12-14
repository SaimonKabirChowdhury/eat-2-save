import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X } from "lucide-react";

interface FAQItem {
  id: string;
  question: string;
  videoId?: string;
}

const faqItems: FAQItem[] = [
  { id: "1", question: "How the food donation process works?", videoId: "dQw4w9WgXcQ" },
  { id: "2", question: "How to track your donation impact?", videoId: "dQw4w9WgXcQ" },
  { id: "3", question: "What food items can be donated?", videoId: "dQw4w9WgXcQ" },
];

interface FAQSectionProps {
  onOpenVideo?: (videoId: string) => void;
}

const FAQSection: React.FC<FAQSectionProps> = ({ onOpenVideo }) => {
  return (
    <div className="bg-card rounded-3xl p-5 shadow-card">
      <h3 className="text-lg font-semibold text-foreground mb-4">FAQs</h3>
      <div className="space-y-3">
        {faqItems.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border"
          >
            <p className="text-sm text-foreground flex-1 pr-3">{item.question}</p>
            <button
              onClick={() => onOpenVideo?.(item.videoId || "")}
              className="text-primary font-medium text-sm whitespace-nowrap hover:underline transition-colors"
            >
              View Video
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

interface VideoModalProps {
  isOpen: boolean;
  videoId: string;
  onClose: () => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({ isOpen, videoId, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/60 backdrop-blur-md z-50"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-lg mx-auto"
          >
            <div className="bg-card rounded-3xl overflow-hidden shadow-2xl border-4 border-primary">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-3 right-3 z-10 w-10 h-10 bg-foreground/80 rounded-full flex items-center justify-center text-primary-foreground hover:bg-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              {/* Video Container */}
              <div className="relative aspect-video bg-foreground">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                  title="FAQ Video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FAQSection;
