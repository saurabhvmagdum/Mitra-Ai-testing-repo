'use server';

import { transcribeHinglish } from '@/ai/flows/transcribe-hinglish';
import { detectCrisisAndRespond } from '@/ai/flows/detect-crisis-and-respond';
import { culturallyAwareResponse } from '@/ai/flows/culturally-aware-response';
import { generateSpeechFromText } from '@/ai/flows/generate-speech-from-text';
import type { Message } from '@/lib/types';

export async function transcribeAudio(audioDataUri: string): Promise<string> {
  try {
    if (!audioDataUri) {
        throw new Error("Audio data is empty.");
    }
    const { transcription } = await transcribeHinglish({ audioDataUri });
    return transcription;
  } catch (error) {
    console.error('Error transcribing audio:', error);
    // Return a user-friendly error message, but avoid throwing an error that crashes the client flow
    return 'Sorry, I had trouble understanding that. Please try again.';
  }
}

export async function getAiResponse(
  conversationHistory: Message[],
  latestUserMessage: string
): Promise<{ text: string; audioUrl: string }> {
  try {
    // 1. Crisis Detection
    const crisisCheck = await detectCrisisAndRespond({ message: latestUserMessage });
    if (crisisCheck.isCrisis && crisisCheck.response) {
      const { media } = await generateSpeechFromText({ text: crisisCheck.response, language: 'en' });
      return { text: crisisCheck.response, audioUrl: media };
    }

    // 2. Generate culturally aware response
    const userProfile =
      "The user is based in Delhi, India, and is likely a student preparing for exams. They are looking for a supportive and friendly assistant.";
    const culturalKnowledge =
      "India is celebrating the festival of Holi, a festival of colors, joy, and spring. People often greet each other with 'Happy Holi!'. Delhi is known for its street food like 'Chole Bhature'.";

    const historyText = conversationHistory
      .map((msg) => `${msg.role === 'user' ? 'User' : 'Mitra'}: ${msg.text}`)
      .join('\n');

    const messageForAi = `This is the conversation history, with the most recent message at the end:\n${historyText}`;

    const { response } = await culturallyAwareResponse({
      userProfile,
      userMessage: messageForAi,
      culturalKnowledge,
    });

    // 3. Generate speech from the response
    const { media } = await generateSpeechFromText({ text: response, language: 'en' });

    return { text: response, audioUrl: media };
  } catch (error) {
    console.error('Error getting AI response:', error);
    const fallbackText = "I'm sorry, I'm having a little trouble thinking right now. Could you try again in a moment?";
    // Attempt to generate speech for the fallback text
    try {
        const { media } = await generateSpeechFromText({ text: fallbackText, language: 'en' });
        return { text: fallbackText, audioUrl: media };
    } catch (speechError) {
        console.error('Error generating fallback speech:', speechError);
        // If even fallback speech fails, return text only with an empty audio URL
        return { text: fallbackText, audioUrl: '' };
    }
  }
}
