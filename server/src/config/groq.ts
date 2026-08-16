import OpenAI from 'openai';
import { config } from './index';

let groq: OpenAI | null = null;
try {
  if (config.groq?.apiKey && config.groq.apiKey !== 'your-groq-key') {
    groq = new OpenAI({ apiKey: config.groq.apiKey, baseURL: 'https://api.groq.com/openai/v1' });
  }
} catch {
  console.warn('Groq not configured, using local AI analysis fallback');
}
export { groq };
export default groq;
