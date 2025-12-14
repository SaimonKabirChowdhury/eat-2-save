import React from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Heart, MapPin, Users, TrendingUp, Gift, Sparkles } from "lucide-react";

interface HomeScreenProps {
  onOpenDrawer: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onOpenDrawer }) => {
  const stats = [
    { label: "Meals Donated", value: "1,247", icon: Gift, color: "text-primary" },
    { label: "People Fed", value: "892", icon: Users, color: "text-coral" },
    { label: "Locations", value: "23", icon: MapPin, color: "text-primary" },
  ];

  return (
    <div className="flex flex-col min-h-screen safe-bottom">
      <Header
        title="Eat2Save"
        showBack={false}
        onProfileClick={onOpenDrawer}
      />

      <main className="flex-1 px-4 pb-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {/* Welcome Banner */}
          <div className="bg-card rounded-3xl p-6 shadow-card relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-mint-light rounded-full -translate-y-1/2 translate-x-1/2 opacity-50" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-peach rounded-full translate-y-1/2 -translate-x-1/2 opacity-50" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-primary">Welcome back!</span>
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Hello, Peter! 👋</h2>
              <p className="text-muted-foreground text-sm mb-4">
                Your generosity has made a difference. Keep making an impact!
              </p>
              <Button variant="mint" size="sm">
                <Heart className="w-4 h-4 mr-2" />
                Donate Now
              </Button>
            </div>
          </div>

          {/* Impact Stats */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">Your Impact</h3>
            <div className="grid grid-cols-3 gap-3">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-card rounded-2xl p-4 text-center shadow-card"
                  >
                    <Icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
                    <p className="text-xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-card rounded-3xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
              <Button variant="ghost" size="sm" className="text-primary">
                View All
              </Button>
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-background rounded-2xl">
                  <div className="w-12 h-12 bg-mint-light rounded-xl flex items-center justify-center">
                    <Gift className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground text-sm">Food Package Donated</p>
                    <p className="text-xs text-muted-foreground">2 hours ago • Community Kitchen</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="soft" className="h-auto py-6 flex-col gap-2">
              <MapPin className="w-6 h-6" />
              <span className="text-sm">Find Hungerspot</span>
            </Button>
            <Button variant="soft" className="h-auto py-6 flex-col gap-2">
              <Users className="w-6 h-6" />
              <span className="text-sm">Join Community</span>
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default HomeScreen;
