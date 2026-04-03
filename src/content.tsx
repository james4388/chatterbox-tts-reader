import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AudioProvider, useAudio } from './store/AudioProvider';
import { PlayerOverlay } from './components/PlayerOverlay';
import tailwindStyles from './index.css?inline';

// Global variable to keep track of the root
let rootElement: HTMLElement | null = null;
let shadowRoot: ShadowRoot | null = null;
let reactRoot: ReturnType<typeof createRoot> | null = null;

function ContentApp({ initialText }: { initialText: string }) {
  const { loadText, play } = useAudio();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (initialText) {
      loadText(initialText).then(() => {
        play(); // Auto-start playback
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialText]);

  if (!isVisible) return null;

  return (
    <PlayerOverlay onClose={() => setIsVisible(false)} />
  );
}

function mountReactApp(text: string) {
  if (!rootElement) {
    rootElement = document.createElement('div');
    rootElement.id = 'chatterbox-tts-reader-root';
    // Essential purely to ensure we sit on top and don't break page flow
    rootElement.style.position = 'fixed';
    rootElement.style.zIndex = '2147483647'; // Max z-index
    rootElement.style.top = '0';
    rootElement.style.left = '0';
    rootElement.style.width = '0';
    rootElement.style.height = '0';
    rootElement.style.overflow = 'visible';
    
    document.body.appendChild(rootElement);

    shadowRoot = rootElement.attachShadow({ mode: 'open' });
    
    // Inject Tailwind CSS into shadow dom
    const styleTag = document.createElement('style');
    styleTag.textContent = tailwindStyles;
    shadowRoot.appendChild(styleTag);

    const mountPoint = document.createElement('div');
    mountPoint.id = 'chatterbox-mount-point';
    mountPoint.className = 'w-full h-full';
    shadowRoot.appendChild(mountPoint);

    reactRoot = createRoot(mountPoint);
  }

  // Render or re-render
  if (reactRoot) {
    reactRoot.render(
      <React.StrictMode>
         <AudioProvider>
           <ContentApp initialText={text} />
         </AudioProvider>
      </React.StrictMode>
    );
  }
}

// Listen for messages from standard extension flows
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'START_READING') {
    const finalString = message.text || "";
    
    if (finalString) {
      mountReactApp(finalString);
    }
    
    sendResponse({ status: 'ok' });
  }
});
