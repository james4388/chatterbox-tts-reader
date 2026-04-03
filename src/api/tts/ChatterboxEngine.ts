import type { TTSEngineInterface } from './TTSEngineInterface';
import type { UserSettings } from '../../utils/storage';

export class ChatterboxEngine implements TTSEngineInterface {
  async generateAudio(text: string, settings: UserSettings): Promise<string> {
    if (!settings.apiKey) {
      throw new Error("ChatterboxEngine: API Key is missing. Please configure it in Options.");
    }

    const response = await fetch(settings.apiEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${settings.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        //model: settings.apiModel || "tts-1",
        input: text,
        voice: settings.voice || "alloy",
        //response_format: "mp3",
      })
    });

    if (!response.ok) {
      const errorData = await response.text().catch(() => '');
      throw new Error(`TTS API Error (${response.status}): ${errorData || response.statusText}`);
    }

    const blob = await response.blob();
    // Return a URL that the browser can use as `src` for HTMLAudioElement
    return URL.createObjectURL(blob);
  }
}

export const ttsEngine = new ChatterboxEngine();
