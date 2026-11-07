
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DNAVault } from './DNAVault';
import { Studio } from './Studio';
import { CopyForge } from './CopyForge';
import { Casting } from './Casting';
import { Motion } from './Motion';
import { MediaVault } from './MediaVault';
import { FlightManual } from './FlightManual';
import { MarketingPage } from './MarketingPage';
import { Whiteboard } from './Whiteboard';
import { StrategyHub } from './StrategyHub'; 
import { AccountSettingsPanel } from './AccountSettingsPanel';
import { VaultLanding } from './VaultLanding';
import { VaultDoors } from './VaultDoors';
import { MobileGate } from './MobileGate';
import { DesignLab } from './DesignLab'; 
import { CanvasEditor } from './CanvasEditor';
import { AppsPage } from './AppsPage';
import { AudioLab } from './AudioLab';
import { HomeDashboard } from './HomeDashboard';
import { LogoSandbox } from './LogoSandbox';
import { KaiAssistant } from './KaiAssistant';
import { SystemLog } from './SystemLog';
import { QuickStartOverlay } from './QuickStartOverlay'; // NEW IMPORT
import { LandingPage } from './LandingPage'; // NEW IMPORT
import { BrandDNA, AppMode, VirtualModel, PosePreset, ExpressionPreset, UserQuota, StudioTask, AppSettings } from '../types';
import { MOCK_BRANDS, VIRTUAL_MODELS, POSE_PRESETS, EXPRESSION_PRESETS, GUEST_BRAND } from '../constants';
import { StorageService } from '../services/storageService';
import { ToastProvider, useToast } from './ToastSystem';
import { ConfirmProvider, useConfirm } from './ConfirmDialog';
import { exportFullWorkspace } from '../utils/exportUtils';

// --- LOGO COMPONENT (The Hyper Prism) ---
const HyperPrismLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 100 100" className={className}>
        <defs>
            <linearGradient id="prismGradApp" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="50%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
        </defs>
        <path 
            d="M50 15 L85 50 L50 85 L15 50 Z" 
            fill="none" 
            stroke="url(#prismGradApp)" 
            strokeWidth="8"
            strokeLinejoin="round"
        />
        <path 
            d="M50 15 L50 85 M15 50 L85 50" 
            stroke="url(#prismGradApp)" 
            strokeWidth="4" 
            opacity="0.5"
        />
        <circle cx="50" cy="50" r="6" fill="white" />
    </svg>
);

const DemoBadge = ({ onExit }: { onExit: () => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div 
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 100, opacity: 0 }}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      className="fixed bottom-6 right-6 z-[100] flex flex-col items-end"
    >
      <motion.div 
        layout
        className="bg-indigo-600/80 backdrop-blur-2xl border border-white/20 rounded-2xl p-3 shadow-[0_0_40px_rgba(79,70,229,0.5)] cursor-pointer transition-all flex items-center gap-3 overflow-hidden"
        style={{ height: '52px' }}
      >
        <div className="flex-shrink-0 flex items-center gap-3 px-1">
           <div className="relative flex h-3 w-3">
             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
             <span className="relative inline-flex rounded-full h-3 w-3 bg-white shadow-[0_0_15px_rgba(255,255,255,1)]"></span>
           </div>
           {!isExpanded && (
             <div className="flex flex-col">
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white leading-none">Demo Mode</span>
               <span className="text-[7px] font-bold text-indigo-200 uppercase tracking-widest mt-0.5">Restricted</span>
             </div>
           )}
        </div>
        
        <AnimatePresence mode="wait">
          {isExpanded && (
            <motion.div 
              key="expanded"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-6 pr-2 whitespace-nowrap"
            >
              <div className="h-8 w-px bg-white/10 mx-1"></div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest text-white">Full Access Locked</span>
                <span className="text-[8px] font-medium text-indigo-100/70 uppercase tracking-wider">License Required for Export</span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onExit();
                }}
                className="px-4 py-2 bg-white text-black text-[9px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all active:scale-95 shadow-xl"
              >
                Unlock Full OS
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

