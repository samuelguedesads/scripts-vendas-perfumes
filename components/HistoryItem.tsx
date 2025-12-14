import React from 'react';
import { SalesStrategy, StrategyType } from '../types';
import { Instagram, MessageCircle, Users, Smartphone, Sparkles, Heart } from 'lucide-react';

interface HistoryItemProps {
  strategy: SalesStrategy;
  isActive: boolean;
  onClick: () => void;
}

export const HistoryItem: React.FC<HistoryItemProps> = ({ strategy, isActive, onClick }) => {
  
  // Helper to determine icon based on strategy type
  const getIcon = () => {
    switch (strategy.type) {
      case StrategyType.SOCIAL_MEDIA: return <Instagram size={14} />;
      case StrategyType.WHATSAPP_DIRECT: return <MessageCircle size={14} />;
      case StrategyType.STATUS_STORY: return <Smartphone size={14} />;
      case StrategyType.PRESENTIAL: return <Users size={14} />;
      default: return <Sparkles size={14} />;
    }
  };

  // Helper to determine color theme based on perfume name (pseudo-random but consistent)
  const getTheme = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('empire') || n.includes('gold')) return 'from-yellow-600 to-yellow-800 text-yellow-100';
    if (n.includes('grace') || n.includes('purple')) return 'from-purple-600 to-purple-800 text-purple-100';
    if (n.includes('ina') || n.includes('ella')) return 'from-pink-600 to-rose-800 text-pink-100';
    if (n.includes('lattitude') || n.includes('sport')) return 'from-blue-600 to-slate-800 text-blue-100';
    if (n.includes('feelin')) return 'from-orange-600 to-red-800 text-orange-100';
    return 'from-gray-700 to-gray-900 text-gray-200'; // Default
  };

  const themeClass = getTheme(strategy.perfumeFocus);
  const initials = strategy.perfumeFocus.slice(0, 2).toUpperCase();

  return (
    <div 
      onClick={onClick}
      className={`group relative p-3 rounded-xl border cursor-pointer transition-all duration-300 hover:shadow-lg ${
        isActive 
        ? 'bg-gray-800 border-yellow-500/50 shadow-yellow-900/10 translate-x-1' 
        : 'bg-gray-900/40 border-gray-800 hover:bg-gray-800 hover:border-gray-700 hover:translate-x-1'
      }`}
    >
      <div className="flex gap-3 items-start">
        {/* Visual Thumbnail */}
        <div className={`shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br ${themeClass} flex items-center justify-center font-bold text-xs shadow-inner border border-white/10 relative`}>
          {initials}
          {strategy.isFavorite && (
             <div className="absolute -top-1.5 -right-1.5 bg-red-500 rounded-full p-0.5 border-2 border-gray-900">
               <Heart size={8} className="text-white fill-white" />
             </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className={`font-semibold text-sm leading-tight mb-1 truncate ${isActive ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>
            {strategy.title}
          </h4>
          
          <div className="flex items-center gap-2 mb-1">
             <span className="text-[10px] uppercase tracking-wider font-medium text-gray-500 bg-gray-950/50 px-1.5 rounded border border-gray-800">
               {strategy.perfumeFocus}
             </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            {getIcon()}
            <span className="truncate">{strategy.type || 'Geral'}</span>
          </div>
        </div>
      </div>
      
      {/* Active Indicator */}
      {isActive && (
        <div className="absolute left-0 top-4 bottom-4 w-1 bg-yellow-500 rounded-r-full shadow-[0_0_10px_rgba(234,179,8,0.5)]"></div>
      )}
    </div>
  );
};