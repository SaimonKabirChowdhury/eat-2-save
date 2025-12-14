import React, { useState } from "react";
import MobileContainer from "@/components/layout/MobileContainer";
import BottomNav from "@/components/layout/BottomNav";
import SideDrawer from "@/components/layout/SideDrawer";
import HomeScreen from "@/components/screens/HomeScreen";
import DonateScreen from "@/components/screens/DonateScreen";
import HungerspotScreen from "@/components/screens/HungerspotScreen";
import CommunityScreen from "@/components/screens/CommunityScreen";
import HelpCentreScreen from "@/components/screens/HelpCentreScreen";

const Index = () => {
  const [activeTab, setActiveTab] = useState("home");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("profile");
  const [currentScreen, setCurrentScreen] = useState<"main" | "help">("main");

  const handleMenuSelect = (menuId: string) => {
    setActiveMenu(menuId);
    if (menuId === "help") {
      setCurrentScreen("help");
      setDrawerOpen(false);
    }
  };

  const renderScreen = () => {
    if (currentScreen === "help") {
      return (
        <HelpCentreScreen
          onBack={() => setCurrentScreen("main")}
          onOpenDrawer={() => setDrawerOpen(true)}
        />
      );
    }

    switch (activeTab) {
      case "home":
        return <HomeScreen onOpenDrawer={() => setDrawerOpen(true)} />;
      case "donate":
        return <DonateScreen onOpenDrawer={() => setDrawerOpen(true)} />;
      case "hungerspot":
        return <HungerspotScreen onOpenDrawer={() => setDrawerOpen(true)} />;
      case "community":
        return <CommunityScreen onOpenDrawer={() => setDrawerOpen(true)} />;
      default:
        return <HomeScreen onOpenDrawer={() => setDrawerOpen(true)} />;
    }
  };

  return (
    <MobileContainer>
      {renderScreen()}
      
      {/* Bottom Navigation - only show on main screens */}
      {currentScreen === "main" && (
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      )}

      {/* Side Drawer */}
      <SideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onMenuSelect={handleMenuSelect}
        activeMenu={activeMenu}
      />
    </MobileContainer>
  );
};

export default Index;
