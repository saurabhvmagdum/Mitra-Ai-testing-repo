import { config } from 'dotenv';
config();

import '@/ai/flows/culturally-aware-response.ts';
import '@/ai/flows/generate-initial-response.ts';
import '@/ai/flows/transcribe-hinglish.ts';
import '@/ai/flows/detect-crisis-and-respond.ts';
import '@/ai/flows/generate-speech-from-text.ts';