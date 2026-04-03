export interface UserSettings {
  apiKey: string;
  apiEndpoint: string;
  apiModel: string;
  voice: string;
  maxLength: number;
  prefetchCount: number;
  keepPreviousCount: number;
}

export const DEFAULT_SETTINGS: UserSettings = {
  apiKey: '',
  apiEndpoint: 'https://api.openai.com/v1/audio/speech',
  apiModel: 'tts-1',
  voice: 'alloy',
  maxLength: 400,
  prefetchCount: 3,
  keepPreviousCount: 3,
};

export async function getUserSettings(): Promise<UserSettings> {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    const data = await chrome.storage.local.get('settings');
    return { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  }
  return DEFAULT_SETTINGS; // Fallback for pure browser rendering during development
}

export async function saveUserSettings(settings: Partial<UserSettings>): Promise<void> {
  const current = await getUserSettings();
  const next = { ...current, ...settings };
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    await chrome.storage.local.set({ settings: next });
  }
}
