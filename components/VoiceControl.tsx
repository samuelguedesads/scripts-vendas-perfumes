import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2, Waves } from 'lucide-react';

interface VoiceControlProps {
  onVoiceInput: (text: string) => void;
  isLoading: boolean;
}

export const VoiceControl: React.FC<VoiceControlProps> = ({ onVoiceInput, isLoading }) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessingAudio, setIsProcessingAudio] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onstart = () => {
        setIsListening(true);
        setIsProcessingAudio(false);
      };
      
      // Triggered when the user stops speaking but before results are returned
      recognitionRef.current.onspeechend = () => {
        setIsProcessingAudio(true);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setIsProcessingAudio(false);
      };
      
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          onVoiceInput(transcript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        setIsProcessingAudio(false);
      };
    } else {
      setIsSupported(false);
    }
  }, [onVoiceInput]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  if (!isSupported) return null;

  return (
    <div className="relative group">
      {/* Listening/Recording Ripple */}
      {isListening && !isProcessingAudio && (
        <>
          <span className="absolute inset-0 rounded-xl bg-red-500 animate-ping opacity-20"></span>
          <span className="absolute -inset-1 rounded-xl bg-red-500/20 animate-pulse"></span>
        </>
      )}

      {/* Processing Audio Ripple */}
      {isProcessingAudio && (
        <>
          <span className="absolute inset-0 rounded-xl bg-purple-500 animate-ping opacity-30 duration-700"></span>
          <span className="absolute -inset-2 rounded-xl bg-purple-500/10 animate-pulse"></span>
        </>
      )}

      <button
        onClick={toggleListening}
        disabled={isLoading || isProcessingAudio}
        className={`
          relative z-10 flex items-center justify-center p-3 rounded-xl transition-all duration-300 border
          ${isProcessingAudio 
            ? 'bg-purple-600 border-purple-500 text-white scale-105 cursor-wait'
            : isListening 
              ? 'bg-red-600 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)] scale-110' 
              : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700 hover:text-white'
          }
          ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        title={isProcessingAudio ? "Processando áudio..." : "Falar ideia (Voz)"}
      >
        {isLoading ? (
          <Loader2 className="animate-spin" size={20} />
        ) : isProcessingAudio ? (
          <Waves className="animate-pulse" size={20} />
        ) : isListening ? (
          <MicOff size={20} />
        ) : (
          <Mic size={20} />
        )}
      </button>

      {/* Optional Status Tooltip */}
      {(isListening || isProcessingAudio) && (
        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 pointer-events-none">
          <div className="bg-black/80 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider py-1 px-2 rounded-md border border-white/10 whitespace-nowrap">
             {isProcessingAudio ? 'Processando...' : 'Ouvindo...'}
          </div>
        </div>
      )}
    </div>
  );
};