'use server';
/**
 * @fileOverview An AI agent that detects crisis from user messages and provides supportive responses with helpline information.
 *
 * - detectCrisisAndRespond - A function that handles the crisis detection and response process.
 * - DetectCrisisAndRespondInput - The input type for the detectCrisisAndRespond function.
 * - DetectCrisisAndRespondOutput - The return type for the detectCrisisAndRespond function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectCrisisAndRespondInputSchema = z.object({
  message: z.string().describe('The user message to analyze for crisis detection.'),
});
export type DetectCrisisAndRespondInput = z.infer<typeof DetectCrisisAndRespondInputSchema>;

const DetectCrisisAndRespondOutputSchema = z.object({
  isCrisis: z.boolean().describe('Whether or not the user message indicates a crisis.'),
  response: z.string().describe('A supportive response with helpline information if a crisis is detected.'),
});
export type DetectCrisisAndRespondOutput = z.infer<typeof DetectCrisisAndRespondOutputSchema>;

export async function detectCrisisAndRespond(input: DetectCrisisAndRespondInput): Promise<DetectCrisisAndRespondOutput> {
  return detectCrisisAndRespondFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectCrisisAndRespondPrompt',
  input: {schema: DetectCrisisAndRespondInputSchema},
  output: {schema: DetectCrisisAndRespondOutputSchema},
  prompt: `You are an AI assistant designed to detect crisis situations in user messages and provide supportive responses.

  Analyze the following user message to determine if the user is in a crisis. A crisis is defined as a situation where the user expresses thoughts of self-harm, suicide, or extreme distress.

  If a crisis is detected, set the isCrisis output field to true and provide a supportive response with helpline information. The response should include the following message:
  "It sounds like you're going through a difficult time. Please know that you're not alone and there are people who care about you and want to help. Here are some resources that can provide immediate support:"
  Include the National Suicide Prevention Lifeline (988) and the Crisis Text Line (text HOME to 741741).

  If no crisis is detected, set the isCrisis output field to false and provide an empty string for the response.

  User Message: {{{message}}}
`,
});

const detectCrisisAndRespondFlow = ai.defineFlow(
  {
    name: 'detectCrisisAndRespondFlow',
    inputSchema: DetectCrisisAndRespondInputSchema,
    outputSchema: DetectCrisisAndRespondOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
