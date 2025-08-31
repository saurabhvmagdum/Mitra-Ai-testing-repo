# Mitra AI - Your Friendly Voice Assistant

Mitra AI is a conversational AI assistant that you can interact with using your voice. It's designed to be culturally aware, supportive, and engaging, providing a natural and intuitive user experience.

![Mitra AI Screenshot](https://storage.googleapis.com/stedi-assets/mitra-ai-screenshot.png)

## ✨ Features

- **Voice-First Interaction**: Push-to-talk interface for seamless voice conversations.
- **Speech-to-Text**: Transcribes user audio, with support for Hinglish (a mix of Hindi and English).
- **Text-to-Speech**: Converts the AI's text responses into natural-sounding audio.
- **Culturally-Aware Responses**: Tailors conversations to be culturally relevant (example context is for a user in Delhi, India).
- **Crisis Detection**: Identifies messages indicating distress and provides immediate, supportive resources.
- **Modern & Responsive UI**: Built with Next.js, ShadCN UI, and Tailwind CSS for a clean and accessible user experience on any device.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **UI Library**: [React](https://react.dev/)
- **AI/Generative**: [Firebase Genkit](https://firebase.google.com/docs/genkit) with the Google AI Plugin (Gemini models)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Audio Processing**: `wav` package for audio format conversion.

## 🚀 Getting Started

Follow these instructions to get a local copy up and running.

### Prerequisites

- [Node.js](https://nodejs.org/en) (v20 or later)
- `npm`, `yarn`, or `pnpm`

### Installation

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
    cd YOUR_REPOSITORY
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```

3.  **Set up environment variables:**
    - Create a file named `.env` in the root of the project.
    - Add your Google AI API key to it. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).
    ```env
    # .env

    # Get your API key from Google AI Studio: https://aistudio.google.com/app/apikey
    GEMINI_API_KEY=YOUR_API_KEY_HERE
    ```

4.  **Run the development server:**
    The application runs on port `9002`.
    ```sh
    npm run dev
    ```

5.  Open [http://localhost:9002](http://localhost:9002) in your browser to see the app. You may need to grant microphone permissions to your browser for the site.
