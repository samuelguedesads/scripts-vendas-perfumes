import React, { useState } from 'react';
import { SalesStrategy } from '../types';
import { Copy, Check, Share2, Sparkles, Target, Zap, MessageCircle, Layers, Heart, Phone, FileText } from 'lucide-react';

interface StrategyCardProps {
  strategy: SalesStrategy;
  onToggleFavorite: (id: string) => void;
}

export const StrategyCard: React.FC<StrategyCardProps> = ({ strategy, onToggleFavorite }) => {
  const [copied, setCopied] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedTitle, setCopiedTitle] = useState(false);

  // Create a formatted block of text including title, hook, and script
  const fullContentToCopy = `*${strategy.title}*\n\n⚡ *Gatilho:* ${strategy.hook}\n\n💬 *Script:*\n${strategy.script}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullContentToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyTitleScript = () => {
    navigator.clipboard.writeText(strategy.script);
    setCopiedTitle(true);
    setTimeout(() => setCopiedTitle(false), 2000);
  };

  const handleCopyAll = () => {
    const allContent = `*${strategy.title}*

⚡ *Gatilho:* ${strategy.hook}
🎯 *Público:* ${strategy.targetAudience}
💎 *Produto:* ${strategy.perfumeFocus}

💬 *Script:*
${strategy.script}

📋 *Passo a Passo:*
${strategy.actionSteps.map((step, i) => `${i + 1}. ${step}`).join('\n')}

