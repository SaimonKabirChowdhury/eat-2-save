import React from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Heart, Camera, Package, Clock, Check } from "lucide-react";

interface DonateScreenProps {
  onOpenDrawer: () => void;
}

const DonateScreen: React.FC<DonateScreenProps> = ({ onOpenDrawer }) => {
  const donationTypes = [
    { id: "food", label: "Food Items", icon: Package, description: "Donate packaged or fresh food" },
    { id: "cooked", label: "Cooked Meals", icon: Heart, description: "Donate prepared meals" },
  ];

  return (
    <div className="flex flex-col min-h-screen safe-bottom">
      <Header
        title="Donate"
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
          {/* Donation Hero */}
          <div className="bg-gradient-to-br from-primary to-primary-dark rounded-3xl p-6 text-primary-foreground relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary-foreground/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <Heart className="w-12 h-12 mb-4 animate-float" />
              <h2 className="text-2xl font-bold mb-2">Start Donating</h2>
              <p className="text-primary-foreground/80 text-sm mb-4">
                Your donation helps feed families in need
              </p>
            </div>
          </div>

          {/* Donation Types */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">What would you like to donate?</h3>
            <div className="space-y-3">
              {donationTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <motion.button
                    key={type.id}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-card rounded-2xl p-5 shadow-card flex items-center gap-4 text-left hover:border-primary border-2 border-transparent transition-all"
                  >
                    <div className="w-14 h-14 bg-mint-light rounded-2xl flex items-center justify-center">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{type.label}</p>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Quick Donate */}
          <div className="bg-card rounded-3xl p-5 shadow-card">
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Donate</h3>
            <div className="flex items-center gap-4 mb-4">
              <button className="w-20 h-20 border-2 border-dashed border-primary rounded-2xl flex flex-col items-center justify-center text-primary hover:bg-mint-light transition-colors">
                <Camera className="w-6 h-6 mb-1" />
                <span className="text-xs">Add Photo</span>
              </button>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  Take a photo of your donation to help recipients know what to expect
                </p>
              </div>
            </div>
            <Button variant="mint" size="lg" className="w-full">
              <Check className="w-5 h-5 mr-2" />
              Start Donation Process
            </Button>
          </div>

          {/* Pickup Schedule */}
          <div className="bg-peach rounded-3xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-6 h-6 text-coral" />
              <h3 className="text-lg font-semibold text-foreground">Pickup Available</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Schedule a pickup time and our volunteers will collect your donation
            </p>
            <Button variant="mint-outline" size="sm">
              Schedule Pickup
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default DonateScreen;
