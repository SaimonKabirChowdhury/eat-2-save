import React from "react";
import { motion } from "framer-motion";
import { Phone, MessageCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ContactSupportProps {
  onTalkToAI: () => void;
}

const ContactSupport: React.FC<ContactSupportProps> = ({ onTalkToAI }) => {
  const contactMethods = [
    { id: "call", icon: Phone, label: "Call" },
    { id: "chat", icon: MessageCircle, label: "Chat" },
    { id: "email", icon: Mail, label: "Email" },
  ];

  return (
    <div className="bg-card rounded-3xl p-5 shadow-card">
      <h3 className="text-lg font-semibold text-foreground mb-4">Contact Support</h3>
      
      {/* Contact Method Icons */}
      <div className="flex items-center gap-3 mb-5">
        {contactMethods.map((method) => {
          const Icon = method.icon;
          return (
            <motion.button
              key={method.id}
              whileTap={{ scale: 0.95 }}
              className="flex-1 aspect-square max-w-[100px] bg-background rounded-2xl border-2 border-border flex items-center justify-center hover:border-primary hover:bg-mint-light transition-all duration-200"
            >
              <Icon className="w-7 h-7 text-primary" />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default ContactSupport;
