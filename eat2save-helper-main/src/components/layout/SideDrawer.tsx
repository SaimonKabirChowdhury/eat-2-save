import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, 
  History, 
  BarChart3, 
  Trophy, 
  Award, 
  Heart, 
  MessageSquare, 
  Bell, 
  Settings, 
  HelpCircle, 
  LogOut,
  CheckCircle2,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const menuItems: MenuItem[] = [
  { id: "profile", label: "My Profile", icon: User },
  { id: "history", label: "Donation history", icon: History },
  { id: "metrics", label: "Impact metrics", icon: BarChart3 },
  { id: "challenge", label: "Donation challenge", icon: Trophy },
  { id: "achievements", label: "My achievements", icon: Award },
  { id: "wishlist", label: "My wishlist", icon: Heart },
  { id: "testimonials", label: "My Testimonials", icon: MessageSquare },
  { id: "notifications", label: "Notifications", icon: Bell, badge: "3" },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "help", label: "Help Center", icon: HelpCircle },
];

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onMenuSelect: (menuId: string) => void;
  activeMenu: string;
}

const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  onMenuSelect,
  activeMenu,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-[85%] max-w-sm bg-card z-50 shadow-2xl rounded-l-3xl overflow-hidden"
          >
            <div className="flex flex-col h-full">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Profile Section */}
              <div className="px-6 pt-8 pb-6">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
                      alt="Peter P"
                      className="w-16 h-16 rounded-full object-cover border-3 border-primary"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-semibold text-foreground">Peter P</h2>
                      <CheckCircle2 className="w-5 h-5 text-primary fill-primary stroke-primary-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">Donor</p>
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="flex-1 overflow-y-auto px-4 pb-4">
                <div className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeMenu === item.id;
                    
                    return (
                      <motion.button
                        key={item.id}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onMenuSelect(item.id)}
                        className={cn(
                          "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200",
                          isActive 
                            ? "bg-primary text-primary-foreground" 
                            : "text-foreground hover:bg-muted"
                        )}
                      >
                        <Icon className={cn(
                          "w-5 h-5",
                          isActive ? "text-primary-foreground" : "text-primary"
                        )} />
                        <span className="flex-1 text-left font-medium">{item.label}</span>
                        {item.badge && (
                          <span className={cn(
                            "px-2 py-0.5 text-xs font-semibold rounded-full",
                            isActive 
                              ? "bg-primary-foreground text-primary" 
                              : "bg-coral text-primary-foreground"
                          )}>
                            {item.badge}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Logout */}
                <div className="mt-6 pt-4 border-t border-border">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-foreground hover:bg-muted transition-all duration-200"
                  >
                    <LogOut className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">Logout</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SideDrawer;
