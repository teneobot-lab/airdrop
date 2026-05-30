import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Trash2, Globe, Link2, Wallet as WalletIcon, Sparkles } from "lucide-react";
import { Profile, LinkItem, WalletItem } from "../types";

interface CrudModalProps {
  isOpen: boolean;
  profile: Profile | null; // Null means creating a new profile
  onClose: () => void;
  onSave: (profile: Profile) => void;
}

const POPULAR_EMOJIS = ["👾", "🚀", "🎨", "🦄", "💻", "🦊", "⚡", "🔮", "🧬", "⛓️", "🍩", "🍕"];

export default function CrudModal({ isOpen, profile, onClose, onSave }: CrudModalProps) {
  // Local state for forming/editing the item
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("👾");
  const [wallets, setWallets] = useState<WalletItem[]>([]);
  const [links, setLinks] = useState<LinkItem[]>([]);

  // Inputs for adding next wallet/link
  const [newWalletName, setNewWalletName] = useState("");
  const [newWalletAddress, setNewWalletAddress] = useState("");
  const [newLinkLabel, setNewLinkLabel] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");

  // Error validations
  const [errorText, setErrorText] = useState("");

  // Reset local state when editing target changes or opens
  useEffect(() => {
    if (isOpen) {
      setErrorText("");
      if (profile) {
        setName(profile.name);
        setEmoji(profile.emoji || "👤");
        setWallets([...profile.wallets]);
        setLinks([...profile.links]);
      } else {
        setName("");
        setEmoji("👾");
        setWallets([]);
        setLinks([]);
      }
      setNewWalletName("");
      setNewWalletAddress("");
      setNewLinkLabel("");
      setNewLinkUrl("");
    }
  }, [isOpen, profile]);

  // Bind keydown events for 'Escape' key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Handle adding wallet badge
  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newWalletName.trim();
    const cleanAddress = newWalletAddress.trim();
    
    if (!cleanName || !cleanAddress) {
      setErrorText("Nama dan address dompet harus diisi!");
      return;
    }
    
    if (wallets.some((w) => w.name.toLowerCase() === cleanName.toLowerCase())) {
      setErrorText("Dompet/Wallet dengan nama ini sudah terdaftar!");
      return;
    }
    setErrorText("");
    
    const newWallet: WalletItem = {
      id: `wallet-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: cleanName,
      address: cleanAddress
    };
    
    setWallets([...wallets, newWallet]);
    setNewWalletName("");
    setNewWalletAddress("");
  };

  // Handle deleting wallet badge
  const handleRemoveWallet = (walletId: string) => {
    setWallets(wallets.filter((w) => w.id !== walletId));
  };

  // Handle adding link chip
  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newLinkLabel.trim();
    let url = newLinkUrl.trim();

    if (!label || !url) {
      setErrorText("Nama sosial dan URL tautan harus diisi!");
      return;
    }

    // Auto prepend https if omitted
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }

    const newLink: LinkItem = {
      id: `link-sub-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      label,
      url
    };

    setErrorText("");
    setLinks([...links, newLink]);
    setNewLinkLabel("");
    setNewLinkUrl("");
  };

  // Handle removing link chip
  const handleRemoveLink = (linkId: string) => {
    setLinks(links.filter((l) => l.id !== linkId));
  };

  // Validate and submit changes
  const handleSubmit = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      setErrorText("Nama profil tidak boleh kosong!");
      return;
    }

    const savedProfile: Profile = {
      id: profile ? profile.id : `profile-${Date.now()}`,
      name: cleanName,
      emoji,
      wallets,
      links
    };

    onSave(savedProfile);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <React.Fragment>
          {/* Backdrop Blur overlay */}
          <motion.div
            id="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-50 flex justify-end cursor-pointer"
          >
            {/* Sliding Panel (Drawer) from right */}
            <motion.div
              id="modal-drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()} // Prevent close on self-clicks
              className="bg-[#FAFAF9] dark:bg-stone-950 h-full w-full max-w-lg shadow-2xl relative flex flex-col justify-between z-55 cursor-default overflow-hidden border-l border-stone-200 dark:border-stone-800"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-900">
                <div>
                  <h2 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-1.5 font-display">
                    {profile ? "Kelola Profil" : "Tambah Profil"}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    {profile ? "Ubah detail, wallet, dan link sosial" : "Buat identitas profil baru"}
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-400 dark:text-stone-300 hover:text-stone-600 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </motion.button>
              </div>

              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5 no-scrollbar">
                
                {/* Visual validations warning */}
                {errorText && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3.5 rounded-xl border border-rose-100 bg-rose-50 text-xs text-rose-700 font-medium"
                  >
                    ⚠️ {errorText}
                  </motion.div>
                )}

                {/* Section A: Name */}
                <div className="space-y-2">
                  <label htmlFor="profile-name" className="text-xs font-semibold font-mono text-stone-500 uppercase tracking-wider block">
                    Nama Profil
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap atau identitas"
                    maxLength={40}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 font-medium focus:outline-hidden focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100 focus:border-stone-900 dark:focus:border-stone-100 transition-all text-sm shadow-sm"
                  />
                </div>

                {/* Section B: Emoji Choice */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold font-mono text-stone-500 uppercase tracking-wider block">
                    Pilih Avatar Emoji
                  </span>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center text-3xl shadow-sm select-none">
                      {emoji}
                    </div>
                    {/* Horizontal palette */}
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_EMOJIS.map((emo) => (
                        <motion.button
                          key={emo}
                          type="button"
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setEmoji(emo)}
                          className={`w-9 h-9 text-lg rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                            emoji === emo 
                              ? "bg-stone-900 dark:bg-stone-100 shadow-sm text-white dark:text-stone-900 scale-110 border-stone-900 dark:border-stone-100" 
                              : "bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-700 border-stone-200 dark:border-stone-700"
                          }`}
                        >
                          {emo}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Section C: Wallets (Badges) */}
                <div className="space-y-3">
                  <label htmlFor="wallet-name" className="text-xs font-semibold font-mono text-stone-500 uppercase tracking-wider block">
                    Daftar blockchain Wallet
                  </label>
                  
                  {/* Inline Form to add */}
                  <form onSubmit={handleAddWallet} className="space-y-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 rounded-xl">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        id="wallet-name"
                        type="text"
                        value={newWalletName}
                        onChange={(e) => setNewWalletName(e.target.value)}
                        placeholder="Nama (Mis. Phantom)"
                        className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAFAF9] dark:bg-stone-800 placeholder-stone-400 dark:placeholder-stone-500 font-medium text-xs dark:text-stone-200 focus:outline-hidden focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100 transition-all shadow-sm"
                      />
                      <input
                        id="wallet-address"
                        type="text"
                        value={newWalletAddress}
                        onChange={(e) => setNewWalletAddress(e.target.value)}
                        placeholder="Address (0x...)"
                        className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAFAF9] dark:bg-stone-800 placeholder-stone-400 dark:placeholder-stone-500 font-medium text-xs dark:text-stone-200 focus:outline-hidden focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100 transition-all shadow-sm"
                      />
                    </div>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Dompet</span>
                    </motion.button>
                  </form>

                  {/* Badges Collection */}
                  <div className="border border-dashed border-stone-200 dark:border-stone-700 rounded-xl p-3 bg-white dark:bg-stone-900 min-h-[56px]">
                    <AnimatePresence mode="popLayout">
                      {wallets.length === 0 ? (
                        <motion.p 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-xs text-stone-400 dark:text-stone-500 italic text-center py-2.5"
                        >
                          Belum ada dompet terdaftar.
                        </motion.p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {wallets.map((wallet) => (
                            <motion.span
                              layout
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                              key={wallet.id}
                              className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-200"
                            >
                              <WalletIcon className="w-3 h-3 text-stone-400 dark:text-stone-500" />
                              <span className="flex flex-col items-start leading-none gap-0.5">
                                <span>{wallet.name}</span>
                                <span className="text-[9px] font-mono text-stone-400 dark:text-stone-500 max-w-[80px] truncate">{wallet.address}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveWallet(wallet.id)}
                                className="w-4 h-4 ml-1 rounded-full flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950/50 text-stone-400 dark:text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                                title="Hapus"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </motion.span>
                          ))}
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Section D: Social Links */}
                <div className="space-y-3">
                  <span className="text-xs font-semibold font-mono text-stone-500 uppercase tracking-wider block">
                    Tautan Sosial Kreator
                  </span>

                  {/* Inline Form to add link */}
                  <form onSubmit={handleAddLink} className="space-y-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 rounded-xl">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        id="link-label"
                        type="text"
                        value={newLinkLabel}
                        onChange={(e) => setNewLinkLabel(e.target.value)}
                        placeholder="Label (Mis: Twitter)"
                        className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAFAF9] dark:bg-stone-800 placeholder-stone-400 dark:placeholder-stone-500 font-medium text-xs dark:text-stone-200 focus:outline-hidden focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100 transition-all shadow-sm"
                      />
                      <input
                        id="link-url"
                        type="text"
                        value={newLinkUrl}
                        onChange={(e) => setNewLinkUrl(e.target.value)}
                        placeholder="URL (github.com/...)"
                        className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAFAF9] dark:bg-stone-800 placeholder-stone-400 dark:placeholder-stone-500 font-medium text-xs dark:text-stone-200 focus:outline-hidden focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100 transition-all shadow-sm"
                      />
                    </div>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Tautan</span>
                    </motion.button>
                  </form>

                  {/* Links List Display */}
                  <div className="border border-dashed border-stone-200 dark:border-stone-700 rounded-xl p-3 bg-white dark:bg-stone-900 min-h-[64px]">
                    <AnimatePresence mode="popLayout">
                      {links.length === 0 ? (
                        <motion.p 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-xs text-stone-400 dark:text-stone-500 italic text-center py-3"
                        >
                          Belum ada tautan terdaftar.
                        </motion.p>
                      ) : (
                        <div className="space-y-2">
                          {links.map((link) => (
                            <motion.div
                              layout
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                              key={link.id}
                              className="flex items-center justify-between border border-stone-200 dark:border-stone-700 bg-[#FAFAF9] dark:bg-stone-800 rounded-xl p-2 px-3 shadow-sm"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <Globe className="w-4 h-4 text-stone-400 dark:text-stone-500 select-none flex-shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 leading-tight truncate">
                                    {link.label}
                                  </p>
                                  <p className="text-[10px] text-stone-400 dark:text-stone-500 font-mono truncate max-w-[240px]">
                                    {link.url}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveLink(link.id)}
                                className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 flex items-center justify-center transition-colors cursor-pointer"
                                title="Hapus tautan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

              </div>

              {/* Sticky bottom save bar */}
              <div className="p-5 border-t border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md sticky bottom-0">
                <motion.button
                  id="save-profile-btn"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmit}
                  className="w-full py-3 bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 font-medium text-sm rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all focus:outline-hidden focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100 cursor-pointer"
                >
                  <span>{profile ? "Simpan Perubahan" : "Simpan Profil"}</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
