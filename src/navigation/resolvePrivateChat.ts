// Pure logic (no React), so it can be unit-tested.
import type { AppAction, AppState, ID } from '../types/models';
import { startPrivateChat } from '../store/actions';
import { selectPrivateChatId } from '../store/selectors';

export interface ResolvedPrivateChat {
  chatId: ID;
  /** Present only when a new chat must be created; dispatch it before navigating. */
  action?: AppAction;
}

/**
 * The private chat with `userId`: the existing one if there is one (never a duplicate),
 * otherwise a START_PRIVATE_CHAT action whose chatId is the new chat's ID.
 */
export function resolvePrivateChat(
  state: AppState,
  userId: ID,
  createAction: (userId: ID) => AppAction = startPrivateChat,
): ResolvedPrivateChat {
  const existing = selectPrivateChatId(state, userId);
  if (existing) return { chatId: existing };
  const action = createAction(userId);
  if (action.type !== 'START_PRIVATE_CHAT') throw new Error('createAction must return START_PRIVATE_CHAT');
  return { chatId: action.chatId, action };
}
