export interface TTSRequest {
  text: string;
  voice?: string;
  speed?: number;
}

export interface TTSProvider {
  generateAudio(request: TTSRequest): Promise<ArrayBuffer>;
}

// Implement the OpenAI Compatible Provider
export class OpenAITTSProvider implements TTSProvider {
  private endpoint: string;
  private apiKey: string;

  constructor(endpoint: string, apiKey: string) {
    this.endpoint = endpoint;
    this.apiKey = apiKey;
  }

  async generateAudio(request: TTSRequest): Promise<ArrayBuffer> {
    const response = await fetch(`${this.endpoint}/v1/audio/speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: 'tts-1', // Or your local model name
        input: request.text,
        voice: request.voice || 'alloy',
        speed: request.speed || 1.0,
        response_format: 'mp3'
      })
    });

    if (!response.ok) throw new Error('TTS API failed');
    return await response.arrayBuffer();
  }
}