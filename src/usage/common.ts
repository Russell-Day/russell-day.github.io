import raw from './data.json';
import type { UsageData } from './chart';

// Shared by the /usage page and its methodology page.
export const data = raw as unknown as UsageData;
export const NAME = 'Russell G. Day';
export const astra = data.includedUsage['gpt-6-3-astra'];
export const source = (id: string | null | undefined) => (id ? data.sources[id] : undefined);
