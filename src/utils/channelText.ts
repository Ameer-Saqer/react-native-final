// Rules for the New Channel form. The name follows the same rules as a group name.
export { isValidGroupName as isValidChannelName, normalizeGroupName as normalizeChannelName } from './groupName';

export const CHANNEL_DESCRIPTION_MAX = 255;

/**
 * Keeps the description's meaningful line breaks: trims the ends and spaces at line ends,
 * and turns 3+ empty lines into one empty line. An empty description is allowed.
 */
export function normalizeChannelDescription(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(line => line.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
