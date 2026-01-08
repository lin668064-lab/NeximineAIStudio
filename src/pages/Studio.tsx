import React, { useState, useEffect, useRef } from 'react';
import { useAuth, ProcessingMode, generateContent, fileToBase64, GEMINI_MODELS, SUPPORTED_LANGUAGES } from '@neximine/shared';
import { 
  Upload, 
  FileAudio, 
  FileVideo, 
  Download, 
  Sparkles, 
  AlertCircle,
  Settings2,
  CheckCircle2,
  Languages,
  Subtitles,
  FileText,
  Globe,
  Copy,
  Check,
  Type,
  RotateCcw,
  Command,
  XCircle
} from 'lucide-react';

export const Studio: React.FC = () => {
  const { userConfig, updateUserConfig } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [sourceText, setSourceText] = useState('');
  const [customInstructions, setCustomInstructions] = useState('');
  const [mode, setMode] = useState<ProcessingMode>(ProcessingMode.SUBTITLE);
  const [targetLanguage, setTargetLanguage] = useState('Burmese (Myanmar)');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultText, setResultText] = useState('');
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const [localApiKey, setLocalApiKey] = useState(userConfig.apiKey);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setLocalApiKey(userConfig.apiKey);
  }, [userConfig.apiKey]);

  useEffect(() => {
    setError('');
    setResultText('');
  }, [mode]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 100 * 1024 * 1024) {
        setError("File size exceeds 100MB limit.");
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleApiKeyBlur = () => {
    if (localApiKey !== userConfig.apiKey) {
      updateUserConfig({ apiKey: localApiKey });
    }
  };

  const handleReset = () => {
    if (isProcessing && abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsProcessing(false);
    }
    setFile(null);
    setSourceText('');
    setCustomInstructions('');
    setResultText('');
    setError('');
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsProcessing(false);
      setError("Operation cancelled by user.");
    }
  };

  const handleProcess = async () => {
    if (!localApiKey) {
      setError("Please provide a valid Gemini API Key in the settings panel above.");
      setShowSettings(true);
      return;
    }

    if (mode === ProcessingMode.TRANSLATION && !sourceText.trim()) {
      setError("Please enter text to translate.");
      return;
    }

    if (mode !== ProcessingMode.TRANSLATION && !file) {
      setError("Please upload a media file.");
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsProcessing(true);
    setError('');
    setResultText('');

    try {
      let base64Data: string | null = null;
      let mimeType: string | null = null;

      if (mode !== ProcessingMode.TRANSLATION && file) {
        base64Data = await fileToBase64(file);
        mimeType = file.type;
      }

      const response = await generateContent(
        localApiKey,
        userConfig.model,
        mode,
        base64Data,
        mimeType,
        sourceText,
        targetLanguage,
        customInstructions,
        controller.signal
      );

      setResultText(response);

    } catch (err: any) {
      if (err.message === "Process cancelled by user.") {
        setError("Process cancelled.");
      } else {
        setError(err.message);
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setIsProcessing(false);
        abortControllerRef.current = null;
      }
    }
  };

  const downloadResult = (extension: string) => {
    const element = document.createElement("a");
    const file = new Blob([resultText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `neximine_output_${Date.now()}.${extension}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(resultText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasSrtTimestamps = React.useMemo(() => {
    return /\d{1,2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{3}/.test(resultText);
  }, [resultText]);

  const ModeCard = ({ id, label, icon: Icon, desc }: any) => (
    <button
      onClick={() => setMode(id)}
      className={`relative flex flex-col items-start p-4 rounded-xl border-2 transition-all duration-200 w-full text-left h-full ${
        mode === id
          ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10 shadow-lg shadow-brand-500/10'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-brand-300 dark:hover:border-slate-600'
      }`}
    >
      <div className={`p-2.5 rounded-lg mb-3 ${
        mode === id ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
      }`}>
        <Icon size={20} />
      </div>
      <h4 className={`font-semibold text-sm ${mode === id ? 'text-brand-900 dark:text-brand-100' : 'text-slate-900 dark:text-slate-100'}`}>{label}</h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{desc}</p>
      {mode === id && (
        <div className="absolute top-4 right-4 text-brand-500">
          <CheckCircle2 size={18} />
        </div>
      )}
    </button>
  );

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Studio Workspace</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Transform your media with AI-powered processing.</p>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-red-500 dark:hover:text-red-400 transition-colors"
            title="Reset Workspace"
          >
            <RotateCcw size={16} />
            <span className="text-sm font-medium">Reset</span>
          </button>
          
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-sm transition-all ${
              showSettings || !userConfig.apiKey
                ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/20 dark:border-brand-800 dark:text-brand-300' 
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Settings2 size={16} />
            <span>Config & API</span>
            {!userConfig.apiKey && <span className="flex w-2 h-2 rounded-full bg-red-500 animate-pulse ml-1"></span>}
          </button>
        </div>
      </div>

      {(showSettings || !userConfig.apiKey) && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 animate-in fade-in slide-in-from-top-4">
           <h3 className="font-semibold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
             <Settings2 size={18} className="text-brand-500" />
             API Configuration
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Google Gemini API Key</label>
                <div className="relative">
                  <input 
                    type="password" 
                    value={localApiKey}
                    onChange={(e) => setLocalApiKey(e.target.value)}
                    onBlur={handleApiKeyBlur}
                    placeholder="Enter your API Key..."
                    className="w-full pl-4 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:outline-none transition-all"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1.5">
                  Get a free key at <a href="https://aistudio.google.com" target="_blank" className="text-brand-600 hover:underline font-medium">Google AI Studio</a>.
                </p>
             </div>
             <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Model Selection</label>
                <select 
                  value={userConfig.model}
                  onChange={(e) => updateUserConfig({ model: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:outline-none cursor-pointer"
                >
                  {GEMINI_MODELS.map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
             </div>
           </div>
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-0">
        
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
          <div className="p-6 flex-1 overflow-y-auto space-y-8 custom-scrollbar">
            
            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs border border-slate-200 dark:border-slate-700">1</span>
                Processing Mode
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                   <ModeCard id={ProcessingMode.SUBTITLE} label="Subtitle (SRT)" icon={Subtitles} desc="Timestamped subtitles for video." />
                </div>
                <ModeCard id={ProcessingMode.TRANSCRIPTION} label="Transcribe" icon={FileText} desc="Clean text." />
                <ModeCard id={ProcessingMode.TRANSLATION} label="Text Translate" icon={Globe} desc="Text-to-Text." />
              </div>
            </section>

            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs border border-slate-200 dark:border-slate-700">2</span>
                {mode === ProcessingMode.TRANSLATION ? 'Source Text & Commands' : 'Input Media'}
              </h3>
              
              {mode === ProcessingMode.TRANSLATION ? (
                <div className="space-y-4">
                  <div className="relative">
                    <div className="absolute top-3 left-3 text-slate-400">
                      <Type size={18} />
                    </div>
                    <textarea
                      value={sourceText}
                      onChange={(e) => setSourceText(e.target.value)}
                      placeholder="Enter or paste the text you want to translate here..."
                      className="w-full pl-10 pr-4 py-3 h-40 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-brand-500 focus:outline-none resize-none"
                    />
                  </div>
                  
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Command size={16} />
                    </div>
                    <input
                      type="text"
                      value={customInstructions}
                      onChange={(e) => setCustomInstructions(e.target.value)}
                      placeholder="Custom Commands (Optional): e.g. Do not translate proper nouns"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-brand-500 focus:outline-none text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className={`relative group border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 ${
                  file 
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10' 
                    : 'border-slate-300 dark:border-slate-700 hover:border-brand-400 dark:hover:border-brand-600 bg-slate-50 dark:bg-slate-950/50'
                }`}>
                  <input 
                    type="file" 
                    id="media-upload" 
                    className="hidden" 
                    accept="audio/*,video/*"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="media-upload" className="cursor-pointer flex flex-col items-center gap-3 relative z-10">
                    {file ? (
                      <>
                        <div className="w-12 h-12 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400">
                          {file.type.startsWith('video') ? <FileVideo size={24} /> : <FileAudio size={24} />}
                        </div>
                        <div>
                          <p className="font-semibold text-brand-900 dark:text-brand-100 truncate max-w-[200px]">{file.name}</p>
                          <p className="text-xs text-brand-600/70 dark:text-brand-400/70 font-medium">{(file.size / (1024*1024)).toFixed(2)} MB</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 flex items-center justify-center text-slate-500 transition-colors">
                          <Upload size={24} />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-200">Click to upload or drag & drop</p>
                          <p className="text-xs text-slate-500 mt-1">MP3, MP4, WAV (Max 100MB)</p>
                        </div>
                      </>
                    )}
                  </label>
                  {file && (
                    <button 
                      onClick={(e) => { e.preventDefault(); setFile(null); }}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-white/50 hover:bg-white dark:bg-black/20 dark:hover:bg-black/40 text-red-500 transition-colors"
                    >
                       <div className="w-4 h-4 flex items-center justify-center">×</div>
                    </button>
                  )}
                </div>
              )}
            </section>

            <section>
               <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs border border-slate-200 dark:border-slate-700">3</span>
                Target Language
              </h3>
               <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-500">
                    <Languages size={18} />
                  </div>
                  <select
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500 focus:outline-none appearance-none cursor-pointer shadow-sm font-medium"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
               </div>
            </section>
          </div>

          <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
             {error && (
              <div className="mb-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm flex gap-2 border border-red-100 dark:border-red-900/30">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                {error}
              </div>
            )}
            
            {isProcessing ? (
              <button
                onClick={handleCancel}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-500/25 flex items-center justify-center gap-3 transition-all transform active:scale-[0.98]"
              >
                 <XCircle size={20} />
                 <span>Cancel Processing</span>
              </button>
            ) : (
              <button
                onClick={handleProcess}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-brand-500/25 flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                <Sparkles size={20} className="text-brand-200" />
                <span>Start Processing</span>
              </button>
            )}
          </div>
        </div>

        <div className="xl:col-span-7 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col h-full overflow-hidden relative">
           
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/30 dark:bg-slate-900/30">
             <h3 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full ${resultText ? 'bg-green-500 shadow-sm shadow-green-500/50' : 'bg-slate-300 dark:bg-slate-700'}`}></div>
               Result Output
             </h3>
             <div className="flex gap-2">
               <button
                 onClick={copyToClipboard}
                 disabled={!resultText}
                 className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
                 title="Copy to Clipboard"
               >
                 {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
               </button>
               <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 mx-1"></div>
               <button 
                 onClick={() => downloadResult('txt')}
                 disabled={!resultText}
                 className="px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 bg-white dark:bg-slate-950 disabled:opacity-50 transition-colors"
               >
                 TXT
               </button>
               {(mode === ProcessingMode.SUBTITLE || hasSrtTimestamps) && (
                 <button 
                   onClick={() => downloadResult('srt')}
                   disabled={!resultText}
                   className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-brand-600 text-white rounded-lg hover:bg-brand-500 shadow-md shadow-brand-500/20 disabled:opacity-50 disabled:shadow-none transition-all"
                 >
                   <Download size={14} />
                   SRT
                 </button>
               )}
             </div>
          </div>

          <div className="flex-1 relative">
            <textarea 
              value={resultText}
              onChange={(e) => setResultText(e.target.value)}
              placeholder="The AI generated output will appear here after processing..."
              className="absolute inset-0 w-full h-full p-6 bg-white dark:bg-slate-950 font-mono text-sm leading-relaxed resize-none focus:outline-none text-slate-800 dark:text-slate-300 custom-scrollbar selection:bg-brand-200 dark:selection:bg-brand-900"
              spellCheck={false}
            />
            {!resultText && !isProcessing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 pointer-events-none">
                <Sparkles size={48} strokeWidth={1} />
                <p className="mt-4 font-medium text-sm">Ready to generate</p>
              </div>
            )}
            
            {isProcessing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm z-10 transition-all duration-300">
                 <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mb-4"></div>
                 <p className="text-brand-700 dark:text-brand-300 font-semibold animate-pulse">Generating Content...</p>
                 <p className="text-xs text-slate-500 mt-2">This may take a few moments</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};