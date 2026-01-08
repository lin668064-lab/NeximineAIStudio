import React, { useState, useEffect } from 'react';
import { useAuth, generateTopicIdeas, generateVideoScript, SUPPORTED_LANGUAGES, LOCAL_STORAGE_CC_IDEA_STATE, LOCAL_STORAGE_CC_SCRIPT_STATE } from '@neximine/shared';
import { 
  Lightbulb, 
  MessageSquare, 
  Settings2, 
  Copy, 
  Loader2, 
  Sparkles,
  List,
  PenTool,
  Hash,
  AlertCircle,
  Languages,
  AlignLeft,
  Info,
  Save,
  Trash2,
  Command
} from 'lucide-react';

const CATEGORIES = [
  "Technology & AI",
  "Health & Fitness",
  "Lifestyle & Vlogging",
  "Education & Tutorials",
  "Gaming",
  "Business & Finance",
  "Entertainment",
  "Travel",
  "Food & Cooking",
  "DIY & Crafts",
  "Motivational",
  "News & Politics"
];

export const ContentCreator: React.FC = () => {
  const { userConfig } = useAuth();
  const [activeTool, setActiveTool] = useState<'ideas' | 'script' | null>(null);
  const [localApiKey, setLocalApiKey] = useState(userConfig.apiKey);
  const [showApiKeyError, setShowApiKeyError] = useState(false);

  // Idea Generator State
  const [category, setCategory] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_IDEA_STATE);
    return saved ? JSON.parse(saved).category : CATEGORIES[0];
  });
  const [topic, setTopic] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_IDEA_STATE);
    return saved ? JSON.parse(saved).topic : '';
  });
  const [topicLanguage, setTopicLanguage] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_IDEA_STATE);
    return saved ? JSON.parse(saved).topicLanguage : 'English';
  });
  const [amount, setAmount] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_IDEA_STATE);
    return saved ? JSON.parse(saved).amount : 10;
  });
  const [generatedIdeas, setGeneratedIdeas] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_IDEA_STATE);
    return saved ? JSON.parse(saved).generatedIdeas : '';
  });
  const [isGeneratingIdeas, setIsGeneratingIdeas] = useState(false);

  // Script Writer State
  const [scriptTopic, setScriptTopic] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_SCRIPT_STATE);
    return saved ? JSON.parse(saved).scriptTopic : '';
  });
  const [scriptLanguage, setScriptLanguage] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_SCRIPT_STATE);
    return saved ? JSON.parse(saved).scriptLanguage : 'English';
  });
  const [scriptMaxWords, setScriptMaxWords] = useState<number | ''>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_SCRIPT_STATE);
    return saved ? JSON.parse(saved).scriptMaxWords : '';
  });
  const [scriptInstructions, setScriptInstructions] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_SCRIPT_STATE);
    return saved ? (JSON.parse(saved).scriptInstructions || '') : '';
  });
  const [generatedScript, setGeneratedScript] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CC_SCRIPT_STATE);
    return saved ? JSON.parse(saved).generatedScript : '';
  });
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);

  useEffect(() => {
    setLocalApiKey(userConfig.apiKey);
    if (userConfig.apiKey) setShowApiKeyError(false);
  }, [userConfig.apiKey]);

  // Persistence Effects
  useEffect(() => {
    const state = { category, topic, topicLanguage, amount, generatedIdeas };
    localStorage.setItem(LOCAL_STORAGE_CC_IDEA_STATE, JSON.stringify(state));
  }, [category, topic, topicLanguage, amount, generatedIdeas]);

  useEffect(() => {
    const state = { scriptTopic, scriptLanguage, scriptMaxWords, scriptInstructions, generatedScript };
    localStorage.setItem(LOCAL_STORAGE_CC_SCRIPT_STATE, JSON.stringify(state));
  }, [scriptTopic, scriptLanguage, scriptMaxWords, scriptInstructions, generatedScript]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleGenerateIdeas = async () => {
    if (!localApiKey) {
      setShowApiKeyError(true);
      return;
    }
    setShowApiKeyError(false);
    setIsGeneratingIdeas(true);
    setGeneratedIdeas('');

    try {
      const result = await generateTopicIdeas(
        localApiKey,
        userConfig.model,
        category,
        topic,
        Math.min(100, Math.max(1, amount)),
        topicLanguage
      );
      setGeneratedIdeas(result);
    } catch (error: any) {
      setGeneratedIdeas(`Error: ${error.message}`);
    } finally {
      setIsGeneratingIdeas(false);
    }
  };

  const handleGenerateScript = async () => {
    if (!localApiKey) {
      setShowApiKeyError(true);
      return;
    }
    setShowApiKeyError(false);
    if (!scriptTopic.trim()) return;

    setIsGeneratingScript(true);
    setGeneratedScript('');

    try {
      const result = await generateVideoScript(
        localApiKey,
        userConfig.model,
        scriptTopic,
        scriptLanguage,
        scriptMaxWords,
        scriptInstructions
      );
      setGeneratedScript(result);
    } catch (error: any) {
      setGeneratedScript(`Error: ${error.message}`);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const resetIdeasTool = () => {
    if (confirm("Reset Topic Generator? This will clear your current inputs and results.")) {
      setCategory(CATEGORIES[0]);
      setTopic('');
      setTopicLanguage('English');
      setAmount(10);
      setGeneratedIdeas('');
      localStorage.removeItem(LOCAL_STORAGE_CC_IDEA_STATE);
    }
  };

  const resetScriptTool = () => {
    if(confirm("Reset Script Writer? This will clear your current inputs and generated script.")) {
      setScriptTopic('');
      setScriptLanguage('English');
      setScriptMaxWords('');
      setScriptInstructions('');
      setGeneratedScript('');
      localStorage.removeItem(LOCAL_STORAGE_CC_SCRIPT_STATE);
    }
  };

  const LanguageSelector = ({ value, onChange, label }: { value: string, onChange: (v: string) => void, label?: string }) => (
    <div>
      {label && <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{label}</label>}
      <div className="relative">
        <Languages size={18} className="absolute top-3 left-3 text-slate-400" />
        <select 
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-brand-500 outline-none appearance-none"
        >
          {SUPPORTED_LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </div>
      </div>
    </div>
  );

  const ApiKeyWarning = () => (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-xl p-4 mb-6 flex items-start gap-3 animate-in slide-in-from-top-2">
       <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
       <div>
         <h4 className="font-semibold text-red-700 dark:text-red-400 text-sm">API Key Missing</h4>
         <p className="text-red-600 dark:text-red-300 text-xs mt-1">
           You need to configure your Google Gemini API Key in the Settings menu to use this feature.
         </p>
       </div>
    </div>
  );

  const UsageNote = ({ text }: { text: string }) => (
    <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30 rounded-lg p-3 flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400">
      <Info size={14} className="shrink-0" />
      <span>{text}</span>
    </div>
  );

  if (!activeTool) {
    return (
      <div className="h-full flex flex-col justify-center items-center gap-10 animate-in fade-in zoom-in duration-300">
        <div className="text-center space-y-2">
           <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Content Creator Studio</h1>
           <p className="text-slate-500 dark:text-slate-400 text-lg">Select a tool to begin your creative journey</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl px-4">
          <button 
            onClick={() => setActiveTool('ideas')}
            className="group relative p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500 hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 flex flex-col items-center text-center gap-6"
          >
            <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform duration-300">
              <Lightbulb size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">Topic Generator</h2>
              <p className="text-slate-500 dark:text-slate-400">Generate up to 100 viral-worthy topics and titles based on categories and keywords.</p>
            </div>
            {generatedIdeas && (
              <div className="absolute top-4 right-4 flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-200">
                 <Save size={10} /> Saved
              </div>
            )}
            <div className="mt-auto flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
               <span>Start Generating</span>
               <Sparkles size={18} />
            </div>
          </button>

          <button 
            onClick={() => setActiveTool('script')}
            className="group relative p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-pink-400 dark:hover:border-pink-500 hover:shadow-2xl hover:shadow-pink-500/10 transition-all duration-300 flex flex-col items-center text-center gap-6"
          >
            <div className="w-20 h-20 bg-pink-100 dark:bg-pink-900/30 rounded-2xl flex items-center justify-center text-pink-600 dark:text-pink-400 group-hover:scale-110 transition-transform duration-300">
              <MessageSquare size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">AI Script Writer</h2>
              <p className="text-slate-500 dark:text-slate-400">Generate engaging, voiceover-optimized scripts for your videos instantly.</p>
            </div>
            {generatedScript && (
              <div className="absolute top-4 right-4 flex items-center gap-1 text-xs font-medium text-pink-600 bg-pink-50 px-2 py-1 rounded-full border border-pink-200">
                 <Save size={10} /> Saved
              </div>
            )}
            <div className="mt-auto flex items-center gap-2 text-pink-600 dark:text-pink-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
               <span>Start Writing</span>
               <PenTool size={18} />
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
         <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setActiveTool(null);
                setShowApiKeyError(false);
              }}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500"
            >
              ← Back
            </button>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              {activeTool === 'ideas' ? <Lightbulb className="text-amber-500" /> : <MessageSquare className="text-pink-500" />}
              {activeTool === 'ideas' ? 'Topic Generator' : 'AI Script Writer'}
            </h2>
         </div>
      </div>

      {activeTool === 'ideas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-0">
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Settings2 size={20} className="text-slate-400" />
                Configuration
              </h3>
              <button 
                onClick={resetIdeasTool}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                title="Reset Inputs & Results"
              >
                <Trash2 size={16} />
              </button>
            </div>

            {showApiKeyError && <ApiKeyWarning />}
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Category</label>
                <div className="relative">
                  <List size={18} className="absolute top-3 left-3 text-slate-400" />
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-amber-500 outline-none"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Focus Topic <span className="text-slate-400 font-normal text-xs ml-1">(Optional)</span>
                </label>
                <div className="relative">
                   <Hash size={18} className="absolute top-3 left-3 text-slate-400" />
                   <input 
                      type="text" 
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g. iPhone 16 Pro Review"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-amber-500 outline-none"
                    />
                </div>
              </div>

              <LanguageSelector 
                value={topicLanguage} 
                onChange={setTopicLanguage} 
                label="Target Language"
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Amount: <span className="text-amber-600 font-bold">{amount}</span>
                </label>
                <input 
                  type="range" 
                  min="1" 
                  max="100" 
                  value={amount} 
                  onChange={(e) => setAmount(parseInt(e.target.value))}
                  className="w-full accent-amber-500 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>1</span>
                  <span>50</span>
                  <span>100</span>
                </div>
              </div>

              <button
                onClick={handleGenerateIdeas}
                disabled={isGeneratingIdeas}
                className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isGeneratingIdeas ? <Loader2 className="animate-spin" /> : <Sparkles />}
                Generate Ideas
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
               <h3 className="font-semibold text-slate-700 dark:text-slate-300">Generated Results</h3>
               <button 
                onClick={() => handleCopy(generatedIdeas)}
                disabled={!generatedIdeas}
                className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                title="Copy All"
               >
                 <Copy size={18} />
               </button>
            </div>
            
            <div className="flex-1 overflow-auto p-6 custom-scrollbar">
              {generatedIdeas ? (
                 <pre className="whitespace-pre-wrap font-sans text-base leading-loose text-slate-800 dark:text-slate-200">
                   {generatedIdeas}
                 </pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                   <Lightbulb size={48} className="mb-4 text-slate-300 dark:text-slate-700" />
                   <p>Enter a topic and generate ideas to see them here.</p>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <UsageNote text="You can regenerate new ideas endlessly using this tool until your key expires." />
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Save size={12} />
                <span>Auto-saved</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTool === 'script' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-0">
           <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Settings2 size={20} className="text-slate-400" />
                Script Config
              </h3>
              <button 
                onClick={resetScriptTool}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                title="Reset Inputs & Script"
              >
                <Trash2 size={16} />
              </button>
            </div>

             {showApiKeyError && <div className="mb-6"><ApiKeyWarning /></div>}

             <div className="space-y-6">
               <div>
                 <label className="block text-left text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Topic or Title</label>
                 <div className="relative">
                    <PenTool size={18} className="absolute top-3 left-3 text-slate-400" />
                    <input 
                      type="text" 
                      value={scriptTopic}
                      onChange={(e) => setScriptTopic(e.target.value)}
                      placeholder="e.g. How to bake a cake"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-pink-500 outline-none"
                    />
                 </div>
               </div>
               
               <LanguageSelector 
                  value={scriptLanguage} 
                  onChange={setScriptLanguage} 
                  label="Target Language"
                />

               <div>
                  <label className="block text-left text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                     Max Words <span className="text-slate-400 font-normal ml-1">(Optional)</span>
                  </label>
                  <div className="relative">
                    <AlignLeft size={18} className="absolute top-3 left-3 text-slate-400" />
                    <input 
                      type="number"
                      max="3000"
                      value={scriptMaxWords}
                      onChange={(e) => {
                         const val = e.target.value;
                         if (val === '') setScriptMaxWords('');
                         else {
                           const num = parseInt(val);
                           if (num >= 0 && num <= 3000) setScriptMaxWords(num);
                         }
                      }}
                      placeholder="Limit word count (Max 3000)"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-pink-500 outline-none"
                    />
                  </div>
               </div>

               <div>
                 <label className="block text-left text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Custom Instructions <span className="text-slate-400 font-normal ml-1">(Optional)</span>
                 </label>
                 <div className="relative">
                   <Command size={18} className="absolute top-3 left-3 text-slate-400" />
                   <input 
                     type="text"
                     value={scriptInstructions}
                     onChange={(e) => setScriptInstructions(e.target.value)}
                     placeholder="e.g. Do be funny, Don't mention price"
                     className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-pink-500 outline-none"
                   />
                 </div>
               </div>

               <button 
                 onClick={handleGenerateScript}
                 disabled={!scriptTopic || isGeneratingScript}
                 className="w-full py-4 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-pink-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
               >
                 {isGeneratingScript ? <Loader2 className="animate-spin" /> : <Sparkles />}
                 Create Script
               </button>
             </div>
           </div>

           <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
               <h3 className="font-semibold text-slate-700 dark:text-slate-300">Generated Script</h3>
               <button 
                onClick={() => handleCopy(generatedScript)}
                disabled={!generatedScript}
                className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                title="Copy Script"
               >
                 <Copy size={18} />
               </button>
            </div>
            
            <div className="flex-1 overflow-auto p-6 custom-scrollbar">
              {generatedScript ? (
                 <pre className="whitespace-pre-wrap font-sans text-base leading-loose text-slate-800 dark:text-slate-200">
                   {generatedScript}
                 </pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                   <PenTool size={48} className="mb-4 text-slate-300 dark:text-slate-700" />
                   <p>Enter details and click Create to generate your script.</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <UsageNote text="Content Only: Generates purely spoken narration. No visual cues or camera directions." />
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Save size={12} />
                <span>Auto-saved</span>
              </div>
            </div>
           </div>
        </div>
      )}
    </div>
  );
};