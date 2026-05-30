import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Layers, RefreshCw, Info, SearchX, Plus, Moon, Sun, Users, Wallet, Link2 } from "lucide-react";

import Navbar from "./components/Navbar";
import ProfileCard from "./components/ProfileCard";
import CrudModal from "./components/CrudModal";
import EmptyStateIllustration from "./components/EmptyStateIllustration";
import { Profile } from "./types";
import { INITIAL_PROFILES } from "./data";

const LOCAL_STORAGE_KEY = "linkwallet_db_v3";

export default function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"cozy" | "compact">("cozy");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("theme") as "light" | "dark") || "light";
  });

  // Effect to apply theme class
  useEffect(() => {
    localStorage.setItem("theme", theme);
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // Modal open states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  // Success Notification
  const [notification, setNotification] = useState<{ type: "success" | "danger" | "info"; message: string } | null>(null);

  // Load from database on mount
  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await fetch('/api/profiles');
        if (response.ok) {
          const data = await response.json();
          setProfiles(data);
        }
      } catch (e) {
        console.error("Gagal memuat dari database:", e);
      }
    };
    fetchProfiles();
  }, []);

  // Computed filtered profiles
  const filteredProfiles = useMemo(() => {
    if (!searchQuery.trim()) return profiles;
    const lowerQ = searchQuery.toLowerCase();
    
    return profiles.filter((p) => {
      // match name
      if (p.name.toLowerCase().includes(lowerQ)) return true;
      // match wallet name or address
      if (p.wallets?.some((w) => w.name.toLowerCase().includes(lowerQ) || w.address.toLowerCase().includes(lowerQ))) return true;
      // match links label
      if (p.links?.some((l) => l.label.toLowerCase().includes(lowerQ))) return true;
      return false;
    });
  }, [profiles, searchQuery]);

  // Show transient notifications
  const triggerNotification = (type: "success" | "danger" | "info", message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Close notifications
  const dismissNotification = () => {
    setNotification(null);
  };

  // Triggered when "+ Add Profile" is clicked
  const handleOpenAddModal = () => {
    setSelectedProfile(null);
    setIsModalOpen(true);
  };

  // Triggered when "Kelola" (Manage) on card is clicked
  const handleOpenEditModal = (profile: Profile) => {
    setSelectedProfile(profile);
    setIsModalOpen(true);
  };

  // Save profile from modal
  const handleSaveProfile = async (savedProfile: Profile) => {
    const exists = profiles.some((p) => p.id === savedProfile.id);
    if (exists) {
      // Update existing
      try {
        const res = await fetch(`/api/profiles/${savedProfile.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(savedProfile)
        });
        if (res.ok) {
          setProfiles(profiles.map((p) => (p.id === savedProfile.id ? savedProfile : p)));
          triggerNotification("success", `Profil "${savedProfile.name}" berhasil diperbarui.`);
        }
      } catch (e) {
         triggerNotification("danger", `Gagal memperbarui: ${e}`);
      }
    } else {
      // Add new
      try {
        const res = await fetch('/api/profiles', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(savedProfile)
        });
        if (res.ok) {
          setProfiles([...profiles, savedProfile]);
          triggerNotification("success", `Profil "${savedProfile.name}" berhasil dibuat.`);
        }
      } catch(e) {
          triggerNotification("danger", `Gagal membuat: ${e}`);
      }
    }
  };

  // Delete profile from card hover trigger
  const handleDeleteProfile = async (profileId: string) => {
    const target = profiles.find((p) => p.id === profileId);
    if (!target) return;

    if (window.confirm(`Apakah Anda yakin ingin menghapus profil "${target.name}"?`)) {
      try {
        const res = await fetch(`/api/profiles/${profileId}`, { method: 'DELETE' });
        if (res.ok) {
          setProfiles(profiles.filter((p) => p.id !== profileId));
          triggerNotification("danger", `Profil "${target.name}" telah dihapus.`);
        }
      } catch (e) {
        triggerNotification("danger", `Gagal menghapus profil.`);
      }
    }
  };

  // Reset profiles back to original mock setup
  const handleResetDB = async () => {
    if (window.confirm("Hapus semua data dalam database? (Warning: This resets the entire DB)")) {
      try {
        const res = await fetch('/api/reset', { method: 'DELETE' });
        if (res.ok) {
           setProfiles([]);
           triggerNotification("info", "Data dashboard berhasil di-reset.");
        }
      } catch(e) {
         triggerNotification("danger", "Gagal mereset database.");
      }
    }
  };

  const totalProfiles = profiles.length;
  const totalWallets = profiles.reduce((acc, profile) => acc + (profile.wallets?.length || 0), 0);
  const totalLinks = profiles.reduce((acc, profile) => acc + (profile.links?.length || 0), 0);

  return (
    <div className="min-h-screen bg-[#FAFAF9] dark:bg-stone-950 text-stone-900 dark:text-stone-100 selection:bg-stone-200 dark:selection:bg-stone-800 selection:text-stone-900 dark:selection:text-stone-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* Universal Search Header */}
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-[1600px] mx-auto px-4 py-6 w-full flex flex-col">
        
        {/* Toast notifications */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              onClick={dismissNotification}
              className={`bottom-4 right-4 fixed z-50 p-3 rounded-xl border flex items-center gap-2 cursor-pointer shadow-lg w-[300px] transition-colors ${
                notification.type === "success" || notification.type === "info" 
                  ? "bg-[#FAFAF9] dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100" 
                  : "bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900/50 text-rose-800 dark:text-rose-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm select-none">
                  {notification.type === "success" ? "✅" : notification.type === "danger" ? "🗑️" : "ℹ️"}
                </span>
                <p className="text-xs font-medium font-sans">{notification.message}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Statistics Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
            <div>
              <p className="text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-1 font-mono">Total Profil</p>
              <h3 className="text-3xl font-bold text-stone-900 dark:text-stone-100 font-display">{totalProfiles}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
            <div>
              <p className="text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-1 font-mono">Total Dompet</p>
              <h3 className="text-3xl font-bold text-stone-900 dark:text-stone-100 font-display">{totalWallets}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-500/20 flex items-center justify-center">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
            <div>
              <p className="text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-1 font-mono">Total Tautan</p>
              <h3 className="text-3xl font-bold text-stone-900 dark:text-stone-100 font-display">{totalLinks}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-center">
              <Link2 className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card Grid */}
        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 mb-4 pb-3">
            <h2 className="text-lg font-medium text-stone-800 dark:text-stone-200 flex items-center gap-2 font-display">
              <Layers className="w-4.5 h-4.5 text-stone-400 dark:text-stone-500" />
              <span>{searchQuery ? "Hasil Pencarian" : "Profil Tersimpan"}</span>
              {searchQuery && <span className="ml-2 px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 text-xs">{filteredProfiles.length} ditemukan</span>}
            </h2>
            
            <div className="flex items-center gap-3 text-xs">
              <button
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                className="p-1.5 sm:p-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors shadow-sm cursor-pointer"
                title={theme === "light" ? "Beralih ke mode gelap" : "Beralih ke mode terang"}
              >
                {theme === "light" ? <Moon className="w-4 sm:w-4.5 h-4 sm:h-4.5" /> : <Sun className="w-4 sm:w-4.5 h-4 sm:h-4.5" />}
              </button>
              {profiles.length > 0 && (
                <div className="hidden sm:flex items-center bg-stone-100 dark:bg-stone-800 p-0.5 rounded-lg mr-1 border border-stone-200 dark:border-stone-700">
                  <button
                    onClick={() => setViewMode("cozy")}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === "cozy" ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm" : "text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"}`}
                  >
                    Cozy
                  </button>
                  <button
                    onClick={() => setViewMode("compact")}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === "compact" ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm" : "text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"}`}
                  >
                    Compact
                  </button>
                </div>
              )}
              {profiles.length > 0 && (
                <button
                  onClick={handleResetDB}
                  className="hidden sm:inline-flex items-center gap-1.5 font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors py-1.5 px-2.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer border border-transparent dark:hover:border-stone-700"
                  title="Kembalikan data default"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Dashboard</span>
                </button>
              )}
              <motion.button
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleOpenAddModal}
                className="inline-flex items-center gap-1.5 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 px-4 py-2 rounded-full shadow-sm hover:shadow-md hover:bg-stone-800 dark:hover:bg-white transition-all duration-300 ease-out font-medium text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Tambah Profil</span>
              </motion.button>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {profiles.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="border border-dashed border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50 rounded-3xl p-10 sm:p-16 text-center space-y-6 shadow-xs flex flex-col items-center justify-center max-w-2xl mx-auto w-full"
              >
                <EmptyStateIllustration />
                <div>
                  <h3 className="font-medium text-stone-800 dark:text-stone-200 text-xl font-display mt-2">Belum Ada Profil</h3>
                  <p className="text-stone-500 dark:text-stone-400 text-sm max-w-sm mx-auto leading-relaxed mt-2">
                    Mulai dengan menambahkan identitas kreator baru Anda untuk mulai mengelola portfolio dan tautan dompet digital.
                  </p>
                </div>
                <div className="pt-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleOpenAddModal}
                    className="inline-flex items-center gap-2 text-sm font-semibold bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 px-6 py-3 rounded-xl cursor-pointer shadow-sm transition-colors"
                  >
                    Tambah Profil Pertama
                  </motion.button>
                </div>
              </motion.div>
            ) : filteredProfiles.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-20 text-center flex flex-col items-center justify-center"
              >
                <SearchX className="w-10 h-10 text-stone-300 dark:text-stone-700 mb-3" />
                <h3 className="text-stone-800 dark:text-stone-200 font-medium text-lg font-display">Tidak ditemukan</h3>
                <p className="text-stone-500 dark:text-stone-400 text-sm mt-1 max-w-sm">
                  Kami tidak dapat menemukan kreator, wallet, atau link yang cocok dengan "{searchQuery}".
                </p>
                <button
                  onClick={() => setSearchQuery("")}
                  className="mt-6 text-sm font-semibold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-300 dark:decoration-stone-700 hover:decoration-stone-900 dark:hover:decoration-stone-100 transition-colors cursor-pointer"
                >
                  Hapus Pencarian
                </button>
              </motion.div>
            ) : (
              <motion.div 
                layout
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProfiles.map((profile, index) => (
                    <ProfileCard
                      key={profile.id}
                      profile={profile}
                      index={index}
                      viewMode={viewMode}
                      onEdit={() => handleOpenEditModal(profile)}
                      onDelete={() => handleDeleteProfile(profile.id)}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Info panel / Footer */}
          <footer className="mt-auto border-t border-stone-200 dark:border-stone-800 pt-6 pb-6 text-stone-400 dark:text-stone-500 text-xs flex flex-col sm:flex-row items-center sm:justify-between gap-4">
            <div className="flex items-center gap-1.5 font-medium leading-none">
              <Info className="w-4 h-4 text-stone-300 dark:text-stone-600 select-none" />
              <span>Data tersimpan dengan aman pada peramban lokal Anda.</span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-stone-400 dark:text-stone-500">
              © 2026 LinkWallet.
            </p>
          </footer>

      </main>

      {/* Setup the CRUD slide-out Side Drawer Modal */}
      <CrudModal
        isOpen={isModalOpen}
        profile={selectedProfile}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveProfile}
      />

    </div>
  );
}
