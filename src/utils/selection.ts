import type { ID } from '../types/models';

/**
 * Adds the id if missing, removes it if present. Never changes the input array.
 * Same idea as toggleCourse in Chapter 2 (02-23), used by New Group: Select Members.
 */
export function toggleMember(selectedIds: readonly ID[], id: ID): ID[] {
  return selectedIds.includes(id) ? selectedIds.filter(item => item !== id) : [...selectedIds, id];
}
