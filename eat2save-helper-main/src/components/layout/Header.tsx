import React from "react";
import { ArrowLeft, Bell } from "lucide-react";
import { motion } from "framer-motion";

interface HeaderProps {
  title: string;
  onBack?: () => void;
  onProfileClick?: () => void;
  onNotificationClick?: () => void;
  showBack?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  title,
  onBack,
  onProfileClick,
  onNotificationClick,
  showBack = true,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl">
      <div className="flex items-center justify-between px-4 py-4">
        {/* Left Section */}
        <div className="flex items-center gap-3">
          {showBack && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </motion.button>
          )}
        </div>

        {/* Title */}
        <h1 className="text-lg font-semibold text-foreground absolute left-1/2 -translate-x-1/2">
          {title}
        </h1>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onNotificationClick}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors relative"
          >
            <Bell className="w-5 h-5 text-foreground" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-coral rounded-full" />
          </motion.button>
          
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onProfileClick}
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 hover:border-primary transition-colors"
          >
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </motion.button>
        </div>
      </div>
    </header>
  );
};

export default Header;
