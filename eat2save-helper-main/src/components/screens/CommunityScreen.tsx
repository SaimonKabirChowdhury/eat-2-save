import React from "react";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Users, MessageSquare, Heart, Share2, MoreHorizontal } from "lucide-react";

interface CommunityScreenProps {
  onOpenDrawer: () => void;
}

const CommunityScreen: React.FC<CommunityScreenProps> = ({ onOpenDrawer }) => {
  const posts = [
    {
      id: 1,
      author: "Sarah M.",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
      time: "2h ago",
      content: "Just donated 50 meals to the community kitchen! Feeling grateful to be part of this amazing community. 💚",
      likes: 24,
      comments: 8,
    },
    {
      id: 2,
      author: "John D.",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
      time: "4h ago",
      content: "Our team at work organized a food drive. We collected over 200 items! Every little bit helps.",
      likes: 56,
      comments: 12,
    },
    {
      id: 3,
      author: "Maria L.",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face",
      time: "6h ago",
      content: "Volunteered at Hope Shelter today. The smiles on everyone's faces made it all worth it! 🙏",
      likes: 89,
      comments: 15,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen safe-bottom">
      <Header
        title="Community"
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
          {/* Community Stats */}
          <div className="bg-card rounded-3xl p-5 shadow-card">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-mint-light rounded-2xl flex items-center justify-center">
                <Users className="w-7 h-7 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">12,456</p>
                <p className="text-sm text-muted-foreground">Community Members</p>
              </div>
              <Button variant="mint" size="sm" className="ml-auto">
                Invite Friends
              </Button>
            </div>
          </div>

          {/* Create Post */}
          <div className="bg-card rounded-3xl p-4 shadow-card">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
                alt="Your avatar"
                className="w-10 h-10 rounded-full object-cover"
              />
              <button className="flex-1 bg-background rounded-2xl px-4 py-3 text-left text-muted-foreground text-sm hover:bg-muted transition-colors">
                Share your impact story...
              </button>
            </div>
          </div>

          {/* Posts Feed */}
          <div className="space-y-4">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-3xl p-5 shadow-card"
              >
                {/* Post Header */}
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={post.avatar}
                    alt={post.author}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-foreground text-sm">{post.author}</p>
                    <p className="text-xs text-muted-foreground">{post.time}</p>
                  </div>
                  <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors">
                    <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>

                {/* Post Content */}
                <p className="text-foreground text-sm leading-relaxed mb-4">
                  {post.content}
                </p>

                {/* Post Actions */}
                <div className="flex items-center gap-6 pt-3 border-t border-border">
                  <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                    <Heart className="w-5 h-5" />
                    <span className="text-sm">{post.likes}</span>
                  </button>
                  <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                    <MessageSquare className="w-5 h-5" />
                    <span className="text-sm">{post.comments}</span>
                  </button>
                  <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors ml-auto">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default CommunityScreen;
