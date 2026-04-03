import type { UserSettings } from '../../utils/storage';

export interface TTSEngineInterface {
  /**
   * Generates audio for a given string of text.
   * Returns a local object URL (blob:http://...) pointing to the generated audio data.
   */
  generateAudio(text: string, settings: UserSettings): Promise<string>;
}