const InnerApp = () => {
  // Check URL query param e.g. ?view=landing or ?view=app or #landing URL parameter
  const checkInitialLandingView = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const view = params.get('view') || params.get('page');
      if (view === 'landing') return true;
      if (view === 'app' || view === 'cockpit' || view === 'dashboard') return false;
      if (window.location.hash === '#landing') return true;
      // Dedicated domain routing: trykairos shows landing, app-kairos shows app
      if (window.location.hostname.includes('trykairos')) return true;
      if (window.location.hostname.includes('app-kairos')) return false;
    }
    return false;
  };

  const [showLandingPage, setShowLandingPage] = useState<boolean>(checkInitialLandingView);

  const navigateToView = (landing: boolean) => {
    setShowLandingPage(landing);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (landing) {
        url.searchParams.set('view', 'landing');
        url.hash = '';
      } else {
        url.searchParams.delete('view');
        url.searchParams.delete('page');
        if (url.hash === '#landing') url.hash = '';
      }
      const newUrl = url.pathname + (url.search ? url.search : '') + (url.hash ? url.hash : '');
      window.history.pushState({}, '', newUrl);
    }
  };

  useEffect(() => {
    const handleLocationChange = () => {
      setShowLandingPage(checkInitialLandingView());
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // In Community Edition, full cockpit is unlocked by default
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const [currentMode, setCurrentMode] = useState<AppMode>('landing');
  const [availableBrands, setAvailableBrands] = useState<BrandDNA[]>(MOCK_BRANDS);
  const [selectedBrandId, setSelectedBrandId] = useState<string>(MOCK_BRANDS[0].id);
  
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null);

  // DIRTY STATE TRACKING
  const [hasUnsavedWork, setHasUnsavedWork] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCommandPanelOpen, setIsCommandPanelOpen] = useState(false);
  // Replaced simple help with Kai
  const [isKaiOpen, setIsKaiOpen] = useState(false); 
  
  // Floating Tooltip State
  const [hoveredTooltip, setHoveredTooltip] = useState<{ label: string; top: number; left: number; isBeta?: boolean; isSoon?: boolean } | null>(null);
  
  // Global User Profile State
  const [userProfile, setUserProfile] = useState<{ name: string; avatar: string | null }>({
      name: 'Creative Director',
      avatar: null
  });

  const { addToast } = useToast();
  const { confirm } = useConfirm();
  
  const [tasks, setTasks] = useState<StudioTask[]>([]);

  const [quota, setQuota] = useState<UserQuota>({
      credits: 999999,
      maxCredits: 999999,
      plan: 'pro'
  });

  const [isVaultTransitioning, setIsVaultTransitioning] = useState(false);
  const [pendingMode, setPendingMode] = useState<AppMode | null>(null);

  const [settings, setSettings] = useState<AppSettings>({
      autoSave: true,
      highFidelity: false,
      gridSnapping: true,
      navigationLayout: 'top-bar' // Default
  });

  const isUtilityMode = currentMode === 'guide' || currentMode === 'landing' || currentMode === 'marketing' || currentMode === 'logo-test' || currentMode === 'system-log';
  const showSidebar = settings.navigationLayout === 'sidebar' && !isUtilityMode;
  const showTopBar = settings.navigationLayout === 'top-bar' && !isUtilityMode;

  // Navigation Visibility State
  const [showCommandTab, setShowCommandTab] = useState(false);

  // Top Navigation Horizontal Scroll Indicators
  const navScrollRef = useRef<HTMLElement>(null);
  const [canScrollNavLeft, setCanScrollNavLeft] = useState(false);
  const [canScrollNavRight, setCanScrollNavRight] = useState(false);

  const checkNavScroll = useCallback(() => {
    const el = navScrollRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 1;
    setCanScrollNavLeft(hasOverflow && el.scrollLeft > 4);
    setCanScrollNavRight(hasOverflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    if (showLandingPage || !showTopBar) return;

    checkNavScroll();
    const timer = setTimeout(() => {
      checkNavScroll();
    }, 100);

    const handleResize = () => checkNavScroll();
    window.addEventListener('resize', handleResize);
    const el = navScrollRef.current;
    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => checkNavScroll());
      observer.observe(el);
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [checkNavScroll, showCommandTab, showLandingPage, showTopBar]);

  // Smoothly scroll active tab into view when navigating
  useEffect(() => {
    if (!showTopBar || showLandingPage || !navScrollRef.current) return;
    const activeTab = navScrollRef.current.querySelector(`[data-nav-mode="${currentMode}"]`) as HTMLElement | null;
    if (activeTab) {
      activeTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      const timer = setTimeout(checkNavScroll, 350);
      return () => clearTimeout(timer);
    }
  }, [currentMode, showTopBar, showLandingPage, checkNavScroll]);

  const [models, setModels] = useState<VirtualModel[]>(VIRTUAL_MODELS);
  const [poses, setPoses] = useState<PosePreset[]>(POSE_PRESETS);
  const [expressions, setExpressions] = useState<ExpressionPreset[]>(EXPRESSION_PRESETS);

  const currentBrand = selectedBrandId === 'guest' 
      ? GUEST_BRAND 
      : availableBrands.find(b => b.id === selectedBrandId) || availableBrands[0];

  const importProjectRef = useRef<HTMLInputElement>(null);
  const commandPanelRef = useRef<HTMLDivElement>(null);
  const kaiRef = useRef<HTMLDivElement>(null);
  const sidebarLogoRef = useRef<HTMLButtonElement>(null);

  const handleExportData = async () => {
    try {
      const data = {
        brands: availableBrands,
        models,
        poses,
        expressions,
        settings,
        userProfile,
        version: '4.0.0'
      };
      
      addToast('Preparing Full Workspace Export...', 'info');
      await exportFullWorkspace(data, (msg) => {
        // Optional: Could update a progress toast here if we had an updateToast function
        console.log(msg);
      });
      
      addToast('Workspace exported successfully', 'success');
    } catch (err) {
      console.error('Export failed', err);
      addToast('Failed to export workspace', 'error');
    }
  };

  const handleImportData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (file.name.endsWith('.zip')) {
        addToast('Extracting Workspace Archive...', 'info');
        const JSZip = (await import('jszip')).default;
        const zip = await JSZip.loadAsync(file);
        
        // 1. Restore State
        const stateFile = zip.file('kairos_state.json');
        if (stateFile) {
          const stateContent = await stateFile.async('string');
          const data = JSON.parse(stateContent);
          if (data.brands) setAvailableBrands(data.brands);
          if (data.models) setModels(data.models);
          if (data.poses) setPoses(data.poses);
          if (data.expressions) setExpressions(data.expressions);
          if (data.settings) setSettings(data.settings);
          if (data.userProfile) setUserProfile(data.userProfile);
        }

        // 2. Restore Campaigns
        const campaignsFile = zip.file('kairos_campaigns.json');
        if (campaignsFile) {
          const campaignsContent = await campaignsFile.async('string');
          const campaigns = JSON.parse(campaignsContent);
          for (const campaign of campaigns) {
            await StorageService.saveCampaign(campaign);
          }
        }

        // 3. Restore Assets
        const indexFile = zip.file('kairos_assets_index.json');
        if (indexFile) {
          const indexContent = await indexFile.async('string');
          const assetIndex = JSON.parse(indexContent);
          
          for (const asset of assetIndex) {
            if (asset.url && asset.url.startsWith('assets/')) {
              const assetFile = zip.file(asset.url);
              if (assetFile) {
                // Determine mime type from extension
                const ext = asset.url.split('.').pop()?.toLowerCase();
                let mimeType = 'application/octet-stream';
                if (ext === 'png') mimeType = 'image/png';
                else if (ext === 'jpg' || ext === 'jpeg') mimeType = 'image/jpeg';
                else if (ext === 'webp') mimeType = 'image/webp';
                else if (ext === 'mp4') mimeType = 'video/mp4';
                else if (ext === 'mp3') mimeType = 'audio/mpeg';

                const base64Data = await assetFile.async('base64');
                asset.url = `data:${mimeType};base64,${base64Data}`;
              }
            }
            await StorageService.saveAsset(asset);
          }
        }
        
        addToast('Workspace restored successfully', 'success');
      } else {
        // Fallback for old .cockpit JSON files
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const content = event.target?.result as string;
            const data = JSON.parse(content);
            
            if (data.brands) setAvailableBrands(data.brands);
            if (data.models) setModels(data.models);
            if (data.poses) setPoses(data.poses);
            if (data.expressions) setExpressions(data.expressions);
            if (data.settings) setSettings(data.settings);
            if (data.userProfile) setUserProfile(data.userProfile);
            
            addToast('Legacy data imported successfully', 'success');
            if (importProjectRef.current) importProjectRef.current.value = '';
          } catch (err) {
            console.error('Import failed', err);
            addToast('Invalid backup file', 'error');
          }
        };
        reader.readAsText(file);
        return; // Early return to avoid resetting input below
      }
    } catch (err) {
      console.error('Import failed', err);
      addToast('Failed to import data', 'error');
    }
    
    if (importProjectRef.current) importProjectRef.current.value = '';
  };

  useEffect(() => {
    const initStorage = async () => {
        try {
            await StorageService.init();
        } catch (err) {
            console.error("Storage init failed", err);
        }
    };
    initStorage();
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
        if (commandPanelRef.current && !commandPanelRef.current.contains(e.target as Node)) {
            setIsCommandPanelOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const triggerVaultTransition = (targetMode: AppMode) => {
    setPendingMode(targetMode);
    setIsVaultTransitioning(true);
  };

  // --- SAFE NAVIGATION LOGIC ---
  const confirmNavigation = async (action: () => void) => {
      // Define modes that are considered "Active Workspaces" where data might be lost
      const activeWorkspaces: AppMode[] = ['studio', 'sandbox', 'copy-forge', 'motion', 'design', 'editor', 'strategy', 'whiteboard', 'casting'];
      
      // Only confirm if current mode is an active workspace AND work has been done
      if (activeWorkspaces.includes(currentMode) && hasUnsavedWork) {
          const proceed = await confirm({
              title: "Switch Workspace?",
              message: "You have unsaved changes in this module. Moving to a new workspace will reset your current progress.",
              confirmLabel: "Switch Workspace",
              variant: "danger"
          });
          if (!proceed) return;
      }
      
      // If proceeding, clear dirty state for the new workspace
      setHasUnsavedWork(false);
      action();
  };

  const handleLogoClick = () => {
      confirmNavigation(() => {
          // Reveal Command Tab if hidden
          if (!showCommandTab) setShowCommandTab(true);
          triggerVaultTransition('home');
      });
  };

  const handleTransitionComplete = () => {
    if (pendingMode) {
      setCurrentMode(pendingMode);
      setPendingMode(null);
      setTimeout(() => {
        setIsVaultTransitioning(false);
      }, 50);
    }
  };

  const handleUpdateBrand = (updatedBrand: BrandDNA) => {
    setAvailableBrands(prev => prev.map(b => b.id === updatedBrand.id ? updatedBrand : b));
  };

  const handleAddBrand = (newBrand: BrandDNA) => {
    setAvailableBrands(prev => [...prev, newBrand]);
    setSelectedBrandId(newBrand.id);
  };

  const handleDeleteBrand = async (id: string) => {
    if (id === 'default-cockpit') {
        addToast("Cannot delete the default system brand.", 'error');
        return;
    }
    
    const shouldDelete = await confirm({
        title: "Delete Brand Identity?",
        message: "This action cannot be undone. All associated brand configurations will be lost.",
        variant: 'danger',
        confirmLabel: 'Delete'
    });

    if (shouldDelete) {
        setAvailableBrands(prev => prev.filter(b => b.id !== id));
        if (selectedBrandId === id) {
            setSelectedBrandId(MOCK_BRANDS[0].id); 
        }
        addToast("Brand identity deleted.", 'success');
    }
  };

  const handleAddModel = (newModel: VirtualModel) => {
    setModels(prev => {
        const exists = prev.find(m => m.id === newModel.id);
        if (exists) {
            return prev.map(m => m.id === newModel.id ? newModel : m);
        }
        return [...prev, newModel];
    });
  };

  const handleAddPose = (newPose: PosePreset) => {
    setPoses(prev => [...prev, newPose]);
  };

  const handleAddExpression = (newExp: ExpressionPreset) => {
    setExpressions(prev => [...prev, newExp]);
  };

  const handleAddTask = (label: string) => {
    setTasks(prev => [{ id: Date.now().toString(), label, isActive: true, timestamp: Date.now() }, ...prev]);
  };
  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, isActive: !t.isActive } : t));
  };
  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleConsumeCredits = (_amount: number) => {
      // In Community Edition, BYOK operates with unlimited credits
  };

  // Helper to mark workspace as dirty
  const markDirty = () => setHasUnsavedWork(true);

  // --- NAVIGATION CONFIG ---
  const NAV_ITEMS: { mode: AppMode, label: string, icon: React.ReactNode, isBeta?: boolean, isSoon?: boolean, hidden?: boolean }[] = [
      // GROUP 1: CORE
      { mode: 'home', label: 'Command', hidden: !showCommandTab, icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg> },
      { mode: 'strategy', label: 'Assistant', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg> },
      { mode: 'studio', label: 'Studio', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg> },
      { mode: 'sandbox', label: 'Sandbox', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> },
      { mode: 'copy-forge', label: 'Copy Forge', isBeta: true, icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg> },
      { mode: 'whiteboard', label: 'Whiteboard', isBeta: true, icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg> },
      { mode: 'audio', label: 'Audio', isSoon: true, icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"></path></svg> },
      
      // GROUP 2: LABS
      { mode: 'editor', label: 'S-Editor', isSoon: true, icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg> },
      { mode: 'design', label: 'Design Lab', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path></svg> },
      { mode: 'motion', label: 'Motion', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg> },
      { mode: 'logo-test', label: 'Identity Lab', hidden: true, icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg> },
      
      // GROUP 3: ASSETS
      { mode: 'vault', label: 'DNA Vault', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg> },
      { mode: 'casting', label: 'Casting', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg> },
      { mode: 'media-vault', label: 'Media', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg> },
      
      // GROUP 4: INTEGRATIONS
      { mode: 'apps', label: 'Apps', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg> },
  ];

  const TopNavItem = ({ mode, label, icon, isBeta, isSoon }: { mode: AppMode, label: string, icon: React.ReactNode, isBeta?: boolean, isSoon?: boolean }) => (
    <button 
      data-nav-mode={mode}
      onClick={() => confirmNavigation(() => setCurrentMode(mode))}
      className={`h-9 px-4 rounded-md flex items-center gap-2 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
        currentMode === mode 
        ? 'bg-cockpit-surface text-white shadow-sm ring-1 ring-white/5' 
        : 'text-cockpit-subtext hover:text-white hover:bg-white/5'
      }`}
    >
      {icon}
      <span>{label}</span>
      {isBeta && (
          <span className="ml-1 text-[7px] font-bold bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/20 tracking-wider">BETA</span>
      )}
      {isSoon && (
          <span className="ml-1 text-[7px] font-bold bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/20 tracking-wider">SOON</span>
      )}
    </button>
  );

  const VerticalNavItem = ({ mode, label, icon, isBeta, isSoon }: { mode: AppMode, label: string, icon: React.ReactNode, isBeta?: boolean, isSoon?: boolean }) => {
      const btnRef = useRef<HTMLButtonElement>(null);
      
      const handleMouseEnter = () => {
          if (btnRef.current) {
              const rect = btnRef.current.getBoundingClientRect();
              setHoveredTooltip({
                  label,
                  isBeta,
                  isSoon,
                  top: rect.top + (rect.height / 2),
                  left: rect.right + 12
              });
          }
      };

      const handleMouseLeave = () => {
          setHoveredTooltip(null);
      };

      return (
          <button 
            ref={btnRef}
            onClick={() => confirmNavigation(() => { setCurrentMode(mode); setHoveredTooltip(null); })}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="group relative w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 hover:bg-white/5"
          >
              {/* Active Indicator */}
              {currentMode === mode && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 bg-cockpit-accent rounded-r-full shadow-[0_0_10px_rgba(124,58,237,0.5)]"></div>
              )}
              
              {/* Icon */}
              <div className={`transition-colors ${currentMode === mode ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                  {icon}
              </div>
          </button>
      );
  };

  const renderContent = () => {
    switch (currentMode) {
        case 'landing': return <VaultLanding onEnter={() => triggerVaultTransition('home')} onOpenLanding={() => navigateToView(true)} />;
        case 'home': return <HomeDashboard onNavigate={(mode) => triggerVaultTransition(mode)} userProfile={userProfile} quota={quota} onOpenSettings={() => setIsSettingsOpen(true)} />;
        case 'vault': return <DNAVault currentBrand={currentBrand} availableBrands={availableBrands} onUpdateBrand={handleUpdateBrand} onSelectBrand={setSelectedBrandId} onAddBrand={handleAddBrand} onDeleteBrand={handleDeleteBrand} />;
        case 'strategy': return <StrategyHub brand={currentBrand} availableBrands={availableBrands} onSelectBrand={setSelectedBrandId} activeCampaignId={activeCampaignId} setActiveCampaignId={setActiveCampaignId} onNavigateToStudio={() => setCurrentMode('studio')} onConsumeCredits={handleConsumeCredits} onAddBrand={handleAddBrand} onUpdateBrand={handleUpdateBrand} />;
        case 'studio': return <Studio brand={currentBrand} availableBrands={availableBrands} onSelectBrand={setSelectedBrandId} activeCampaignId={activeCampaignId} setActiveCampaignId={setActiveCampaignId} mode={currentMode as any} models={models} poses={poses} expressions={expressions} settings={settings} quota={quota} onConsumeCredits={handleConsumeCredits} tasks={tasks} onAddTask={handleAddTask} onToggleTask={toggleTask} onDeleteTask={deleteTask} onInteraction={markDirty} />;
        case 'sandbox': return <Studio brand={currentBrand} availableBrands={availableBrands} onSelectBrand={setSelectedBrandId} activeCampaignId={activeCampaignId} setActiveCampaignId={setActiveCampaignId} mode={currentMode as any} models={models} poses={poses} expressions={expressions} settings={settings} quota={quota} onConsumeCredits={handleConsumeCredits} tasks={tasks} onAddTask={handleAddTask} onToggleTask={toggleTask} onDeleteTask={deleteTask} onInteraction={markDirty} />;
        case 'copy-forge': return <CopyForge brand={currentBrand} availableBrands={availableBrands} onSelectBrand={setSelectedBrandId} activeCampaignId={activeCampaignId} setActiveCampaignId={setActiveCampaignId} onConsumeCredits={handleConsumeCredits} userCredits={quota.credits} />;
        case 'casting': return <Casting models={models} onAddModel={handleAddModel} poses={poses} onAddPose={handleAddPose} expressions={expressions} onAddExpression={handleAddExpression} />;
        case 'motion': return <Motion onConsumeCredits={handleConsumeCredits} userCredits={quota.credits} />;
        case 'media-vault': return <MediaVault activeCampaignId={activeCampaignId} onSelectCampaign={setActiveCampaignId} currentBrandId={currentBrand.id} />;
        case 'guide': return <FlightManual onReturn={() => triggerVaultTransition('home')} />;
        case 'marketing': return <MarketingPage onEnter={() => triggerVaultTransition('home')} />;
        case 'whiteboard': return <Whiteboard />;
        case 'audio': return <AudioLab brand={currentBrand} onConsumeCredits={handleConsumeCredits} />;
        case 'design': return <DesignLab brand={currentBrand} onConsumeCredits={handleConsumeCredits} />;
        case 'logo-test': return <LogoSandbox onExit={() => triggerVaultTransition('home')} />;
        case 'system-log': return <SystemLog onReturn={() => triggerVaultTransition('home')} />;
        case 'editor': return <CanvasEditor brand={currentBrand} />;
        case 'apps': return <AppsPage />;
        default: return null;
    }
  };

  if (showLandingPage || (!isUnlocked && !isDemo)) {
    return (
      <LandingPage 
        onUnlock={(key) => {
          localStorage.setItem('kairos_license_key', key);
          navigateToView(false);
          setIsUnlocked(true);
          if (currentMode === 'landing') {
            setCurrentMode('home');
          }
        }} 
        onDemo={() => {
          navigateToView(false);
          setIsDemo(true);
          if (currentMode === 'landing') {
            setCurrentMode('home');
          }
        }}
      />
    );
  }

  return (
    <>
      <div className="flex md:hidden h-screen w-full bg-black">
        <MobileGate />
      </div>

      <div className={`hidden md:flex h-screen font-sans bg-cockpit-bg text-cockpit-text selection:bg-cockpit-accent selection:text-white overflow-hidden ${settings.highFidelity ? 'hi-fi-mode' : ''} ${showSidebar ? 'flex-row' : 'flex-col'}`}>
        
        <VaultDoors isClosing={isVaultTransitioning} onTransitionComplete={handleTransitionComplete} />
        
        {/* NEW: Onboarding Overlay with props */}
        <QuickStartOverlay currentMode={currentMode} onOpenKai={() => setIsKaiOpen(true)} />

        {/* --- VERTICAL SIDEBAR LAYOUT --- */}
        {showSidebar && (
            <aside className="w-16 bg-[#0c0c0e] border-r border-cockpit-border flex flex-col items-center py-6 gap-6 shrink-0 z-50 relative">
                {/* Logo - Returns to Home/Command Deck */}
                <button 
                    onClick={handleLogoClick} 
                    ref={sidebarLogoRef}
                    onMouseEnter={() => {
                        if (sidebarLogoRef.current) {
                            const rect = sidebarLogoRef.current.getBoundingClientRect();
                            setHoveredTooltip({
                                label: 'AI Cockpit',
                                isBeta: true,
                                top: rect.top + (rect.height / 2),
                                left: rect.right + 12
                            });
                        }
                    }}
                    onMouseLeave={() => setHoveredTooltip(null)}
                    className="w-10 h-10 bg-gradient-to-br from-cockpit-accent to-indigo-600 rounded-xl shadow-lg shadow-purple-900/20 flex items-center justify-center hover:scale-105 transition-transform group shrink-0 relative"
                >
                    <HyperPrismLogo className="w-6 h-6" />
                    {/* Beta Indicator Dot */}
                    <div className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500 border border-[#0c0c0e]"></span>
                    </div>
                </button>
                
                {/* Micro Version Label */}
                <div className="text-[7px] font-bold text-zinc-600 uppercase tracking-widest -mt-2">v5.0</div>

                {/* Nav Items - overflow-x-hidden ensures no horizontal scroll */}
                <div className="flex-1 flex flex-col gap-2 w-full items-center overflow-y-auto overflow-x-hidden no-scrollbar py-2">
                    {NAV_ITEMS.filter(item => !item.hidden).map((item) => (
                        <React.Fragment key={item.mode}>
                            {/* Insert Dividers Logic */}
                            {(item.mode === 'editor' || item.mode === 'vault' || item.mode === 'apps') && (
                                <div className="w-8 h-px bg-zinc-800/50 my-1 shrink-0 rounded-full"></div>
                            )}
                            <VerticalNavItem {...item} />
                        </React.Fragment>
                    ))}
                </div>

                {/* Bottom Controls */}
                <div className="flex flex-col gap-3 items-center w-full pt-4 border-t border-zinc-800 shrink-0">
                    <a 
                        href="https://trykairos.xbuilds.online"
                        onClick={(e) => {
                          if (typeof window !== 'undefined' && (window.location.hostname.includes('localhost') || window.location.hostname.includes('127.0.0.1'))) {
                            e.preventDefault();
                            navigateToView(true);
                          }
                        }}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all relative group cursor-pointer" 
                        title="Visit Landing Page (trykairos.xbuilds.online)"
                        aria-label="Visit Landing Page"
                    >
                        <svg className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" strokeWidth="1.8" />
                            <path strokeWidth="1.8" d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                        </svg>
                    </a>
                    <div className="relative" ref={kaiRef}>
                        <button onClick={() => setIsKaiOpen(!isKaiOpen)} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isKaiOpen ? 'bg-indigo-600 text-white shadow-inner' : 'text-zinc-500 hover:text-white hover:bg-zinc-900'}`} title="Ask Kai">
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="10" rx="2" />
                                <circle cx="12" cy="5" r="2" />
                                <path d="M12 7v4" />
                                <line x1="8" y1="16" x2="8" y2="16" />
                                <line x1="16" y1="16" x2="16" y2="16" />
                            </svg>
                        </button>
                    </div>
                    <button onClick={() => setIsCommandPanelOpen(!isCommandPanelOpen)} className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all relative" title="Command">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </button>
                    <button onClick={() => setIsSettingsOpen(true)} className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-gray-300 hover:bg-zinc-700 hover:border-indigo-500/50 hover:text-indigo-400 transition-all shadow-lg active:scale-95 overflow-hidden">
                        {userProfile.avatar ? (
                            <img src={userProfile.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                        )}
                    </button>
                </div>
            </aside>
        )}

        {/* FLOATING TOOLTIP PORTAL (Visible on top of everything) */}
        {hoveredTooltip && (
            <div 
                className="fixed z-[100] px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] font-bold uppercase tracking-widest text-white whitespace-nowrap shadow-xl flex items-center gap-2 animate-in fade-in zoom-in-95 duration-100 pointer-events-none"
                style={{ top: hoveredTooltip.top, left: hoveredTooltip.left, transform: 'translateY(-50%)' }}
            >
                {hoveredTooltip.label}
                {hoveredTooltip.isBeta && <span className="text-[8px] text-indigo-400 border border-indigo-500/30 px-1 rounded bg-indigo-500/10">BETA</span>}
                {hoveredTooltip.isSoon && <span className="text-[8px] text-amber-500 border border-amber-500/20 px-1 rounded bg-amber-500/10">SOON</span>}
                <div className="absolute top-1/2 right-full -translate-y-1/2 border-4 border-transparent border-r-zinc-900"></div>
            </div>
        )}

        {/* --- HORIZONTAL TOP BAR LAYOUT --- */}
        {showTopBar && (
            <header className="h-12 border-b border-cockpit-border flex items-center justify-between px-4 bg-cockpit-bg/95 backdrop-blur-md z-50 shrink-0">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <button onClick={handleLogoClick} className="flex items-center gap-2 group cursor-pointer shrink-0">
                  <div className="w-6 h-6 bg-gradient-to-br from-cockpit-accent to-indigo-600 rounded-md shadow-lg shadow-purple-900/20 flex items-center justify-center group-hover:scale-110 transition-transform p-1">
                    <HyperPrismLogo className="w-full h-full" />
                  </div>
                  <div className="flex flex-col leading-none hidden lg:flex">
                      <h1 className="font-black text-sm tracking-tighter text-white uppercase flex items-center group-hover:scale-105 transition-transform">
                        <span>K</span>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-500 to-indigo-600 px-px">AI</span>
                        <span>ROS</span>
                      </h1>
                      <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[9px] text-zinc-500 uppercase tracking-widest">AI Cockpit</span>
                          <span className="text-[7px] font-bold bg-indigo-500/10 text-indigo-400 px-1.5 py-px rounded border border-indigo-500/20 tracking-wider">v5.0 Community</span>
                      </div>
                  </div>
                </button>
                
                <div className="h-4 w-px bg-cockpit-border shrink-0"></div>

                <div className="relative flex items-center flex-1 min-w-0 overflow-hidden">
                  {/* Left scroll chevron with soft fade */}
                  {canScrollNavLeft && (
                    <div className="absolute left-0 top-0 bottom-0 z-30 flex items-center pr-6 pl-0.5 bg-gradient-to-r from-cockpit-bg via-cockpit-bg/95 to-transparent pointer-events-none">
                      <button 
                        onClick={() => navScrollRef.current?.scrollBy({ left: -200, behavior: 'smooth' })}
                        className="pointer-events-auto h-7 w-7 rounded-lg bg-zinc-900/95 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-300 hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95"
                        title="Scroll tabs left"
                        aria-label="Scroll tabs left"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"/></svg>
                      </button>
                    </div>
                  )}

                  <nav 
                    ref={navScrollRef}
                    onScroll={checkNavScroll}
                    className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1 scroll-smooth px-1"
                    onWheel={(e) => {
                      if (e.deltaY !== 0) {
                        e.currentTarget.scrollLeft += e.deltaY;
                        checkNavScroll();
                      }
                    }}
                  >
                    {NAV_ITEMS.filter(item => !item.hidden).map((item) => (
                        <React.Fragment key={item.mode}>
                            {(item.mode === 'editor' || item.mode === 'vault' || item.mode === 'apps') && (
                                <div className="h-4 w-px bg-zinc-800/50 mx-1 shrink-0"></div>
                            )}
                            <TopNavItem {...item} />
                        </React.Fragment>
                    ))}
                  </nav>

                  {/* Right scroll chevron with soft fade & clear affordance */}
                  {canScrollNavRight && (
                    <div className="absolute right-0 top-0 bottom-0 z-30 flex items-center pl-6 pr-0.5 bg-gradient-to-l from-cockpit-bg via-cockpit-bg/95 to-transparent pointer-events-none">
                      <button 
                        onClick={() => navScrollRef.current?.scrollBy({ left: 200, behavior: 'smooth' })}
                        className="pointer-events-auto h-7 px-2.5 rounded-lg bg-indigo-600/90 hover:bg-indigo-500 border border-indigo-400/50 text-white flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-indigo-600/25 active:scale-95 group"
                        title="More tabs available — click to scroll"
                        aria-label="Scroll tabs right"
                      >
                        <span className="hidden xl:inline text-[9px] tracking-widest">More</span>
                        <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"/></svg>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 ml-4">
                <a 
                  href="https://trykairos.xbuilds.online"
                  onClick={(e) => {
                    if (typeof window !== 'undefined' && (window.location.hostname.includes('localhost') || window.location.hostname.includes('127.0.0.1'))) {
                      e.preventDefault();
                      navigateToView(true);
                    }
                  }}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-indigo-400 border border-zinc-800/80 hover:border-zinc-700 transition-all shadow-sm group shrink-0 cursor-pointer" 
                  title="Visit Landing Page (trykairos.xbuilds.online)"
                  aria-label="Visit Landing Page"
                >
                  <svg className="w-4 h-4 text-zinc-400 group-hover:text-indigo-400 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" strokeWidth="1.8" />
                    <path strokeWidth="1.8" d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                  </svg>
                </a>
                <div className="relative" ref={kaiRef}>
                    <button onClick={() => setIsKaiOpen(!isKaiOpen)} className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all ${isKaiOpen ? 'bg-indigo-600 text-white shadow-inner' : 'bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-transparent hover:border-zinc-700'}`} title="Ask Kai">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="10" rx="2" />
                            <circle cx="12" cy="5" r="2" />
                            <path d="M12 7v4" />
                            <line x1="8" y1="16" x2="8" y2="16" />
                            <line x1="16" y1="16" x2="16" y2="16" />
                        </svg>
                    </button>
                </div>

                <div className="relative" ref={commandPanelRef}>
                      <button onClick={() => setIsCommandPanelOpen(!isCommandPanelOpen)} className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all ${isCommandPanelOpen ? 'bg-zinc-800 text-white shadow-inner' : 'bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-transparent hover:border-zinc-700'}`} title="System Command">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                      </button>
                </div>

                <button onClick={() => setIsSettingsOpen(true)} className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-gray-300 hover:bg-zinc-700 hover:border-indigo-500/50 hover:text-indigo-400 transition-all shadow-lg active:scale-95 overflow-hidden">
                    {userProfile.avatar ? (
                        <img src={userProfile.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                    )}
                </button>
              </div>
            </header>
        )}

        {/* --- GLOBAL POPUPS --- */}
        <KaiAssistant isOpen={isKaiOpen} onClose={() => setIsKaiOpen(false)} currentMode={currentMode} />

        {isCommandPanelOpen && (
            <div className={`absolute z-[100] ${settings.navigationLayout === 'sidebar' ? 'bottom-20 left-20' : 'top-14 right-4'} w-80 bg-[#0c0c0e] border border-zinc-800 rounded-2xl shadow-2xl p-5 animate-in fade-in zoom-in-95`}>
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-zinc-800">
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">System Status</span>
                    <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span><span className="text-[9px] font-bold text-emerald-500 uppercase">Online • Community Edition</span></div>
                </div>
                <div 
                    className="mb-5 p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 hover:border-emerald-500/40 transition-all group relative cursor-default"
                    title="Community Edition: Unlimited Generations. Direct connection to your API keys with zero markup and no artificial credit limits."
                >
                    <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-widest">Neural Quota</label>
                        <span className="text-sm font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-indigo-400 to-purple-400">∞ UNLIMITED BYOK</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden mb-2.5 border border-white/5">
                        <div className="h-full w-full bg-gradient-to-r from-emerald-500 via-indigo-500 to-purple-500 animate-pulse" />
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-relaxed mb-3">
                        No energy depletion or API credits needed. Unlimited direct connection to your provider keys with 0% platform markup.
                    </p>
                    <button 
                        onClick={() => { setIsCommandPanelOpen(false); setIsSettingsOpen(true); }}
                        className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 hover:border-zinc-600 text-zinc-200 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                        <span>⚙️ Manage Neural Keys</span>
                    </button>
                </div>
                <div><label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Data Operations</label><div className="grid grid-cols-2 gap-2"><button onClick={() => importProjectRef.current?.click()} className="flex flex-col items-center justify-center p-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-xl text-zinc-400 hover:text-white transition-all group"><span className="text-[9px] font-bold uppercase tracking-wider">Import .cockpit</span></button><button onClick={handleExportData} className="flex flex-col items-center justify-center p-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-xl text-zinc-400 hover:text-white transition-all group"><span className="text-[9px] font-bold uppercase tracking-wider">Export Full ZIP</span></button></div></div><input type="file" ref={importProjectRef} onChange={handleImportData} className="hidden" accept=".cockpit,.json,.zip" />
            </div>
        )}

        <main className="flex-1 overflow-hidden relative">
            <div key={currentMode} className="h-full w-full animate-fade-slide-up">
                {renderContent()}
            </div>
        </main>

        <AccountSettingsPanel 
            isOpen={isSettingsOpen} 
            onClose={() => setIsSettingsOpen(false)} 
            settings={settings} 
            onSettingsChange={setSettings} 
            onOpenGuide={() => { setIsSettingsOpen(false); triggerVaultTransition('guide'); }} 
            onOpenMarketing={() => { setIsSettingsOpen(false); triggerVaultTransition('marketing'); }}
            onOpenSystemLog={() => { setIsSettingsOpen(false); triggerVaultTransition('system-log'); }}
            quota={quota} 
            onRefuel={() => setQuota(prev => ({ ...prev, credits: prev.maxCredits }))} 
            userProfile={userProfile} 
            onUpdateProfile={setUserProfile} 
        />
      </div>
      {/* Demo Mode Badge - Floating, semi-transparent, and expandable */}
      <AnimatePresence>
        {isDemo && !isUnlocked && (
          <DemoBadge 
            onExit={() => {
              setIsDemo(false);
              window.scrollTo(0, 0);
            }} 
          />
        )}
      </AnimatePresence>
    </>
  );
};

const App = () => {
    return (
        <ToastProvider>
            <ConfirmProvider>
                <InnerApp />
            </ConfirmProvider>
        </ToastProvider>
    );
};

export default App;
