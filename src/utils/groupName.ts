// Rules for the group name typed on New Group: Group Details.

export const GROUP_NAME_MAX = 64;

/** Trims the ends and turns runs of spaces/new lines inside into one space. */
export function normalizeGroupName(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** A name is valid when something other than whitespace remains. */
export function isValidGroupName(text: string): boolean {
  const name = normalizeGroupName(text);
  return name.length > 0 && name.length <= GROUP_NAME_MAX;
}
