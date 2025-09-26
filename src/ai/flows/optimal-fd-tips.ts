'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing AI-powered tips on optimal FD periods based on current interest rate trends.
 *
 * - getOptimalFDTips - A function that calls the optimalFDTipsFlow to get the tips.
 * - OptimalFDTipsInput - The input type for the getOptimalFDTips function.
 * - OptimalFDTipsOutput - The return type for the getOptimalFDTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimalFDTipsInputSchema = z.object({
  fdAmount: z.number().describe('The amount to be invested in the fixed deposit.'),
  currentInterestRate: z
    .number()
    .describe('The current interest rate offered on fixed deposits.'),
});
export type OptimalFDTipsInput = z.infer<typeof OptimalFDTipsInputSchema>;

const OptimalFDTipsOutputSchema = z.object({
  optimalFdPeriods: z
    .string()
    .describe(
      'A list of optimal FD periods, along with the reasons why they are optimal based on current interest rate trends.'
    ),
});
export type OptimalFDTipsOutput = z.infer<typeof OptimalFDTipsOutputSchema>;

export async function getOptimalFDTips(input: OptimalFDTipsInput): Promise<OptimalFDTipsOutput> {
  return optimalFDTipsFlow(input);
}

const optimalFDTipsPrompt = ai.definePrompt({
  name: 'optimalFDTipsPrompt',
  input: {schema: OptimalFDTipsInputSchema},
  output: {schema: OptimalFDTipsOutputSchema},
  prompt: `You are a financial advisor providing advice on fixed deposits.

  Based on the current interest rate of {{currentInterestRate}} and the investment amount of {{fdAmount}}, suggest some optimal FD periods to maximize returns. Also explain why each suggested period is optimal with current interest rate trends.
  Consider various compounding frequencies (monthly, quarterly, annually) and their impact on the overall return.  Provide the answer directly without introductory salutations.
  Give 2-3 options of optimal FD periods.
  `,
});

const optimalFDTipsFlow = ai.defineFlow(
  {
    name: 'optimalFDTipsFlow',
    inputSchema: OptimalFDTipsInputSchema,
    outputSchema: OptimalFDTipsOutputSchema,
  },
  async input => {
    const {output} = await optimalFDTipsPrompt(input);
    return output!;
  }
);
