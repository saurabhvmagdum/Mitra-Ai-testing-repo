'use server';

/**
 * @fileOverview A flow to generate the initial response to a new user's voice input.
 *
 * - generateInitialResponse - A function that takes voice input and returns an AI-generated text response.
 * - GenerateInitialResponseInput - The input type for the generateInitialResponse function.
 * - GenerateInitialResponseOutput - The return type for the generateInitialResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GenerateInitialResponseInputSchema = z.object({
  voiceDataUri: z
    .string()
    .describe(
      'The user\u2019s voice input as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // keep the \'s to prevent Typescript from auto-fixing
    ),
});
export type GenerateInitialResponseInput = z.infer<typeof GenerateInitialResponseInputSchema>;

const GenerateInitialResponseOutputSchema = z.object({
  textResponse: z.string().describe('The AI-generated text response.'),
  audioResponse: z.string().describe('The AI-generated audio response.'),
});
export type GenerateInitialResponseOutput = z.infer<typeof GenerateInitialResponseOutputSchema>;

export async function generateInitialResponse(
  input: GenerateInitialResponseInput
): Promise<GenerateInitialResponseOutput> {
  return generateInitialResponseFlow(input);
}

const initialResponsePrompt = ai.definePrompt({
  name: 'initialResponsePrompt',
  input: {schema: GenerateInitialResponseInputSchema},
  prompt: `You are Mitra AI, a helpful and friendly AI assistant. A new user has provided the following voice input:

  {{media url=voiceDataUri}}
  
Please generate a contextually relevant and culturally appropriate response. Consider that this is the first interaction with the user.
  Keep the response concise and engaging.`,
});

const generateInitialResponseFlow = ai.defineFlow(
  {
    name: 'generateInitialResponseFlow',
    inputSchema: GenerateInitialResponseInputSchema,
    outputSchema: GenerateInitialResponseOutputSchema,
  },
  async input => {
    const {text} = await initialResponsePrompt(input);

    // Text-to-Speech conversion
    const ttsResponse = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: text,
    });

    if (!ttsResponse.media) {
      throw new Error('no media returned from TTS');
    }
    const audioBuffer = Buffer.from(
      ttsResponse.media.url.substring(ttsResponse.media.url.indexOf(',') + 1),
      'base64'
    );
    const audioResponse = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

    return {textResponse: text, audioResponse};
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
