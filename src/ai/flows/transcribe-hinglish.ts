'use server';

/**
 * @fileOverview Voice transcription flow to transcribe user's voice into text using Cloud Speech-to-Text, supporting Hinglish (Hindi + English).
 *
 * - transcribeHinglish - A function that handles the voice transcription process.
 * - TranscribeHinglishInput - The input type for the transcribeHinglish function.
 * - TranscribeHinglishOutput - The return type for the transcribeHinglish function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranscribeHinglishInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "A audio recording of the user's voice in Hinglish, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type TranscribeHinglishInput = z.infer<typeof TranscribeHinglishInputSchema>;

const TranscribeHinglishOutputSchema = z.object({
  transcription: z.string().describe('The transcribed text from the audio recording.'),
});
export type TranscribeHinglishOutput = z.infer<typeof TranscribeHinglishOutputSchema>;

export async function transcribeHinglish(input: TranscribeHinglishInput): Promise<TranscribeHinglishOutput> {
  return transcribeHinglishFlow(input);
}

const prompt = ai.definePrompt({
  name: 'transcribeHinglishPrompt',
  input: {schema: TranscribeHinglishInputSchema},
  output: {schema: TranscribeHinglishOutputSchema},
  prompt: `Transcribe the following Hinglish (Hindi + English) audio recording to text. Do not add any additional information.

Audio: {{media url=audioDataUri}}`,
});

const transcribeHinglishFlow = ai.defineFlow(
  {
    name: 'transcribeHinglishFlow',
    inputSchema: TranscribeHinglishInputSchema,
    outputSchema: TranscribeHinglishOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
