import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExternalLink, Settings2, Trash2, Wallet as WalletIcon, Link as LinkIcon, Copy, Check, X } from "lucide-react";
import { Profile } from "../types";

interface ProfileCardProps {
  key?: string;
  profile: Profile;
  viewMode?: "cozy" | "compact";
  onEdit: () => void;
  onDelete: () => void;
  index?: number;
}

// Keyframes/animations for the emoji wobble
const emojiVariants = {
  normal: { rotate: 0, scale: 1 },
  hover: {
    rotate: [0, -12, 12, -10, 10, -6, 6, 0],
    scale: [1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1],
    transition: {
      duration: 0.8,
      ease: "easeInOut",
      repeat: Infinity,
      repeatDelay: 0.2
    }
  }
};

export default function ProfileCard({ profile, viewMode = "cozy", onEdit, onDelete, index = 0 }: ProfileCardProps) {
  const [copiedWalletId, setCopiedWalletId] = useState<string | null>(null);
  const [showWalletPicker, setShowWalletPicker] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const handleCopyWallet = (e: React.MouseEvent, id: string, address: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(address);
    setCopiedWalletId(id);
    setTimeout(() => setCopiedWalletId(null), 2000);
  };

  const groupedWallets = React.useMemo(() => {
    const groups: Record<string, typeof profile.wallets> = {};
    profile.wallets.forEach(w => {
      if (!groups[w.name]) {
        groups[w.name] = [];
      }
      groups[w.name].push(w);
    });
    return Object.entries(groups).map(([name, wallets]) => ({
      name,
      wallets,
      id: wallets[0].id
    }));
  }, [profile.wallets]);

  const handleWalletClick = (e: React.MouseEvent, group: typeof groupedWallets[0]) => {
    e.stopPropagation();
    if (group.wallets.length === 1) {
      handleCopyWallet(e, group.wallets[0].id, group.wallets[0].address);
    } else {
      setShowWalletPicker(group.name);
    }
  };

  return (
    <motion.div
      id={`card-${profile.id}`}
      layout
      // Trigger card entrance
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -15 }}
      // Card elevated state and large shadow as specified
      whileHover={{ 
        y: -8,
        boxShadow: "0 25px 30px -5px rgba(0, 0, 0, 0.05), 0 15px 15px -5px rgba(0, 0, 0, 0.02)"
      }}
      transition={{ 
        opacity: { duration: 0.3, delay: index * 0.05 },
        scale: { duration: 0.3, delay: index * 0.05 },
        y: { duration: 0.3, ease: [0.23, 1, 0.32, 1], delay: index * 0.05 },
        layout: { duration: 0.4, ease: [0.23, 1, 0.32, 1] }
      }}
      className={`group relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 transition-all duration-500 flex flex-col justify-between focus-within:ring-2 focus-within:ring-stone-900 dark:focus-within:ring-stone-100 overflow-hidden cursor-default ${viewMode === "compact" ? "h-[220px] rounded-xl p-3" : "h-[280px] rounded-2xl p-4"}`}
    >
      {/* Upper Content Group */}
      <div>
        {/* Profile Card Header */}
        <div className="flex items-start gap-3">
          {/* Emoji Box with continuous wobble on card hover */}
          <motion.div 
            className={`${viewMode === "compact" ? "w-8 h-8 rounded-lg text-lg" : "w-10 h-10 rounded-xl text-xl"} bg-stone-50 dark:bg-stone-800 border border-stone-100 dark:border-stone-700 flex items-center justify-center shadow-sm shrink-0 overflow-hidden`}
            variants={emojiVariants}
            whileHover="hover"
            animate="normal"
          >
            {profile.links && profile.links.length > 0 && !imgError ? (
              (() => {
                try {
                  const hostname = new URL(profile.links[0].url).hostname;
                  return (
                    <img 
                      src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=128`} 
                      alt={`${profile.name} icon`}
                      className="w-full h-full object-cover p-1"
                      onError={() => setImgError(true)}
                    />
                  );
                } catch (e) {
                  return profile.emoji || "👤";
                }
              })()
            ) : (
              profile.emoji || "👤"
            )}
          </motion.div>
          
          <div className="space-y-0.5 min-w-0">
            <h3 className={`font-medium text-stone-900 dark:text-stone-100 leading-tight font-display truncate ${viewMode === "compact" ? "text-sm" : "text-base"}`}>
              {profile.name}
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Aktif</span>
            </div>
          </div>
        </div>

        {/* Wallets Badge Section */}
        <div className="mt-4">
          <p className="text-[9px] uppercase tracking-wider text-stone-400 dark:text-stone-500 font-semibold font-mono">
            Wallets ({groupedWallets.length})
          </p>
          <div className={`flex flex-wrap gap-1.5 mt-1.5 overflow-y-auto no-scrollbar ${viewMode === "compact" ? "max-h-[32px]" : "max-h-[48px]"}`}>
            <AnimatePresence mode="popLayout">
              {groupedWallets.length > 0 ? (
                groupedWallets.map((group) => (
                  <motion.button
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    key={group.id} // using first wallet's id as key for the group
                    onClick={(e) => handleWalletClick(e, group)}
                    title={group.wallets.length > 1 ? `Pilih address ${group.name}` : `Salin address ${group.name}`}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 cursor-pointer transition-all duration-300 ease-out hover:bg-stone-900 dark:hover:bg-stone-100 hover:text-white dark:hover:text-stone-900 hover:border-stone-900 dark:hover:border-stone-100 shadow-sm hover:shadow-md group/w"
                  >
                    <WalletIcon className="w-2.5 h-2.5 relative z-10" />
                    <span className="relative z-10">{group.name}</span>
                    {group.wallets.length > 1 && (
                      <span className="relative z-10 bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300 group-hover/w:bg-stone-700 dark:group-hover/w:bg-stone-200 group-hover/w:text-stone-300 dark:group-hover/w:text-stone-800 px-1 rounded-sm text-[9px] leading-none py-0.5 ml-0.5 transition-colors">
                        {group.wallets.length}
                      </span>
                    )}
                    {group.wallets.some(w => w.id === copiedWalletId) ? (
                      <Check className="w-3 h-3 text-emerald-500 relative z-10" />
                    ) : (
                      <Copy className={`w-3 h-3 relative z-10 opacity-40 ml-0.5 group-hover/w:opacity-100 transition-opacity text-stone-400 dark:text-stone-500 group-hover/w:text-stone-300 dark:group-hover/w:text-stone-600 ${group.wallets.length > 1 ? 'hidden' : ''}`} />
                    )}
                  </motion.button>
                ))
              ) : (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-stone-400 italic"
                >
                  No connected wallets
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Links Custom Chips Section */}
        <div className={`mt-4 ${viewMode === "compact" ? "hidden" : "block"}`}>
          <p className="text-[9px] uppercase tracking-wider text-stone-400 dark:text-stone-500 font-semibold font-mono">
            Links ({profile.links.length})
          </p>
          <div className="flex flex-wrap gap-1.5 mt-1.5 max-h-[56px] overflow-y-auto no-scrollbar">
            <AnimatePresence mode="popLayout">
              {profile.links.length > 0 ? (
                profile.links.map((link) => (
                  <motion.a
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    // Link chip raises slightly and undergoes color transformation
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 shadow-sm text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-700 hover:border-stone-300 dark:hover:border-stone-500 transition-all duration-300 ease-out text-[11px] font-medium hover:shadow-md"
                  >
                    <LinkIcon className="w-2.5 h-2.5 text-stone-400 dark:text-stone-500" />
                    <span>{link.label}</span>
                    <ExternalLink className="w-2.5 h-2.5 text-stone-300 dark:text-stone-600" />
                  </motion.a>
                ))
              ) : (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-stone-400 italic"
                >
                  No registered links
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Sterile spacing layer which transforms into absolute action bar on hover */}
      <div className={viewMode === "compact" ? "h-4" : "h-6"}></div>

      {/* Manage and Delete action panel. Absolute-positioned at bottom of card, hidden entirely by default */}
      <div className="absolute inset-x-0 bottom-0 py-2.5 px-4 border-t border-stone-100 dark:border-stone-800 bg-[#FAFAF9]/95 dark:bg-stone-950/95 backdrop-blur-md flex items-center justify-between opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] z-10 pointer-events-none group-hover:pointer-events-auto focus-within:pointer-events-auto">
        
        {/* Delete (Hapus) Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 font-semibold text-xs px-3 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
          title="Hapus profil"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Hapus</span>
        </motion.button>

        {/* Manage (Kelola) Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="inline-flex items-center gap-1.5 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-medium text-xs px-4 py-1.5 rounded-lg hover:bg-stone-800 dark:hover:bg-white shadow-sm transition-all focus:outline-hidden focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100 cursor-pointer"
          title="Kelola profil"
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>Kelola</span>
        </motion.button>

      </div>

      {/* Wallet Picker Overlay Modal */}
      <AnimatePresence>
        {showWalletPicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 bg-stone-900/10 backdrop-blur-sm flex flex-col items-center justify-center p-3"
            onClick={(e) => {
              e.stopPropagation();
              setShowWalletPicker(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-xl rounded-xl p-3 flex flex-col gap-2 max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center px-1 mb-1">
                 <h4 className="font-semibold text-xs text-stone-700 dark:text-stone-300 font-display uppercase tracking-wider flex items-center gap-1.5">
                   <WalletIcon className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500"/> {showWalletPicker}
                 </h4>
                 <button 
                  onClick={() => setShowWalletPicker(null)} 
                  className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer transition-colors"
                 >
                   <X className="w-3.5 h-3.5"/>
                 </button>
              </div>
              <div className="flex flex-col gap-1.5 overflow-y-auto no-scrollbar pb-1">
                {groupedWallets.find(g => g.name === showWalletPicker)?.wallets.map(w => (
                  <button
                    key={w.id}
                    onClick={(e) => {
                      handleCopyWallet(e, w.id, w.address);
                      setShowWalletPicker(null);
                    }}
                    className="flex justify-between items-center bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 border border-stone-100 dark:border-stone-700 hover:border-stone-200 dark:hover:border-stone-600 p-2.5 rounded-lg transition-colors cursor-pointer text-left group/addr"
                  >
                    <span className="font-mono text-[10px] text-stone-600 dark:text-stone-400 truncate mr-2">{w.address}</span>
                    <Copy className="w-3.5 h-3.5 text-stone-300 dark:text-stone-600 group-hover/addr:text-stone-600 dark:group-hover/addr:text-stone-300 flex-shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
