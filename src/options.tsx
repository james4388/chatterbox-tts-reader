import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFAULT_SETTINGS, getUserSettings, saveUserSettings } from './utils/storage';
import type { UserSettings } from './utils/storage';
import './index.css';

function OptionsApp() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getUserSettings().then(setSettings);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    let finalValue: any = value;
    if (type === 'number') {
      finalValue = parseInt(value, 10);
    }
    setSettings(prev => ({ ...prev, [name]: finalValue }));
    setSaved(false);
  };

  const handleSave = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    await saveUserSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Chatterbox Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Configure your AI TTS engine and playback preferences.</p>
        </div>

        <form onSubmit={handleSave} className="space-y-6 bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          
          <div className="space-y-4">
            <h2 className="text-xl font-semibold border-b border-slate-200 dark:border-slate-700 pb-2">API Configuration</h2>
            
            <div>
              <label className="block text-sm font-medium mb-1">API Endpoint</label>
              <input 
                type="text" 
                name="apiEndpoint" 
                value={settings.apiEndpoint} 
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">API Key (Required)</label>
              <input 
                type="password" 
                name="apiKey" 
                value={settings.apiKey} 
                onChange={handleChange}
                placeholder="sk-..."
                className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Model</label>
                <input 
                  type="text" 
                  name="apiModel" 
                  value={settings.apiModel} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Voice</label>
                <input 
                  type="text" 
                  name="voice" 
                  value={settings.voice} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 mt-6 border-t border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-semibold border-b border-slate-200 dark:border-slate-700 pb-2">Reading Preferences</h2>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1">Max Paragraph Length</label>
                <p className="text-xs text-slate-500 mb-2">Chunks over this will be split by sentences.</p>
                <input 
                  type="number" 
                  name="maxLength" 
                  value={settings.maxLength} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Prefetch Audio Count</label>
                <p className="text-xs text-slate-500 mb-2">Number of upcoming chunks to cache in RAM.</p>
                <input 
                  type="number" 
                  name="prefetchCount" 
                  value={settings.prefetchCount} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Keep Previous Count</label>
                <p className="text-xs text-slate-500 mb-2">Number of past chunks to keep in RAM for replay.</p>
                <input 
                  type="number" 
                  name="keepPreviousCount" 
                  value={settings.keepPreviousCount} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
            {saved && <span className="text-green-500 text-sm font-medium tracking-wide animate-pulse">Settings saved!</span>}
            <button 
              type="submit"
              className="ml-auto px-6 py-2.5 bg-primary hover:bg-primaryHover text-white font-medium rounded-lg shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(<OptionsApp />);
}
