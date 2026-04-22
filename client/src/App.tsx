import React, { useState, useEffect, useMemo } from 'react';
import { AppState, Canvas, CanvasBlock, CreateCanvasRequest } from './types';
import { getCanvases, generateCanvas, deleteCanvas } from './services/api';
import {
  getBlockIcon,
  getBlockColor,
  LayoutDashboardIcon,
  PlusIcon,
  Trash2Icon,
  SparklesIcon,
  Loader2Icon,
  ArrowLeftIcon,
  HomeIcon,
  Building2Icon,
  SunIcon,
  MoonIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from './components/icons';

// --- Sub-Components ---

const ThemeToggle: React.FC<{ isDark: boolean; toggle: () => void }> = ({ isDark, toggle }) => (
  <button
    onClick={toggle}
    className="p-2 rounded-full bg-slate-200/50 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors backdrop-blur-sm"
    title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
  >
    {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
  </button>
);

interface CanvasBlockCardProps {
  block: CanvasBlock;
  isExpanded: boolean;
  onToggle: () => void;
}

const CanvasBlockCard: React.FC<CanvasBlockCardProps> = ({ block, isExpanded, onToggle }) => {
  const BlockIcon = getBlockIcon(block.blockType);
  const gradientColor = getBlockColor(block.blockType);

  return (
    <div className="bg-white dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full p-5 flex items-start justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-start gap-4 flex-1">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${gradientColor} flex-shrink-0`}>
            <BlockIcon className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              {block.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
              {block.description}
            </p>
          </div>
        </div>
        <div className="flex-shrink-0 ml-4">
          {isExpanded ? (
            <ChevronUpIcon className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDownIcon className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </button>

      {isExpanded && block.items && block.items.length > 0 && (
        <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-4">
          <ul className="space-y-2">
            {block.items.map((item, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300"
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {index + 1}
                </span>
                <span className="flex-1">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

// --- Main App ---

const App: React.FC = () => {
  // --- Global State ---
  const [canvases, setCanvases] = useState<Canvas[]>([]);
  const [isLoadingCanvases, setIsLoadingCanvases] = useState(true);

  // --- Theme State ---
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ai-canvas-theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  // --- Navigation State ---
  const [activeCanvasId, setActiveCanvasId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // --- Form State ---
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [targetMarket, setTargetMarket] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [businessGoals, setBusinessGoals] = useState('');
  const [isLoadingCanvas, setIsLoadingCanvas] = useState(false);

  // --- Expanded Block State ---
  const [expandedBlocks, setExpandedBlocks] = useState<Record<string, boolean>>({});

  // --- Load canvases from backend ---
  useEffect(() => {
    getCanvases()
      .then(setCanvases)
      .catch(console.error)
      .finally(() => setIsLoadingCanvases(false));
  }, []);

  // --- Theme Effect ---
  useEffect(() => {
    localStorage.setItem('ai-canvas-theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // --- Initialize all blocks as expanded when canvas changes
  useEffect(() => {
    if (activeCanvasId) {
      const activeCanvas = canvases.find(c => c.id === activeCanvasId);
      if (activeCanvas) {
        const expandedState: Record<string, boolean> = {};
        activeCanvas.blocks.forEach(block => {
          expandedState[block.id] = true;
        });
        setExpandedBlocks(expandedState);
      }
    }
  }, [activeCanvasId, canvases]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // --- Derived State ---
  const activeCanvas = useMemo(
    () => canvases.find((c) => c.id === activeCanvasId) || null,
    [canvases, activeCanvasId]
  );

  // --- Actions ---

  const handleGenerateCanvas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !industry.trim() || !targetMarket.trim()) return;

    setIsLoadingCanvas(true);
    try {
      const request: CreateCanvasRequest = {
        businessName,
        industry,
        targetMarket,
        productDescription: productDescription.trim() || undefined,
        businessGoals: businessGoals.trim() || undefined,
      };
      const newCanvas = await generateCanvas(request);
      newCanvas.createdAt = Date.now();

      setCanvases((prev) => [...prev, newCanvas]);
      setActiveCanvasId(newCanvas.id);
      setIsCreating(false);
      resetForm();
    } catch (error) {
      console.error(error);
      alert("Failed to generate canvas. Please check your API key or try again.");
    } finally {
      setIsLoadingCanvas(false);
    }
  };

  const handleDeleteCanvas = async (e: React.MouseEvent, canvasId: string) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this canvas? This cannot be undone.")) {
      try {
        await deleteCanvas(canvasId);
        setCanvases((prev) => prev.filter((c) => c.id !== canvasId));
        if (activeCanvasId === canvasId) {
          setActiveCanvasId(null);
        }
      } catch (error) {
        console.error("Failed to delete canvas:", error);
      }
    }
  };

  const resetForm = () => {
    setBusinessName('');
    setIndustry('');
    setTargetMarket('');
    setProductDescription('');
    setBusinessGoals('');
  };

  const navigateHome = () => {
    setActiveCanvasId(null);
    setIsCreating(false);
  };

  const toggleBlockExpanded = (blockId: string) => {
    setExpandedBlocks((prev) => ({
      ...prev,
      [blockId]: !prev[blockId],
    }));
  };

  // --- Views ---

  const renderLandingOrCreate = () => (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-500">
      <div className="absolute top-4 right-4 z-50">
        <ThemeToggle isDark={isDarkMode} toggle={toggleTheme} />
      </div>
      <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-emerald-400/10 dark:bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-teal-400/10 dark:bg-teal-500/20 rounded-full blur-3xl pointer-events-none"></div>

      {canvases.length > 0 && (
        <button
          onClick={() => setIsCreating(false)}
          className="absolute top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors z-20"
        >
          <ArrowLeftIcon className="w-5 h-5" /> Back to Dashboard
        </button>
      )}

      <div className="max-w-2xl w-full z-10 text-center space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-white dark:bg-slate-800/50 rounded-2xl mb-4 ring-1 ring-slate-200 dark:ring-slate-700 shadow-lg backdrop-blur-sm">
            <Building2Icon className="w-10 h-10 text-emerald-500 dark:text-emerald-400" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 dark:from-emerald-400 dark:via-teal-400 dark:to-cyan-400 pb-2">
            AI Business Canvas
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl">
            Enter your business details and generate a complete Business Model Canvas with AI.
          </p>
        </div>

        <form onSubmit={handleGenerateCanvas} className="space-y-4">
          <div className="relative group">
            <div className="relative flex items-center bg-white dark:bg-slate-900 rounded-lg p-2 ring-1 ring-slate-200 dark:ring-slate-700 shadow-xl">
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Business Name"
                className="w-full bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-0 text-lg px-4 py-3 outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Industry (e.g., SaaS, E-commerce)"
              className="w-full bg-white dark:bg-slate-900 rounded-lg px-4 py-3 ring-1 ring-slate-200 dark:ring-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
            <input
              type="text"
              value={targetMarket}
              onChange={(e) => setTargetMarket(e.target.value)}
              placeholder="Target Market (e.g., Small businesses)"
              className="w-full bg-white dark:bg-slate-900 rounded-lg px-4 py-3 ring-1 ring-slate-200 dark:ring-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>

          <textarea
            value={productDescription}
            onChange={(e) => setProductDescription(e.target.value)}
            placeholder="Product/Service Description (optional)"
            rows={3}
            className="w-full bg-white dark:bg-slate-900 rounded-lg px-4 py-3 ring-1 ring-slate-200 dark:ring-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
          />

          <textarea
            value={businessGoals}
            onChange={(e) => setBusinessGoals(e.target.value)}
            placeholder="Business Goals (optional)"
            rows={2}
            className="w-full bg-white dark:bg-slate-900 rounded-lg px-4 py-3 ring-1 ring-slate-200 dark:ring-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
          />

          <button
            type="submit"
            disabled={!businessName.trim() || !industry.trim() || !targetMarket.trim() || isLoadingCanvas}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-lg font-bold transition-all shadow-lg shadow-emerald-900/20 dark:shadow-black/40 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isLoadingCanvas ? (
              <>
                <Loader2Icon className="w-5 h-5 animate-spin" />
                Generating Canvas...
              </>
            ) : (
              <>
                <SparklesIcon className="w-5 h-5" />
                Generate Business Canvas
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 md:p-12 transition-colors duration-500">
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle isDark={isDarkMode} toggle={toggleTheme} />
      </div>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-8 md:pt-0">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <LayoutDashboardIcon className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              Your Business Canvases
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              Manage and view your AI-generated Business Model Canvases.
            </p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-lg font-medium transition-all shadow-lg shadow-emerald-900/20 dark:shadow-black/20"
          >
            <PlusIcon className="w-5 h-5" /> Create New Canvas
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {canvases.map((canvas) => (
            <div
              key={canvas.id}
              onClick={() => setActiveCanvasId(canvas.id)}
              className="group bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/30 rounded-2xl p-6 cursor-pointer transition-all duration-300 relative overflow-hidden shadow-sm hover:shadow-md"
            >
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button
                  onClick={(e) => handleDeleteCanvas(e, canvas.id)}
                  className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-red-100 dark:hover:bg-red-900/50 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors"
                  title="Delete Canvas"
                >
                  <Trash2Icon className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-emerald-100 dark:bg-emerald-900/20 rounded-xl">
                    <Building2Icon className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-xs font-medium px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                    {canvas.blocks.length} Blocks
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 line-clamp-1">
                  {canvas.businessName}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">{canvas.industry}</p>
                <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2 flex-1">
                  {canvas.targetMarket}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCanvasView = () => {
    if (!activeCanvas) return null;

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 transition-colors duration-500">
        {/* Header */}
        <header className="bg-white dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={navigateHome}
                className="p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <HomeIcon className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {activeCanvas.businessName}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {activeCanvas.industry} • {activeCanvas.targetMarket}
                </p>
              </div>
            </div>
            <ThemeToggle isDark={isDarkMode} toggle={toggleTheme} />
          </div>
        </header>

        {/* Canvas Grid */}
        <main className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeCanvas.blocks.map((block) => (
              <CanvasBlockCard
                key={block.id}
                block={block}
                isExpanded={expandedBlocks[block.id] || false}
                onToggle={() => toggleBlockExpanded(block.id)}
              />
            ))}
          </div>
        </main>
      </div>
    );
  };

  // --- Main Render Logic ---

  if (isLoadingCanvases) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2Icon className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (canvases.length === 0 || isCreating) {
    return renderLandingOrCreate();
  }

  if (activeCanvasId) {
    return renderCanvasView();
  }

  return renderDashboard();
};

export default App;
