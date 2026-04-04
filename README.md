# Chatterbox TTS Reader 🗣️

Chatterbox TTS Reader is a powerful, AI-driven Chrome Extension designed to turn any web article or text selection into a seamless, high-quality audio experience. It utilizes advanced Text-to-Speech (TTS) models while prioritizing low latency and smooth playback through built-in caching and intelligent text streaming mechanisms.

## ✨ Features

*   **Context Menu Integration**: Effortlessly read any text on the web. Just select the text, right-click, and choose **Read with AI**.
*   **Sleek Floating Player**: Enjoy a non-intrusive, beautifully crafted dark-mode reading UI with essential controls (Play/Pause, Previous, Next, Stop).
*   **Streaming & Caching Engine**: Custom audio engine with intelligent streaming support. It prefetches upcoming audio chunks to ensure gapless playback and caches recent ones for instant replay.
*   **Advanced Text Chunking**: Define max paragraph lengths to intelligently segment text and avoid TTS API limits or timeouts.
*   **Highly Customizable API**: Easily point the extension to any OpenAI-compatible TTS endpoint (supports local endpoints like `127.0.0.1:4123`). This app is perfectly compatible out-of-the-box with the [chatterbox-tts-api](https://github.com/travisvn/chatterbox-tts-api). Select your preferred models and voices (e.g., `tts-1`, `alloy`).

## 📸 Screenshots

### 1. Read seamlessly with Context Menus
Select any text on a webpage, simply right click, and click `Read with AI`.
![Context Menu Integration](./docs/context-menu.png)

### 2. Sleek Floating Reader UI
A minimal and dynamic reading interface keeps you focused on your content. The reader offers intuitive navigation and highlights playback progress.
![Reading UI](./docs/reading-ui.png)

### 3. Highly Customizable Settings
Configure your very own TTS API endpoint, adjust voice models, text chunk sizes, and audio prefetching behavior to suit your needs.
![Chatterbox Settings](./docs/settings.png)

## 🚀 Installation & Development Setup

This project uses React, TypeScript, and Vite to build the Chrome Extension.

### Prerequisites
*   Node.js (v18+)
*   npm or yarn or pnpm

### Getting Started

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/chatterbox-tts-reader.git
    cd chatterbox-tts-reader
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Build the extension:**
    ```bash
    npm run build
    ```
    *This will compile the project and generate the extension files in the `dist/` directory.*

4.  **Load the extension into Chrome:**
    *   Open Google Chrome and navigate to `chrome://extensions/`.
    *   Enable **Developer mode** (toggle in the top right corner).
    *   Click on **Load unpacked** and select the `/dist` folder inside this project's directory.

## ⚙️ Configuration

Before fully utilizing the extension, ensure you configure your API settings:
1.  Click the Chatterbox TTS Reader extension icon within Chrome to open the **Options page**.
2.  Provide your **API Endpoint** (e.g., `https://api.openai.com/v1/audio/speech` or a local equivalent).
3.  Enter your **API Key**.
4.  Configure your **Model** (default `tts-1`) and **Voice** (default: `alloy`).
5.  Adjust **Reading Preferences** like chunk counts and max paragraph length.

## 🛠️ Technology Stack
*   **Framework**: [React](https://reactjs.org/)
*   **Build Tool**: [Vite](https://vitejs.dev/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)

---
<div align="center">
  <i>Built with ❤️ by Gemini</i>
</div>
