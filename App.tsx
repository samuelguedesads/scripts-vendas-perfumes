import React, { useState, useEffect, useRef } from 'react';
import { generateSalesStrategy } from './services/geminiService';
import { SalesStrategy, StrategyType, ScriptLength } from './types';
import { Button } from './components/Button';
import { StrategyCard } from './components/StrategyCard';
import { HistoryItem } from './components/HistoryItem';
import { VoiceControl } from './components/VoiceControl';
import { HINODE_CATALOG } from './data/catalog';
import { Gem, History, Sparkles, Filter, Heart, AlignLeft, AlignJustify, AlignCenter, Search, Download, Upload, ChevronRight, Users, Check, Eraser, AlertCircle, MessageSquarePlus, Info, Loader2 } from 'lucide-react';

const getStrategyDescription = (type: StrategyType) => {
  switch (type) {
    case StrategyType.SOCIAL_MEDIA:
      return "Ideal para atrair atenção no Instagram/Facebook com posts visuais e legendas engajadoras.";
    case StrategyType.WHATSAPP_DIRECT:
      return "Scripts diretos e pessoais para converter contatos frios ou aquecer clientes antigos no 1x1.";
    case StrategyType.STATUS_STORY:
      return "Conteúdo rápido e provocativo que some em 24h. Perfeito para gerar curiosidade sem ser chato.";
    case StrategyType.PRESENTIAL:
      return "O que falar 'cara a cara'. Técnicas de abordagem, demonstração na pele e fechamento imediato.";
    default:
      return "";
  }
};

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0); // New state for progress bar
  const [currentStrategy, setCurrentStrategy] = useState<SalesStrategy | null>(null);
  const [history, setHistory] = useState<SalesStrategy[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastVoiceInput, setLastVoiceInput] = useState<string | null>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [historyFilterType, setHistoryFilterType] = useState<StrategyType | 'ALL'>('ALL');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // New State variables for filters
  const [selectedType, setSelectedType] = useState<StrategyType>(StrategyType.SOCIAL_MEDIA);
  const [scriptLength, setScriptLength] = useState<ScriptLength>('medio');
  const [perfumeName, setPerfumeName] = useState<string>('');
  const [targetAudience, setTargetAudience] = useState<string>('');
  const [additionalComments, setAdditionalComments] = useState<string>('');
  const [autoClear, setAutoClear] = useState<boolean>(false);
  
  // Validation state
  const [validationErrors, setValidationErrors] = useState<{ perfume?: string; audience?: string }>({});
  
  // Autocomplete state
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('hinode_booster_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history from local storage");
      }
    }
    
    // Load preference for autoClear
    const savedAutoClear = localStorage.getItem('hinode_booster_autoclear');
    if (savedAutoClear) {
      setAutoClear(savedAutoClear === 'true');
    }
  }, []);

  // Save history to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('hinode_booster_history', JSON.stringify(history));
  }, [history]);

  // Save autoClear preference
  const toggleAutoClear = () => {
    const newValue = !autoClear;
    setAutoClear(newValue);
    localStorage.setItem('hinode_booster_autoclear', String(newValue));
  };

  const validateInputs = (): boolean => {
    const errors: { perfume?: string; audience?: string } = {};
    let isValid = true;

    // Validate Perfume: If provided, check length AND existence in catalog
    if (perfumeName.length > 0) {
      const trimmedName = perfumeName.trim();
      
      if (trimmedName.length < 2) {
        errors.perfume = "Nome muito curto. Digite pelo menos 2 letras.";
        isValid = false;
      } else {
        // Check if the entered name exists in the catalog (case-insensitive)
        const existsInCatalog = HINODE_CATALOG.some(
          p => p.toLowerCase() === trimmedName.toLowerCase()
        );

        if (!existsInCatalog) {
          errors.perfume = "Perfume não encontrado. Verifique a grafia ou selecione da lista.";
          isValid = false;
        }
      }
    }

    // Validate Audience: If provided, must be at least 3 chars
    if (targetAudience.length > 0 && targetAudience.trim().length < 3) {
      errors.audience = "Descreva melhor o público (mínimo 3 letras).";
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const performGeneration = async (type: StrategyType, customContext?: string) => {
    setLoading(true);
    setLoadingProgress(0); // Reset progress
    setError(null);
    setShowSuccessMessage(false);
    setLastVoiceInput(customContext || null);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setLoadingProgress((prev) => {
        // Go fast at first, then slow down as we approach 90%
        if (prev >= 90) return 90;
        const remaining = 90 - prev;
        const increment = Math.max(0.5, remaining / 10);
        return prev + increment;
      });
    }, 200);

    try {
      // Pass the new state variables to the service (trimming inputs)
      const strategy = await generateSalesStrategy(
        type, 
        scriptLength, 
        perfumeName.trim(), 
        targetAudience.trim(), 
        additionalComments.trim(),
        customContext
      );
      
      // Inject the selected type into the strategy object for history tracking
      const strategyWithMeta = { ...strategy, type: type };
      
      // Complete the progress bar visually before showing content
      clearInterval(progressInterval);
      setLoadingProgress(100);
      
      // Small delay to let user see 100%
      await new Promise(resolve => setTimeout(resolve, 600));

      setCurrentStrategy(strategyWithMeta);
      setHistory(prev => [strategyWithMeta, ...prev].slice(0, 50)); // Keep last 50

      // Trigger success message
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 4000);

      // Auto clear inputs if enabled
      if (autoClear) {
        setPerfumeName('');
        setTargetAudience('');
        setAdditionalComments('');
      }

    } catch (err) {
      console.error(err);
      setError("Não foi possível gerar a estratégia agora. Verifique sua chave API ou tente novamente.");
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
      setLoadingProgress(0);
    }
  };

  const handleGenerateClick = () => {
    if (!validateInputs()) {
      return;
    }
    performGeneration(selectedType);
  };

  const handleVoiceInput = (text: string) => {
    // We allow voice input to bypass field validation as it acts as a "master override" context
    setValidationErrors({});
    performGeneration(selectedType, text);
  };

  const loadFromHistory = (strategy: SalesStrategy) => {
    setCurrentStrategy(strategy);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = (id: string) => {
    const updateStrategyList = (list: SalesStrategy[]) => 
      list.map(item => 
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      );

    setHistory(prev => updateStrategyList(prev));
    
    if (currentStrategy && currentStrategy.id === id) {
      setCurrentStrategy(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    }
  };

  const handleExportBackup = () => {
    const dataStr = JSON.stringify(history, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hinode_booster_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          // Simple validation: check if items have 'id' and 'title'
          const isValid = parsed.every(item => item.id && item.title);
          if (isValid) {
            setHistory(parsed);
            alert('Histórico restaurado com sucesso!');
          } else {
             alert('Arquivo inválido: Formato de dados incorreto.');
          }
        } else {
          alert('Arquivo inválido: Não é uma lista de estratégias.');
        }
      } catch (err) {
        alert('Erro ao ler o arquivo de backup.');
        console.error(err);
      }
    };
    reader.readAsText(file);
    // Reset value to allow re-uploading same file if needed
    event.target.value = '';
  };

  const handlePerfumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPerfumeName(value);
    
    // Clear error when user types
    if (validationErrors.perfume) {
      setValidationErrors(prev => ({ ...prev, perfume: undefined }));
    }

    if (value.length > 0) {
      const filtered = HINODE_CATALOG.filter(p => 
        p.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (name: string) => {
    setPerfumeName(name);
    setShowSuggestions(false);
    // Clear error on selection
    if (validationErrors.perfume) {
       setValidationErrors(prev => ({ ...prev, perfume: undefined }));
    }
  };

  const handleTargetAudienceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTargetAudience(e.target.value);
    if (validationErrors.audience) {
      setValidationErrors(prev => ({ ...prev, audience: undefined }));
    }
  };

  const handleInputBlur = () => {
    // Delay hiding to allow click event on suggestion to fire
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const filteredHistory = history.filter(s => {
    const matchesFavorite = showFavoritesOnly ? s.isFavorite : true;
    const matchesType = historyFilterType === 'ALL' ? true : s.type === historyFilterType;
    return matchesFavorite && matchesType;
  });

  return (
    <div className="min-h-screen bg-[#121212] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-[#121212] to-black text-white font-sans selection:bg-yellow-500/30 relative">
      
      {/* Navbar */}
      <nav className="border-b border-gray-800 bg-black/50 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-yellow-500 p-1.5 rounded-lg">
              <Gem className="text-black" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Hinode<span className="text-yellow-500">Booster</span></h1>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest leading-none">Consultor Pro</p>
            </div>
          </div>
          <div className="hidden sm:block">
            <span className="text-xs bg-purple-900/30 text-purple-300 border border-purple-800 px-3 py-1 rounded-full">
              IA Powered
            </span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8 pb-24">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Column: Controls + Strategy */}
          <div className="lg:col-span-2 space-y-8">
             
            {/* Hero / Intro (Only visible when empty) */}
            {!currentStrategy && !loading && history.length === 0 && (
              <div className="text-center py-8 px-4 mb-4 animate-fade-in">
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-yellow-700 rounded-3xl mx-auto flex items-center justify-center mb-4 shadow-2xl shadow-yellow-500/20 rotate-3 hover:rotate-6 transition-transform">
                  <Sparkles className="text-white w-10 h-10" />
                </div>
                <h2 className="text-4xl md:text-5xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500">
                  Venda mais hoje.
                </h2>
                <p className="text-lg text-gray-400 max-w-lg mx-auto mb-2">
                  Receba roteiros persuasivos e estratégias de neuromarketing focadas nos perfumes Hinode.
                </p>
              </div>
            )}

            {/* Controls Form */}
            <div className="bg-gray-900/60 backdrop-blur border border-gray-800 rounded-2xl p-6 shadow-xl">
              
              {/* Section 1: Product & Target Audience Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                
                {/* Perfume Input */}
                <div className="relative z-30">
                  <div className="flex items-center gap-2 mb-2 group w-fit">
                    <label className="text-sm font-medium text-gray-400">Perfume Específico (Opcional)</label>
                    <div className="relative cursor-help">
                      <Info size={14} className="text-gray-600 group-hover:text-yellow-500 transition-colors" />
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-gray-900/95 border border-gray-700 text-xs text-gray-300 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none backdrop-blur-sm">
                        <p className="leading-relaxed">Digite um nome (ex: Empire Gold) para focar nele. Se deixar em branco, a IA escolherá o melhor produto para a estratégia.</p>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900/95"></div>
                      </div>
                    </div>
                  </div>
                  <div className="relative">
                    <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${validationErrors.perfume ? 'text-red-400' : 'text-gray-500'}`} size={18} />
                    <input 
                      type="text" 
                      placeholder="Ex: Empire Gold..." 
                      value={perfumeName}
                      onChange={handlePerfumeChange}
                      onFocus={() => { if(perfumeName) setShowSuggestions(true); }}
                      onBlur={handleInputBlur}
                      className={`w-full bg-black/40 border rounded-xl py-3 pl-10 pr-4 outline-none transition-all placeholder-gray-600 ${
                        validationErrors.perfume 
                          ? 'border-red-500 text-red-200 focus:ring-2 focus:ring-red-500/50' 
                          : 'border-gray-700 text-white focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500'
                      }`}
                    />
                  </div>
                  {validationErrors.perfume && (
                    <div className="absolute top-full mt-1 left-0 text-xs text-red-400 flex items-center gap-1 animate-fade-in z-40 bg-gray-900/95 px-2 py-1 rounded border border-red-500/30">
                      <AlertCircle size={10} className="shrink-0" />
                      <span>{validationErrors.perfume}</span>
                    </div>
                  )}
                  
                  {/* Autocomplete Dropdown */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute z-50 left-0 right-0 mt-2 bg-gray-900/95 backdrop-blur-xl border border-gray-700 rounded-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar ring-1 ring-white/10">
                      {suggestions.map((perfume, index) => (
                        <button
                          key={index}
                          onClick={() => selectSuggestion(perfume)}
                          className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-gradient-to-r hover:from-yellow-500/20 hover:to-transparent hover:text-white transition-all border-b border-gray-800 last:border-0 first:rounded-t-xl last:rounded-b-xl flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-2">
                             <span className="w-1.5 h-1.5 rounded-full bg-yellow-500/50 group-hover:bg-yellow-400 transition-colors"></span>
                             {perfume}
                          </div>
                          <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 text-yellow-500 -translate-x-2 group-hover:translate-x-0 transition-all" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Target Audience Input */}
                <div className="relative">
                   <div className="flex items-center gap-2 mb-2 group w-fit">
                    <label className="text-sm font-medium text-gray-400">Público Alvo (Opcional)</label>
                    <div className="relative cursor-help">
                      <Info size={14} className="text-gray-600 group-hover:text-yellow-500 transition-colors" />
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-gray-900/95 border border-gray-700 text-xs text-gray-300 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none backdrop-blur-sm">
                        <p className="leading-relaxed">Definir quem vai comprar (ex: 'Mães de recém-nascidos', 'Advogados') ajuda a IA a adaptar a linguagem e escolher os gatilhos mentais certos.</p>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900/95"></div>
                      </div>
                    </div>
                  </div>
                   <div className="relative">
                    <Users className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${validationErrors.audience ? 'text-red-400' : 'text-gray-500'}`} size={18} />
                    <input 
                      type="text" 
                      placeholder="Ex: Mães, Advogados, Estudantes..." 
                      value={targetAudience}
                      onChange={handleTargetAudienceChange}
                      className={`w-full bg-black/40 border rounded-xl py-3 pl-10 pr-4 outline-none transition-all placeholder-gray-600 ${
                        validationErrors.audience
                          ? 'border-red-500 text-red-200 focus:ring-2 focus:ring-red-500/50'
                          : 'border-gray-700 text-white focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500'
                      }`}
                    />
                   </div>
                   {validationErrors.audience && (
                    <div className="absolute top-full mt-1 left-0 text-xs text-red-400 flex items-center gap-1 animate-fade-in z-40 bg-gray-900/95 px-2 py-1 rounded border border-red-500/30">
                      <AlertCircle size={10} className="shrink-0" />
                      <span>{validationErrors.audience}</span>
                    </div>
                  )}
                </div>

              </div>

              {/* Section 2: Strategy Type & Length */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 relative z-20">
                
                {/* Strategy Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-3">Canal de Venda</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.values(StrategyType).map((type) => (
                      <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`relative group p-2 rounded-lg text-xs md:text-sm font-medium transition-all border ${
                          selectedType === type
                            ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-900/50'
                            : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600 hover:bg-gray-750'
                        }`}
                      >
                        {type}
                        {/* Tooltip: Refined for clarity and positioning (ABOVE the button now) */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 p-3 bg-gray-900 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] border border-gray-600 text-[11px] leading-relaxed text-gray-200 rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 pointer-events-none text-center transform scale-95 group-hover:scale-100 origin-bottom">
                          <div className="relative z-10 font-sans">
                            {getStrategyDescription(type)}
                          </div>
                          {/* Arrow pointing down */}
                          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-8 border-transparent border-t-gray-900"></div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Script Length */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-3">Tamanho do Script</label>
                  <div className="flex gap-2 h-[88px] lg:h-auto items-start">
                    <button
                      onClick={() => setScriptLength('curto')}
                      className={`flex-1 p-2 h-full rounded-lg text-sm font-medium transition-all border flex flex-col items-center justify-center gap-1 ${
                        scriptLength === 'curto'
                          ? 'bg-yellow-600 border-yellow-500 text-white shadow-lg shadow-yellow-900/50'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      <AlignLeft size={16} />
                      Curto
                    </button>
                    <button
                      onClick={() => setScriptLength('medio')}
                      className={`flex-1 p-2 h-full rounded-lg text-sm font-medium transition-all border flex flex-col items-center justify-center gap-1 ${
                        scriptLength === 'medio'
                          ? 'bg-yellow-600 border-yellow-500 text-white shadow-lg shadow-yellow-900/50'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      <AlignJustify size={16} />
                      Médio
                    </button>
                    <button
                      onClick={() => setScriptLength('longo')}
                      className={`flex-1 p-2 h-full rounded-lg text-sm font-medium transition-all border flex flex-col items-center justify-center gap-1 ${
                        scriptLength === 'longo'
                          ? 'bg-yellow-600 border-yellow-500 text-white shadow-lg shadow-yellow-900/50'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      <AlignCenter size={16} />
                      Longo
                    </button>
                  </div>
                </div>

              </div>

              {/* Section 3: Additional Comments */}
              <div className="mb-6 relative z-20">
                  <div className="flex items-center gap-2 mb-2 group w-fit">
                    <label className="text-sm font-medium text-gray-400">Comentários Adicionais (Opcional)</label>
                    <div className="relative cursor-help">
                      <Info size={14} className="text-gray-600 group-hover:text-yellow-500 transition-colors" />
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-gray-900/95 border border-gray-700 text-xs text-gray-300 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none backdrop-blur-sm">
                        <p className="leading-relaxed">Use este campo para dar instruções específicas à IA. Ex: "Use tom humorístico", "Foque no parcelamento", "É para um cliente indeciso".</p>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900/95"></div>
                      </div>
                    </div>
                  </div>
                  <div className="relative">
                    <textarea
                        placeholder="Ex: Focar em gatilhos de urgência, usar emojis, tom bem informal, citar parcelamento..."
                        value={additionalComments}
                        onChange={(e) => setAdditionalComments(e.target.value)}
                        className="w-full bg-black/40 border border-gray-700 text-white rounded-xl py-3 pl-4 pr-4 focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500 outline-none transition-all placeholder-gray-600 min-h-[80px] resize-y"
                    />
                    <div className="absolute right-3 top-3 text-gray-600 pointer-events-none">
                      <MessageSquarePlus size={16} />
                    </div>
                  </div>
              </div>

              {/* Auto Clear Toggle */}
              <div className="flex justify-center mb-6">
                <button 
                  onClick={toggleAutoClear}
                  className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors group p-2 rounded-lg hover:bg-gray-800/50"
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${autoClear ? 'bg-yellow-500 border-yellow-500' : 'border-gray-600 group-hover:border-gray-400'}`}>
                    {autoClear && <Check size={10} className="text-black stroke-[4]" />}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Eraser size={12} />
                    Limpar campos após gerar
                  </div>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center justify-center border-t border-gray-800 pt-6">
                <Button onClick={handleGenerateClick} isLoading={loading} className="w-full sm:w-auto min-w-[240px] text-lg">
                  <Sparkles size={20} />
                  Gerar Estratégia
                </Button>
                
                <div className="hidden sm:block text-gray-600 px-2">ou</div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
                   <span className="sm:hidden text-gray-500 text-sm">Falar:</span>
                   <VoiceControl onVoiceInput={handleVoiceInput} isLoading={loading} />
                </div>
              </div>
               
              {/* Voice Feedback */}
              {lastVoiceInput && !loading && !error && (
                 <div className="mt-4 text-center">
                   <span className="inline-block bg-purple-900/30 text-purple-200 text-xs px-3 py-1 rounded-full border border-purple-800/50">
                     🎤 Você pediu: "{lastVoiceInput}"
                   </span>
                 </div>
              )}

              {error && (
                <div className="mt-4 p-3 bg-red-900/20 border border-red-800 rounded-lg text-red-300 text-sm text-center">
                  {error}
                </div>
              )}
            </div>

            {/* Result / Strategy Display */}
            <div>
              {loading ? (
                <div className="bg-gray-800/50 rounded-2xl h-96 animate-pulse border border-gray-700 p-8 flex flex-col gap-4">
                   <div className="h-8 bg-gray-700 rounded w-3/4 mb-4"></div>
                   <div className="h-4 bg-gray-700 rounded w-1/2 mb-8"></div>
                   <div className="space-y-2">
                      <div className="h-4 bg-gray-700 rounded w-full"></div>
                      <div className="h-4 bg-gray-700 rounded w-full"></div>
                      <div className="h-4 bg-gray-700 rounded w-5/6"></div>
                   </div>
                </div>
              ) : currentStrategy ? (
                <>
                  {showSuccessMessage && (
                    <div className="animate-fade-in-down mb-6 bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-center gap-3 text-green-400 shadow-[0_0_20px_rgba(74,222,128,0.1)]">
                       <div className="bg-green-500/20 p-1.5 rounded-full">
                         <Check size={18} />
                       </div>
                       <p className="font-medium">Nova estratégia pronta para você!</p>
                    </div>
                  )}
                  <StrategyCard 
                    strategy={currentStrategy} 
                    onToggleFavorite={toggleFavorite}
                  />
                </>
              ) : null}
            </div>

          </div>

          {/* Right Column: History Sidebar */}
          <div className="lg:col-span-1">
             <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-4 sticky top-24">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <History size={16} />
                    Histórico
                  </h3>
                  <div className="flex gap-1">
                    <button 
                      onClick={handleImportClick}
                      className="p-1.5 rounded-lg bg-gray-800 text-gray-500 hover:text-blue-400 hover:bg-gray-700 transition-colors"
                      title="Importar Backup"
                    >
                      <Upload size={14} />
                    </button>
                    <button 
                      onClick={handleExportBackup}
                      className="p-1.5 rounded-lg bg-gray-800 text-gray-500 hover:text-green-400 hover:bg-gray-700 transition-colors"
                      title="Exportar Backup"
                    >
                      <Download size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 mb-4">
                   <button 
                      onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors border flex items-center justify-center gap-1.5 ${showFavoritesOnly ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-gray-300'}`}
                      title="Filtrar Favoritos"
                    >
                      <Heart size={12} className={showFavoritesOnly ? "fill-current" : ""} />
                      {showFavoritesOnly ? 'Favoritos' : 'Todos'}
                    </button>

                    <div className="relative flex-1 min-w-0">
                      <select
                        value={historyFilterType}
                        onChange={(e) => setHistoryFilterType(e.target.value as StrategyType | 'ALL')}
                        className="w-full appearance-none bg-gray-800 text-gray-400 text-xs border border-gray-700 rounded-lg py-1.5 pl-2 pr-6 outline-none focus:border-gray-600 cursor-pointer truncate"
                      >
                        <option value="ALL">Todos os Canais</option>
                        {Object.values(StrategyType).map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 text-gray-500">
                        <Filter size={10} />
                      </div>
                    </div>
                </div>

                {filteredHistory.length === 0 ? (
                  <div className="text-gray-600 text-sm italic text-center py-8 border border-dashed border-gray-800 rounded-lg">
                    {history.length === 0 ? (
                       <span>Nenhuma estratégia gerada ainda.</span>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Filter size={20} className="opacity-20" />
                        <span>Nenhum resultado para os filtros.</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
                    {filteredHistory.map((item) => (
                      <HistoryItem 
                        key={item.id}
                        strategy={item}
                        isActive={currentStrategy?.id === item.id}
                        onClick={() => loadFromHistory(item)}
                      />
                    ))}
                  </div>
                )}
                
                {/* Hidden File Input for Import */}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept=".json" 
                />
             </div>
          </div>

        </div>

      </main>
      
      {/* Floating Loading Bar */}
      {loading && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 w-[90%] max-w-md z-50 animate-fade-in-up">
           <div className="bg-gray-900/80 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-4 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] shadow-yellow-900/10 flex flex-col gap-3 relative overflow-hidden">
              {/* Highlight Glow */}
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent"></div>
              
              <div className="flex justify-between items-end text-sm">
                 <div className="flex items-center gap-2 text-yellow-400 font-medium animate-pulse">
                   <Loader2 size={16} className="animate-spin" />
                   <span>
                     {loadingProgress < 30 ? "Analisando perfil..." :
                      loadingProgress < 60 ? "Criando copy persuasiva..." :
                      loadingProgress < 85 ? "Aplicando gatilhos mentais..." :
                      "Finalizando estratégia..."}
                   </span>
                 </div>
                 <span className="text-gray-400 font-mono font-bold">{Math.round(loadingProgress)}%</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 shadow-[0_0_10px_rgba(234,179,8,0.5)] transition-all duration-300 ease-out rounded-full"
                   style={{ width: `${loadingProgress}%` }}
                 />
              </div>
           </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12 bg-black py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
           <p className="text-gray-600 text-sm">
             Desenvolvido para empreendedores visionários.
             <br />
             <span className="text-gray-700 text-xs mt-2 block">Não oficial Hinode. Ferramenta de apoio.</span>
           </p>
        </div>
      </footer>
    </div>
  );
};

export default App;