🔄 *Cenários:*
${strategy.scenarios.map(s => `• ${s.situation}: ${s.adaptation}`).join('\n')}
`.trim();

    navigator.clipboard.writeText(allContent);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: strategy.title,
        text: fullContentToCopy,
      }).catch(console.error);
    } else {
      handleCopy();
    }
  };

  const handleWhatsAppShare = () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(fullContentToCopy)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-md border border-gray-700 rounded-2xl overflow-hidden shadow-2xl animate-fade-in-up transition-all duration-300">
      {/* Header with visual flair */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-yellow-500/20 rounded-full blur-2xl"></div>
        <div className="flex justify-between items-start relative z-10">
          <div className="flex-1 pr-4">
            <span className="inline-flex items-center gap-1 bg-yellow-500/20 text-yellow-400 text-xs font-bold px-2 py-1 rounded-full mb-2 border border-yellow-500/30">
              <Sparkles size={12} />
              {strategy.perfumeFocus}
            </span>
            
            {/* Clickable Title for Script Copy */}
            <div 
              onClick={handleCopyTitleScript}
              className="group cursor-pointer relative w-fit transition-transform active:scale-[0.98]"
              title="Clique para copiar apenas o script"
            >
              <h2 className={`text-2xl font-bold leading-tight transition-all duration-300 flex items-center gap-2 ${copiedTitle ? 'text-green-400' : 'text-white group-hover:text-gray-200'}`}>
                {strategy.title}
                {copiedTitle ? (
                  <Check size={20} className="animate-in fade-in zoom-in duration-300" />
                ) : (
                  <Copy size={16} className="opacity-0 group-hover:opacity-50 transition-opacity text-gray-400" />
                )}
              </h2>
              
              {/* Tooltip feedback above title */}
              <div className={`absolute -top-8 left-0 pointer-events-none transition-all duration-300 transform ${copiedTitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
                <span className="bg-green-500 text-black text-xs font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap">
                  Script Copiado!
                </span>
                <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-green-500 ml-4"></div>
              </div>
              
              {/* Hover hint */}
              {!copiedTitle && (
                <div className="absolute -top-8 left-0 pointer-events-none transition-all duration-200 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 hidden md:block">
                  <span className="bg-gray-900 text-gray-300 text-[10px] px-2 py-1 rounded border border-gray-700 shadow-xl whitespace-nowrap">
                    Copiar Script
                  </span>
                </div>
              )}
            </div>

          </div>
          <button 
            onClick={() => onToggleFavorite(strategy.id)}
            className={`p-2.5 rounded-full backdrop-blur-md transition-all duration-300 ${
              strategy.isFavorite 
                ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' 
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
            title={strategy.isFavorite ? "Remover dos favoritos" : "Salvar nos favoritos"}
          >
            <Heart 
              size={22} 
              className={`transition-transform duration-300 ${strategy.isFavorite ? 'fill-current scale-110' : 'scale-100'}`} 
            />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Hook Section */}
        <div className="flex items-start gap-3 bg-gray-900/50 p-4 rounded-xl border border-gray-700/50">
          <div className="bg-red-500/20 p-2 rounded-lg text-red-400 shrink-0">
            <Zap size={20} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">O Gatilho (Hook)</h3>
            <p className="text-gray-200 font-medium italic">"{strategy.hook}"</p>
          </div>
        </div>

        {/* Script Section */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <MessageCircle size={16} />
              Script de Venda
            </h3>
            <div className="flex gap-2">
              <button 
                onClick={handleCopy}
                className={`text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-300 border ${
                  copied 
                    ? 'bg-green-600 text-white border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)] scale-105' 
                    : 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600 hover:scale-105'
                }`}
                title="Copiar texto"
              >
                <div className="relative w-3.5 h-3.5">
                  <Copy 
                    size={14} 
                    className={`absolute inset-0 transition-all duration-300 ${copied ? 'opacity-0 rotate-90 scale-0' : 'opacity-100 rotate-0 scale-100'}`} 
                  />
                  <Check 
                    size={14} 
                    className={`absolute inset-0 transition-all duration-300 ${copied ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-0'}`} 
                  />
                </div>
                <span>{copied ? 'Copiado!' : 'Copiar'}</span>
              </button>
              
              <button 
                onClick={handleWhatsAppShare}
                className="text-xs flex items-center gap-1 bg-green-600 hover:bg-green-500 text-white px-3 py-1.5 rounded-lg transition-colors border border-green-500/50"
                title="Enviar no WhatsApp"
              >
                <Phone size={14} className="fill-current" />
                WhatsApp
              </button>
            </div>
          </div>
          <div className="bg-black/40 p-4 rounded-xl border border-gray-700 text-gray-300 whitespace-pre-line font-mono text-sm leading-relaxed relative group shadow-inner">
             {strategy.script}
          </div>
          <button 
            onClick={handleShare}
            className="w-full py-2 flex items-center justify-center gap-2 text-yellow-500 border border-yellow-500/30 hover:bg-yellow-500/10 rounded-lg transition-all text-sm font-medium"
          >
            <Share2 size={16} /> Compartilhar App Nativo
          </button>
        </div>

        {/* Action Steps */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Target size={16} />
            Plano de Ação
          </h3>
          <ul className="space-y-3">
            {strategy.actionSteps.map((step, idx) => (
              <li key={idx} className="flex gap-3 text-sm text-gray-300">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-900/50 text-purple-300 flex items-center justify-center font-bold text-xs border border-purple-700/50 shadow-sm">
                  {idx + 1}
                </span>
                <span className="mt-0.5">{step}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Scenarios Section */}
        {strategy.scenarios && strategy.scenarios.length > 0 && (
          <div className="bg-gray-800/30 rounded-xl p-5 border border-gray-700/50">
             <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Layers size={16} />
              Cenários de Aplicação
            </h3>
            <div className="grid gap-4 md:grid-cols-1">
              {strategy.scenarios.map((scenario, idx) => (
                <div key={idx} className="bg-gray-900/80 p-4 rounded-lg border-l-4 border-yellow-500 shadow-lg">
                  <h4 className="font-bold text-white text-sm mb-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                    {scenario.situation}
                  </h4>
                  <p className="text-sm text-gray-400 pl-4 border-l border-gray-700 ml-1 mt-2">
                    {scenario.adaptation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Copy All Button */}
        <button
          onClick={handleCopyAll}
          className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition-all duration-300 relative overflow-hidden ${
            copiedAll 
              ? 'bg-green-600 text-white border border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)] scale-[1.02]' 
              : 'bg-gradient-to-r from-gray-700 to-gray-800 text-gray-200 border border-gray-600 hover:border-gray-500 hover:from-gray-600 hover:to-gray-700 shadow-lg hover:shadow-gray-900/40 active:scale-95'
          }`}
        >
          <div className="relative w-5 h-5">
            <FileText 
              size={20} 
              className={`absolute inset-0 transition-all duration-300 ${copiedAll ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'}`} 
            />
            <Check 
              size={20} 
              className={`absolute inset-0 transition-all duration-300 ${copiedAll ? 'opacity-100 rotate-0 scale-125' : 'opacity-0 -rotate-90 scale-50'}`} 
            />
          </div>
          <span>{copiedAll ? 'Tudo Copiado!' : 'Copiar Estratégia Completa'}</span>
        </button>

        <div className="pt-4 border-t border-gray-700">
           <p className="text-xs text-center text-gray-500">
              Público Alvo: <span className="text-gray-400">{strategy.targetAudience}</span>
           </p>
        </div>
      </div>
    </div>
  );
};