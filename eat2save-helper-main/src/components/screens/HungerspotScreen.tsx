import React from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, Clock, Users, Star } from "lucide-react";

interface HungerspotScreenProps {
  onOpenDrawer: () => void;
}

const HungerspotScreen: React.FC<HungerspotScreenProps> = ({ onOpenDrawer }) => {
  const hungerspots = [
    { id: 1, name: "Community Kitchen", distance: "0.5 km", people: 45, rating: 4.8, address: "123 Main Street" },
    { id: 2, name: "Hope Shelter", distance: "1.2 km", people: 120, rating: 4.9, address: "456 Oak Avenue" },
    { id: 3, name: "Unity Center", distance: "2.0 km", people: 78, rating: 4.7, address: "789 Pine Road" },
  ];

  return (
    <div className="flex flex-col min-h-screen safe-bottom">
      <Header
        title="Hungerspot"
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
          {/* Map Preview */}
          <div className="bg-card rounded-3xl overflow-hidden shadow-card">
            <div className="h-48 bg-gradient-to-br from-mint-light to-accent flex items-center justify-center relative">
              <div className="absolute inset-0 opacity-20">
                {/* Simple map pattern */}
                <div className="grid grid-cols-6 h-full">
                  {[...Array(24)].map((_, i) => (
                    <div key={i} className="border border-primary/20" />
                  ))}
                </div>
              </div>
              <div className="relative z-10 text-center">
                <MapPin className="w-12 h-12 text-primary mx-auto mb-2 animate-float" />
                <p className="text-sm font-medium text-primary">3 Hungerspots nearby</p>
              </div>
            </div>
            <div className="p-4">
              <Button variant="mint" size="sm" className="w-full">
                <Navigation className="w-4 h-4 mr-2" />
                Open Full Map
              </Button>
            </div>
          </div>

          {/* Nearby Spots */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">Nearby Hungerspots</h3>
            <div className="space-y-3">
              {hungerspots.map((spot, index) => (
                <motion.div
                  key={spot.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-2xl p-4 shadow-card"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 bg-mint-light rounded-2xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-7 h-7 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-foreground truncate">{spot.name}</h4>
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-muted-foreground">{spot.rating}</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{spot.address}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Navigation className="w-3 h-3" />
                          {spot.distance}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {spot.people} people
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="mint" size="sm" className="flex-1">
                      Donate Here
                    </Button>
                    <Button variant="mint-outline" size="sm" className="flex-1">
                      Get Directions
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default HungerspotScreen;
