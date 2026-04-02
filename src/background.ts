import { OpenAITTSProvider } from './api/tts-provider';

// Simple LRU-style cache for prefetching (Evicts oldest when size > MAX_CACHE_SIZE)
const audioCache = new Map<number, string>(); // index -> objectURL or base64 audio
const MAX_CACHE_SIZE = 5;

// Load config from storage (set by your Options page)
let ttsProvider: OpenAITTSProvider;
chrome.storage.sync.get(['apiEndpoint', 'apiKey'], (res) => {
  ttsProvider = new OpenAITTSProvider(
    res.apiEndpoint || 'http://localhost:8080', 
    res.apiKey || 'sk-local'
  );
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'chatterbox-read',
    title: 'Read with AI',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'chatterbox-read' && info.selectionText && tab?.id) {
    startReadingSession(info.selectionText, tab.id);
  }
});

function startReadingSession(text: string, tabId: number) {
  // 1. Chunk the text (Regex to split by sentence boundaries)
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  
  // 2. Send the chunks to the Content Script to render the React UI
  chrome.tabs.sendMessage(tabId, { type: 'INIT_READER', payload: sentences });

  // 3. Clear old cache and start prefetching the first 3 sentences
  audioCache.clear();
  prefetchAudio(sentences, 0);
}

async function prefetchAudio(sentences: string[], startIndex: number) {
  for (let i = startIndex; i < Math.min(startIndex + 4, sentences.length); i++) {
    if (!audioCache.has(i)) {
      try {
        const audioBuffer = await ttsProvider.generateAudio({ text: sentences[i] });
        // Convert ArrayBuffer to Base64 to pass to content script safely
        const base64Audio = arrayBufferToBase64(audioBuffer); 
        
        // Eviction logic
        if (audioCache.size >= MAX_CACHE_SIZE) {
            const firstKey = audioCache.keys().next().value;
            if (firstKey !== undefined) audioCache.delete(firstKey);
        }
        
        audioCache.set(i, base64Audio);
      } catch (err) {
        console.error(`Failed to prefetch sentence ${i}`, err);
      }
    }
  }
}

// Helper to convert ArrayBuffer to Base64 for message passing
function arrayBufferToBase64(buffer: ArrayBuffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}