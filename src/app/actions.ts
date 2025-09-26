'use server';

import {
  getOptimalFDTips,
  type OptimalFDTipsInput,
} from '@/ai/flows/optimal-fd-tips';

export async function fetchOptimalFDTips(input: OptimalFDTipsInput) {
  try {
    const result = await getOptimalFDTips(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching AI tips:', error);
    return {
      success: false,
      error: 'Failed to fetch AI-powered tips. Please try again.',
    };
  }
}
