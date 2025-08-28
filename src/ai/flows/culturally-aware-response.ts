'use server';
/**
 * @fileOverview A culturally aware response AI agent.
 *
 * - culturallyAwareResponse - A function that generates contextually relevant and culturally appropriate responses based on user location.
 * - CulturallyAwareResponseInput - The input type for the culturallyAwareResponse function.
 * - CulturallyAwareResponseOutput - The return type for the culturallyAwareResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CulturallyAwareResponseInputSchema = z.object({
  userProfile: z.string().describe('The user profile including location information.'),
  userMessage: z.string().describe('The user message to respond to.'),
  culturalKnowledge: z.string().describe('Relevant cultural snippets based on the user location.'),
});
export type CulturallyAwareResponseInput = z.infer<typeof CulturallyAwareResponseInputSchema>;

const CulturallyAwareResponseOutputSchema = z.object({
  response: z.string().describe('The culturally appropriate response.'),
});
export type CulturallyAwareResponseOutput = z.infer<typeof CulturallyAwareResponseOutputSchema>;

export async function culturallyAwareResponse(input: CulturallyAwareResponseInput): Promise<CulturallyAwareResponseOutput> {
  return culturallyAwareResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'culturallyAwareResponsePrompt',
  input: {schema: CulturallyAwareResponseInputSchema},
  output: {schema: CulturallyAwareResponseOutputSchema},
  prompt: `You are an AI assistant that generates contextually relevant and culturally appropriate responses.
  You should consider the user's profile, their message, and relevant cultural knowledge to craft your response.

  User Profile: {{{userProfile}}}
  User Message: {{{userMessage}}}
  Cultural Knowledge: {{{culturalKnowledge}}}

  Response:`,
});

const culturallyAwareResponseFlow = ai.defineFlow(
  {
    name: 'culturallyAwareResponseFlow',
    inputSchema: CulturallyAwareResponseInputSchema,
    outputSchema: CulturallyAwareResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
