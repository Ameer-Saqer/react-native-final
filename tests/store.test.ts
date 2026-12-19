// Reducer and selector tests, in the same style as Chapter 2 example 02-24:
// small checks that print PASS or stop with FAIL. Run with: npm test
import type { AppState } from '../src/types/models';
import { createInitialState } from '../src/store/initialState';
import { appReducer, toggleReaction } from '../src/store/reducer';
import {
  searchAll,
  selectChatList,
  selectChatTitle,
  selectContacts,
  selectGroupMembers,
  selectLastMessage,
  selectSharedMedia,
} from '../src/store/selectors';
import { toggleMember } from '../src/utils/selection';
import { clampTextScale } from '../src/theme/typography';
import {
  DEMO_VERIFICATION_CODE,
  digitsOnly,
  formatPhoneNumber,
  isCorrectDemoCode,
  isValidPhoneNumber,
  toNationalNumber,
} from '../src/utils/phone';
import { countries, DEFAULT_COUNTRY_CODE } from '../src/data/countries';
import { selectChatRow, selectContactSections, selectLastMessage as lastOf, selectPrivateChatId, selectUnreadTotal } from '../src/store/selectors';
import { makeSnippet } from '../src/utils/search';
import { buildTimeline, clampIndex, findTimelineIndex, selectChatPhotos, selectPrivateChatUser, viewerStartIndex } from '../src/store/timeline';
import { fileExtension, formatFileSize, linkDomain } from '../src/utils/files';
import { isValidGroupName, normalizeGroupName } from '../src/utils/groupName';
import { selectChatSubtitle, selectGroupMembersForInfo } from '../src/store/selectors';
import { createId, makeChannelLink } from '../src/utils/ids';
import { isValidChannelName, normalizeChannelDescription, normalizeChannelName } from '../src/utils/channelText';
import { uniqueChannelLink } from '../src/store/reducer';
import { ACCENT_LABELS, ACCENT_NAMES, buildPalette } from '../src/theme/palettes';
import { contrastRatio } from '../src/theme/contrast';
import { TEXT_SCALE_MAX, TEXT_SCALE_MIN } from '../src/theme/typography';
import { selectCurrentUser } from '../src/store/selectors';
import { restoreState, serializeState, STORAGE_KEY } from '../src/store/persistence';
import { resolvePrivateChat } from '../src/navigation/resolvePrivateChat';

let passed = 0;
function check(condition: boolean, label: string): void {
  if (!condition) throw new Error(`FAIL ${label}`);
  passed += 1;
  console.log(`PASS ${label}`);
}

/** Freezes every object inside, so any accidental mutation throws an error. */
function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) deepFreeze((value as Record<string, unknown>)[key]);
  }
  return value;
}

const fresh = (): AppState => deepFreeze(createInitialState());

// ---------- Initial data ----------
{
  const s = fresh();
  check(Object.keys(s.users).length === 13, 'sample data: current user + 12 contacts');
  check(Object.keys(s.chats).length === 8, 'sample data: 8 conversations');
  const chats = Object.values(s.chats);
  check(chats.some(c => c.pinned) && chats.some(c => c.muted) && chats.some(c => c.unreadCount > 0), 'sample data: pinned, muted and unread chats exist');
  check(chats.filter(c => c.type === 'group').length === 1 && chats.filter(c => c.type === 'channel').length === 1, 'sample data: one group and one channel');
  const allRefsValid = chats.every(c =>
    c.type === 'private' ? !!s.users[c.userId] : c.type === 'group' ? c.memberIds.every(id => !!s.users[id]) : !!s.users[c.ownerId],
  );
  check(allRefsValid, 'sample data: every user ID referenced by a chat exists');
}

// ---------- SIGN_IN ----------
{
  const s = fresh();
  const next = appReducer(s, { type: 'SIGN_IN', phoneNumber: '+970 599 000 111' });
  check(next.auth.isSignedIn && next.users[next.currentUserId].phone === '+970 599 000 111', 'SIGN_IN signs in and stores the phone once, on the current user');
  check(!s.auth.isSignedIn, 'SIGN_IN does not change the old state');
}

// ---------- SEND_MESSAGE ----------
{
  const s = fresh();
  const before = s.messages['c_maya'].length;
  const next = appReducer(s, { type: 'SEND_MESSAGE', chatId: 'c_maya', messageId: 'm_test', text: '  Hello Maya  ', createdAt: 9e12 });
  const last = selectLastMessage(next, 'c_maya');
  check(next.messages['c_maya'].length === before + 1, 'SEND_MESSAGE adds one message');
  check(last?.text === 'Hello Maya' && last.senderId === s.currentUserId && last.status === 'sent', 'SEND_MESSAGE trims text, marks it as mine and "sent"');
  check(s.messages['c_maya'].length === before, 'SEND_MESSAGE keeps the old message list unchanged');
  check(next.messages['c_team'] === s.messages['c_team'], 'SEND_MESSAGE reuses untouched chats (no unnecessary copies)');
  check(selectChatList(next).find(c => !c.pinned)?.id !== 'c_maya', 'chat list: pinned chats stay at the top');
  check(appReducer(s, { type: 'SEND_MESSAGE', chatId: 'c_maya', messageId: 'x', text: '   ', createdAt: 1 }) === s, 'SEND_MESSAGE ignores empty text');
  check(appReducer(s, { type: 'SEND_MESSAGE', chatId: 'c_news', messageId: 'x', text: 'hi', createdAt: 1 }) === s, 'SEND_MESSAGE refuses posts in a channel you do not own');
}

// ---------- MARK_READ / TOGGLE_MUTE ----------
{
  const s = fresh();
  const read = appReducer(s, { type: 'MARK_READ', chatId: 'c_yousef' });
  check(read.chats['c_yousef'].unreadCount === 0 && s.chats['c_yousef'].unreadCount === 2, 'MARK_READ clears the unread count');
  const muted = appReducer(s, { type: 'TOGGLE_MUTE', chatId: 'c_karim' });
  check(muted.chats['c_karim'].muted && !s.chats['c_karim'].muted, 'TOGGLE_MUTE mutes a chat');
}

// ---------- Group members selection + CREATE_GROUP ----------
{
  const original = ['u_maya'];
  const added = toggleMember(original, 'u_sara');
  const removed = toggleMember(added, 'u_maya');
  check(added.join(',') === 'u_maya,u_sara' && removed.join(',') === 'u_sara', 'toggleMember adds and removes');
  check(original.length === 1, 'toggleMember does not change the input array');

  const s = fresh();
  const next = appReducer(s, {
    type: 'CREATE_GROUP',
    chatId: 'c_new',
    title: '  Study Buddies ',
    memberIds: ['u_lina', 'u_rami', 'u_lina'],
    createdAt: 9e12,
    serviceMessageId: 'm_svc',
  });
  const group = next.chats['c_new'];
  check(group?.type === 'group' && group.title === 'Study Buddies', 'CREATE_GROUP keeps the entered name');
  check(
    group?.type === 'group' && group.memberIds.join(',') === `${s.currentUserId},u_lina,u_rami` && group.adminIds[0] === s.currentUserId,
    'CREATE_GROUP keeps the selected members (no duplicates) and makes me admin',
  );
  check(selectGroupMembers(next, 'c_new').length === 3, 'selectGroupMembers returns the new members');
  check(next.messages['c_new'][0].kind === 'service', 'CREATE_GROUP adds a "created the group" notice');
  check(appReducer(s, { type: 'CREATE_GROUP', chatId: 'c_x', title: 'Empty', memberIds: [], createdAt: 1, serviceMessageId: 'm' }) === s, 'CREATE_GROUP needs at least one member');
}

// ---------- CREATE_CHANNEL + notifications ----------
{
  const s = fresh();
  const next = appReducer(s, {
    type: 'CREATE_CHANNEL',
    chatId: 'c_ch',
    title: 'Dev Diary',
    description: 'Daily notes',
    link: 't.me/devdiary',
    createdAt: 9e12,
    serviceMessageId: 'm_ch',
  });
  const channel = next.chats['c_ch'];
  check(channel?.type === 'channel' && channel.title === 'Dev Diary' && channel.description === 'Daily notes', 'CREATE_CHANNEL keeps the entered name and description');
  check(channel?.type === 'channel' && channel.ownerId === s.currentUserId, 'CREATE_CHANNEL makes me the owner');
  const posted = appReducer(next, { type: 'SEND_MESSAGE', chatId: 'c_ch', messageId: 'm_p', text: 'First post', createdAt: 9e12 + 1 });
  check(selectLastMessage(posted, 'c_ch')?.views === 1, 'owner can post in the new channel (post gets a view count)');
  const off = appReducer(next, { type: 'TOGGLE_CHANNEL_NOTIFICATIONS', chatId: 'c_ch' });
  check(off.chats['c_ch'].type === 'channel' && !off.chats['c_ch'].notificationsOn, 'TOGGLE_CHANNEL_NOTIFICATIONS turns notifications off');
}

// ---------- TOGGLE_REACTION ----------
{
  const r = toggleReaction([{ emoji: '👍', count: 2, mine: false }], '👍');
  check(r[0].count === 3 && r[0].mine, 'reaction: add mine to an existing emoji');
  const moved = toggleReaction(r, '🔥');
  check(moved.find(x => x.emoji === '👍')?.count === 2 && moved.find(x => x.emoji === '🔥')?.mine === true, 'reaction: choosing another emoji moves my reaction');
  const s = fresh();
  const post = s.messages['c_news'][1]; // ❤️ is already mine in the sample data
  const next = appReducer(s, { type: 'TOGGLE_REACTION', chatId: 'c_news', messageId: post.id, emoji: '❤️' });
  check(next.messages['c_news'][1].reactions?.find(x => x.emoji === '❤️')?.mine === false, 'TOGGLE_REACTION removes my existing reaction');
}

// ---------- SET_APPEARANCE ----------
{
  const s = fresh();
  const next = appReducer(s, { type: 'SET_APPEARANCE', patch: { theme: 'dark', accent: 'violet' } });
  check(next.appearance.theme === 'dark' && next.appearance.accent === 'violet' && next.appearance.textScale === 1, 'SET_APPEARANCE changes only the given fields');
  const big = appReducer(s, { type: 'SET_APPEARANCE', patch: { textScale: 5 } });
  check(big.appearance.textScale === 1.3 && clampTextScale(0.1) === 0.85, 'SET_APPEARANCE keeps text size between 85% and 130%');
}

// ---------- Selectors ----------
{
  const s = fresh();
  const results = searchAll(s, 'maya');
  check(results.chats.some(c => c.id === 'c_maya'), 'search finds a chat by name');
  check(searchAll(s, 'FLATLIST').messages.some(m => m.chatId === 'c_news'), 'search finds messages, ignoring case');
  check(searchAll(s, '   ').chats.length === 0, 'empty search returns nothing');
  const media = selectSharedMedia(s, 'c_maya');
  check(media.photos.length === 4 && media.photos.every(m => m.chatId === 'c_maya'), 'shared media: photos only from the selected chat');
  check(media.files.length === 3 && media.links.length === 2, 'shared media: files and links only from the selected chat');
  const contacts = selectContacts(s);
  check(contacts.length === 12 && !contacts.some(u => u.id === s.currentUserId), 'contacts exclude the current user');
  check(contacts[0].firstName === 'Adam', 'contacts are sorted A–Z');
  check(selectChatTitle(s, s.chats['c_maya']) === 'Maya Haddad', 'private chat title comes from the user record');
  check(selectGroupMembers(s, 'c_team').some(m => m.isAdmin && m.user.id === 'u_yousef'), 'group members mark the administrator');
}

// ---------- Phase 2: phone number and verification code ----------
{
  check(DEFAULT_COUNTRY_CODE === 'PS' && countries.find(c => c.code === 'PS')?.dialCode === '+970', 'default country is Palestine (+970)');
  check(new Set(countries.map(c => c.code)).size === countries.length, 'country codes are unique');
  check(countries.some(c => c.name === 'Palestine' && c.dialCode === '+972'), 'Palestine is also available with +972');
  check(formatPhoneNumber('+972', '0599123456') === '+972 599 123 456', '+972 numbers are formatted the same way');
  check(digitsOnly('059-912 34ab') === '05991234', 'digitsOnly keeps digits only');
  check(toNationalNumber('0599123456') === '599123456', 'one leading 0 (trunk prefix) is dropped');
  check(!isValidPhoneNumber(''), 'empty number is invalid');
  check(!isValidPhoneNumber('59912'), 'too-short number is invalid');
  check(!isValidPhoneNumber('0123456'), 'leading 0 does not count toward the minimum length');
  check(isValidPhoneNumber('599123456') && isValidPhoneNumber('0599123456'), 'normal 9-digit number is valid, with or without 0');
  check(!isValidPhoneNumber('1234567890123'), 'too-long number is invalid');
  check(formatPhoneNumber('+970', '0599123456') === '+970 599 123 456', 'full number is formatted with the dial code');
  check(formatPhoneNumber('+44', '7700900123') === '+44 770 090 012 3', 'remainder digits form the last group');
  check(isCorrectDemoCode(DEMO_VERIFICATION_CODE) && DEMO_VERIFICATION_CODE === '12345', 'demo code 12345 is accepted');
  check(!isCorrectDemoCode('54321') && !isCorrectDemoCode('1234') && !isCorrectDemoCode(''), 'any other code is rejected');

  const s = fresh();
  check(!s.auth.isSignedIn, 'app starts signed out (auth screens first)');
  const signed = appReducer(s, { type: 'SIGN_IN', phoneNumber: formatPhoneNumber('+970', '0599123456') });
  check(signed.auth.isSignedIn && signed.users[s.currentUserId].phone === '+970 599 123 456', 'SIGN_IN stores the formatted number');
}

// ---------- Phase 3: chat list, search, contacts, private chats ----------
{
  const s = fresh();
  const list = selectChatList(s);
  const firstUnpinned = list.findIndex(c => !c.pinned);
  check(firstUnpinned > 0 && list.slice(0, firstUnpinned).every(c => c.pinned) && list.slice(firstUnpinned).every(c => !c.pinned),
    'chat list: every pinned chat comes before every unpinned chat');
  const times = list.slice(firstUnpinned).map(c => lastOf(s, c.id)?.createdAt ?? 0);
  check(times.every((t, i) => i === 0 || times[i - 1] >= t), 'chat list: unpinned chats are newest first');

  // A new message moves a chat up among the unpinned chats.
  const oldest = list[list.length - 1];
  const bumped = appReducer(s, { type: 'SEND_MESSAGE', chatId: oldest.id, messageId: 'm_test_bump', text: 'hi', createdAt: Date.now() + 1000 });
  check(selectChatList(bumped)[firstUnpinned].id === oldest.id, 'chat list: latest activity moves a chat to the top of the unpinned chats');

  const row = selectChatRow(s, s.chats['c_team']);
  check(row.title === 'Mobile Dev Team' && row.unreadCount === 3 && row.pinned && row.chatType === 'group', 'chat row: title, unread count and pinned flag');
  check(row.senderPrefix !== undefined, 'chat row: group previews show the sender');
  check(selectChatRow(s, s.chats['c_lina']).muted, 'chat row: muted flag');
  check(selectChatRow(s, s.chats['c_news']).senderPrefix === undefined, 'chat row: channel previews have no sender');

  check(searchAll(s, 'mobile dev').chats.some(c => c.id === 'c_team'), 'search: chat name');
  check(searchAll(s, 'MoBiLe DEV').chats.some(c => c.id === 'c_team'), 'search: chat name ignores case');
  const someText = (s.messages['c_maya'].find(m => m.kind === 'text')?.text ?? '').split(' ').slice(0, 2).join(' ');
  check(someText.length > 0 && searchAll(s, someText.toUpperCase()).messages.some(m => m.chatId === 'c_maya'), 'search: message content, case-insensitive');
  const none = searchAll(s, 'zzqqxx-no-such-text');
  check(none.chats.length === 0 && none.messages.length === 0, 'search: no results');
  check(makeSnippet('one two three four five six seven eight nine ten eleven twelve', 'twelve', 10).startsWith('…') &&
    makeSnippet('one two three four five six seven eight nine ten eleven twelve', 'twelve', 10).includes('twelve'), 'search: snippet keeps the match visible');
  check(makeSnippet('Short text', 'text') === 'Short text', 'search: short text is not cut');

  const sections = selectContactSections(s);
  const names = sections.flatMap(sec => sec.data.map(u => `${u.firstName} ${u.lastName ?? ''}`.trim()));
  check(names.every((n, i) => i === 0 || names[i - 1].localeCompare(n) <= 0), 'contacts: sorted A–Z');
  check(sections.every(sec => sec.data.every(u => u.firstName.charAt(0).toUpperCase() === sec.title)), 'contacts: each letter section holds matching names');
  check(new Set(sections.map(sec => sec.title)).size === sections.length, 'contacts: one section per letter');
  check(selectContactSections(s, 'MAYA').flatMap(x => x.data).map(u => u.id).join() === 'u_maya', 'contacts: search ignores case');
  check(selectContactSections(s, 'nobody-here').length === 0, 'contacts: empty search result');

  // Private chats: reuse the existing one, create exactly one otherwise.
  const existing = resolvePrivateChat(s, 'u_maya');
  check(existing.chatId === 'c_maya' && existing.action === undefined, 'private chat: existing conversation is reused');
  const withoutChat = selectContactSections(s).flatMap(x => x.data).find(u => selectPrivateChatId(s, u.id) === undefined);
  check(withoutChat !== undefined, 'test data has a contact without a chat');
  if (withoutChat) {
    const first = resolvePrivateChat(s, withoutChat.id, userId => ({ type: 'START_PRIVATE_CHAT', userId, chatId: 'c_new_1' }));
    check(first.chatId === 'c_new_1' && first.action !== undefined, 'private chat: a new conversation is created when none exists');
    const after = appReducer(s, first.action!);
    check(after.chats['c_new_1']?.type === 'private' && selectPrivateChatId(after, withoutChat.id) === 'c_new_1', 'private chat: START_PRIVATE_CHAT adds the chat');
    const again = resolvePrivateChat(after, withoutChat.id, userId => ({ type: 'START_PRIVATE_CHAT', userId, chatId: 'c_new_2' }));
    check(again.chatId === 'c_new_1' && again.action === undefined, 'private chat: opening the contact again reuses it');
    const forced = appReducer(after, { type: 'START_PRIVATE_CHAT', userId: withoutChat.id, chatId: 'c_new_3' });
    const count = Object.values(forced.chats).filter(c => c.type === 'private' && c.userId === withoutChat.id).length;
    check(forced === after && count === 1, 'private chat: the reducer refuses a duplicate');
    check(selectChatRow(after, after.chats['c_new_1']).preview === 'No messages yet', 'private chat: new chat shows "No messages yet"');
  }

  // Unread state: cleared only by MARK_READ (dispatched when a chat is opened), not by other actions.
  check(s.chats['c_yousef'].unreadCount === 2, 'unread: sample chat starts unread');
  const muted = appReducer(s, { type: 'TOGGLE_MUTE', chatId: 'c_yousef' });
  check(muted.chats['c_yousef'].unreadCount === 2, 'unread: muting keeps the unread count');
  const read = appReducer(s, { type: 'MARK_READ', chatId: 'c_yousef' });
  check(read.chats['c_yousef'].unreadCount === 0 && read.chats['c_team'].unreadCount === 3, 'unread: opening one chat clears only that chat');
  check(appReducer(read, { type: 'MARK_READ', chatId: 'c_yousef' }) === read, 'unread: marking a read chat again changes nothing');
  check(selectUnreadTotal(read) === selectUnreadTotal(s) - 2, 'unread: total goes down by the cleared count');
}

// ---------- Phase 4: private chat, profile, shared media, viewer ----------
{
  const s = fresh();
  const send = (st: AppState, chatId: string, text: string, id: string, at: number) =>
    appReducer(st, { type: 'SEND_MESSAGE', chatId, messageId: id, text, createdAt: at });
  const later = Date.now() + 60_000;

  // Sending
  const sent = send(s, 'c_adam', '  Hello Adam  ', 'm_p4_1', later);
  const last = sent.messages['c_adam'][sent.messages['c_adam'].length - 1];
  check(last.id === 'm_p4_1' && last.text === 'Hello Adam' && last.senderId === s.currentUserId && last.status === 'sent', 'send: message is added, trimmed, mine, one tick');
  check(sent.messages['c_adam'].length === s.messages['c_adam'].length + 1 && s.messages['c_adam'].length === sent.messages['c_adam'].length - 1, 'send: original state is unchanged (immutable)');
  check(send(s, 'c_adam', '', 'm_p4_2', later) === s && send(s, 'c_adam', '   \n\t ', 'm_p4_3', later) === s, 'send: empty and whitespace-only messages are rejected');
  check(send(s, 'c_missing', 'hi', 'm_p4_4', later) === s, 'send: unknown chat ID is ignored');

  // Chat List preview and order follow the store
  const row = selectChatRow(sent, sent.chats['c_adam'], later);
  check(row.preview === 'Hello Adam' && row.outgoingStatus === 'sent' && row.time !== '', 'send: Chat List preview, ticks and time update');
  const order = selectChatList(sent);
  check(order[order.findIndex(c => !c.pinned)].id === 'c_adam', 'send: the chat moves to the top of the unpinned chats');

  // Contact lookup
  check(selectPrivateChatUser(s, 'c_maya')?.id === 'u_maya', 'profile: private chat resolves to the right contact');
  check(selectPrivateChatUser(s, 'c_team') === undefined && selectPrivateChatUser(s, 'nope') === undefined && selectPrivateChatUser(s, undefined) === undefined,
    'profile: groups and invalid IDs give no contact');

  // Notifications toggle = the same muted flag the Chat List uses
  const muted = appReducer(s, { type: 'TOGGLE_MUTE', chatId: 'c_maya' });
  check(muted.chats['c_maya'].muted && selectChatRow(muted, muted.chats['c_maya']).muted, 'notifications: turning off mutes the chat in the Chat List');
  const unmuted = appReducer(muted, { type: 'TOGGLE_MUTE', chatId: 'c_maya' });
  check(!unmuted.chats['c_maya'].muted && !selectChatRow(unmuted, unmuted.chats['c_maya']).muted, 'notifications: turning on again unmutes it');

  // Shared media belongs to one chat only
  const maya = selectSharedMedia(s, 'c_maya');
  check(maya.photos.length === 4 && maya.photos.every(p => p.chatId === 'c_maya' && p.kind === 'image'), 'media: only this chat\'s photos');
  check([...maya.files, ...maya.links].every(i => i.chatId === 'c_maya'), 'media: only this chat\'s files and links');
  const other = selectSharedMedia(s, 'c_karim');
  check(other.photos.every(p => p.chatId === 'c_karim') && other.files.every(f => f.chatId === 'c_karim'), 'media: another chat does not show Maya\'s items');
  const none = selectSharedMedia(s, 'c_unknown');
  check(none.photos.length === 0 && none.files.length === 0 && none.links.length === 0, 'media: unknown chat gives three empty tabs');
  check(formatFileSize(96) === '96 KB' && formatFileSize(2310) === '2.3 MB', 'files: sizes in KB and MB');
  check(fileExtension('Chat_List_Wireframe.pdf') === 'pdf' && fileExtension('README') === 'file', 'files: extension or "file"');
  check(linkDomain('https://www.reactnative.dev/docs/flatlist') === 'reactnative.dev', 'links: domain shown in previews');

  // Media Viewer
  const photos = selectChatPhotos(s, 'c_maya');
  check(photos.length === 4 && photos.every((p, i) => i === 0 || photos[i - 1].createdAt <= p.createdAt), 'viewer: photos of the chat, oldest first');
  check(viewerStartIndex(photos, photos[2].id) === 2, 'viewer: opens at the tapped photo');
  check(viewerStartIndex(photos, 'm_not_a_photo') === 0 && viewerStartIndex(photos, undefined) === 0, 'viewer: unknown photo ID falls back to the first');
  check(clampIndex(-1, 4) === 0 && clampIndex(4, 4) === 3 && clampIndex(2, 4) === 2 && clampIndex(3, 0) === 0, 'viewer: cannot go before the first or after the last photo');
  check(selectChatPhotos(s, 'c_unknown').length === 0, 'viewer: invalid chat has no photos');

  // Timeline and search navigation
  const items = buildTimeline(s.messages['c_maya'], s.currentUserId);
  check(items[0].kind === 'date', 'timeline: starts with a date separator');
  const dateCount = items.filter(i => i.kind === 'date').length;
  check(dateCount >= 3, 'timeline: one date separator per day');
  const msgs = items.filter(i => i.kind === 'message');
  check(msgs.length === s.messages['c_maya'].length, 'timeline: every message appears once');
  check(msgs.filter(i => i.kind === 'message' && i.isOutgoing).every(i => i.kind === 'message' && i.message.senderId === s.currentUserId), 'timeline: outgoing = sent by me');
  const lastRow = msgs[msgs.length - 1];
  check(lastRow.kind === 'message' && lastRow.isLastInGroup, 'timeline: the last message ends its group');
  const result = searchAll(s, 'style guide').messages[0];
  check(result !== undefined && result.chatId === 'c_maya', 'search: finds the message to open');
  const idx = findTimelineIndex(items, result?.id);
  check(idx >= 0 && items[idx].kind === 'message', 'search: the result message is found in the chat');
  check(findTimelineIndex(items, 'm_missing') === -1 && findTimelineIndex(items, undefined) === -1, 'search: missing message ID is handled');
  const teamItems = buildTimeline(s.messages['c_team'], s.currentUserId);
  check(teamItems.some(i => i.kind === 'service'), 'timeline: service messages become pills');

  // Empty conversation
  const started = appReducer(s, { type: 'START_PRIVATE_CHAT', userId: 'u_hana', chatId: 'c_hana_p4' });
  check(buildTimeline(started.messages['c_hana_p4'], s.currentUserId).length === 0, 'empty chat: no rows (the screen shows its empty state)');
  const firstMsg = send(started, 'c_hana_p4', 'First!', 'm_p4_first', later);
  check(buildTimeline(firstMsg.messages['c_hana_p4'], s.currentUserId).length === 2 && selectChatRow(firstMsg, firstMsg.chats['c_hana_p4']).preview === 'First!',
    'empty chat: the first message adds a date and the message, and updates the preview');
}

// ---------- Phase 5: groups ----------
{
  const s = fresh();
  const later = Date.now() + 120_000;

  // Selecting members
  let sel: string[] = [];
  sel = toggleMember(sel, 'u_maya');
  sel = toggleMember(sel, 'u_karim');
  check(sel.join() === 'u_maya,u_karim', 'select: contacts are added in the order picked');
  sel = toggleMember(sel, 'u_maya');
  check(sel.join() === 'u_karim', 'select: tapping again deselects');
  sel = toggleMember(toggleMember(sel, 'u_sara'), 'u_maya');
  check(new Set(sel).size === sel.length, 'select: no contact is ever selected twice');
  // Searching only filters what is shown; the selection is separate and unchanged.
  const before = sel.join();
  const filtered = selectContactSections(s, 'kar').flatMap(x => x.data).map(u => u.id);
  check(filtered.join() === 'u_karim' && sel.join() === before, 'select: searching keeps the selection');
  check(selectContactSections(s, '').flatMap(x => x.data).length === 12 && sel.join() === before, 'select: clearing the search keeps the selection');
  check(!selectContactSections(s).flatMap(x => x.data).some(u => u.id === s.currentUserId), 'select: the current user is not selectable');

  // Group name rules
  check(!isValidGroupName('') && !isValidGroupName('    ') && !isValidGroupName('\n\t'), 'name: empty or whitespace-only is invalid');
  check(isValidGroupName('  Study Group ') && normalizeGroupName('  Study   Group \n') === 'Study Group', 'name: spaces are trimmed and collapsed');
  check(!isValidGroupName('x'.repeat(65)) && isValidGroupName('x'.repeat(64)), 'name: at most 64 characters');

  // Creating a group
  const create = (st: AppState, id: string, title: string, members: string[]) =>
    appReducer(st, { type: 'CREATE_GROUP', chatId: id, title, memberIds: members, createdAt: later, serviceMessageId: `${id}_svc` });
  const g = create(s, 'c_grp1', normalizeGroupName('  Study   Group '), ['u_maya', 'u_karim', 'u_maya', s.currentUserId]);
  const chat = g.chats['c_grp1'];
  check(chat?.type === 'group' && chat.title === 'Study Group', 'create: group exists with the trimmed name');
  if (chat?.type === 'group') {
    check(chat.memberIds.filter(id => id === s.currentUserId).length === 1 && chat.memberIds[0] === s.currentUserId, 'create: current user included exactly once, as creator');
    check(chat.adminIds.length === 1 && chat.adminIds[0] === s.currentUserId, 'create: current user is the only administrator');
    check(chat.memberIds.length === 3 && chat.memberIds.includes('u_maya') && chat.memberIds.includes('u_karim'), 'create: every selected member exactly once');
    check(selectChatSubtitle(g, chat).startsWith('3 members'), 'create: member count is correct');
    const info = selectGroupMembersForInfo(g, 'c_grp1');
    check(info[0].user.id === s.currentUserId && info[0].role === 'owner' && info.slice(1).every(m => m.role === 'member'), 'create: Group Info shows me as owner, others as members');
  }
  check(create(s, 'c_bad', '   ', ['u_maya']) === s, 'create: whitespace name is refused');
  check(create(s, 'c_bad', 'Solo', [s.currentUserId]) === s && create(s, 'c_bad', 'Nobody', []) === s, 'create: at least one other member is needed');
  check(create(g, 'c_grp1', 'Again', ['u_sara']) === g, 'create: the same group ID cannot be created twice (double tap)');
  const ids = new Set(Array.from({ length: 50 }, () => createId('c')));
  check(ids.size === 50, 'create: generated group IDs are unique');

  // Chat List
  const list = selectChatList(g);
  check(list.some(c => c.id === 'c_grp1') && list[list.findIndex(c => !c.pinned)].id === 'c_grp1', 'chat list: new group appears at the top of the unpinned chats');
  const newRow = selectChatRow(g, g.chats['c_grp1'], later);
  check(newRow.preview.includes('created the group') && newRow.chatType === 'group', 'chat list: new group shows its "created" notice');

  // Sending in a group
  const sent = appReducer(s, { type: 'SEND_MESSAGE', chatId: 'c_team', messageId: 'm_p5_1', text: ' Hello team ', createdAt: later });
  const lastMsg = sent.messages['c_team'][sent.messages['c_team'].length - 1];
  check(lastMsg.text === 'Hello team' && lastMsg.status === 'sent', 'group send: message added with one tick');
  const teamRow = selectChatRow(sent, sent.chats['c_team'], later);
  check(teamRow.preview === 'Hello team' && teamRow.senderPrefix === 'You', 'group send: preview shows "You: Hello team"');
  check(appReducer(s, { type: 'SEND_MESSAGE', chatId: 'c_team', messageId: 'm_p5_2', text: '  ', createdAt: later }) === s, 'group send: whitespace refused');
  const sentNew = appReducer(g, { type: 'SEND_MESSAGE', chatId: 'c_grp1', messageId: 'm_p5_3', text: 'First', createdAt: later + 1 });
  const order = selectChatList(sentNew);
  check(order[order.findIndex(c => !c.pinned)].id === 'c_grp1', 'group send: newest group stays first among unpinned chats');

  // Timeline: names on the first bubble of a run, avatars on the last
  const team = buildTimeline(s.messages['c_team'], s.currentUserId).filter(i => i.kind === 'message');
  check(team.every(i => i.kind === 'message' && typeof i.isFirstInGroup === 'boolean'), 'group timeline: runs are marked');
  check(team.some(i => i.kind === 'message' && !i.isOutgoing), 'group timeline: has messages from other members');

  // Notifications and shared media
  const muted = appReducer(s, { type: 'TOGGLE_MUTE', chatId: 'c_team' });
  check(muted.chats['c_team'].muted && selectChatRow(muted, muted.chats['c_team']).muted, 'group notifications: off = muted in the Chat List');
  const teamMedia = selectSharedMedia(s, 'c_team');
  check(teamMedia.photos.length >= 1 && teamMedia.photos.every(p => p.chatId === 'c_team'), 'group media: only this group\'s photos');
  check(selectSharedMedia(g, 'c_grp1').photos.length === 0, 'group media: a new group has none');
  const teamInfo = selectGroupMembersForInfo(s, 'c_team');
  check(teamInfo[0].user.id === 'u_yousef' && teamInfo[0].role === 'owner', 'group info: sample group owner is listed first');
  check(teamInfo.length === (s.chats['c_team'].type === 'group' ? s.chats['c_team'].memberIds.length : -1), 'group info: every member is listed');
  check(selectGroupMembersForInfo(s, 'c_maya').length === 0 && selectGroupMembersForInfo(s, 'nope').length === 0, 'group info: invalid group IDs give no members');
}

// ---------- Phase 6: channels ----------
{
  const s = fresh();
  const later = Date.now() + 180_000;
  const news = s.chats['c_news'];

  // Posts and subscribers
  const posts = s.messages['c_news'];
  check(posts.length > 0 && posts.every(p => p.chatId === 'c_news' && p.senderId === 'u_yousef'), 'channel: feed has only this channel\'s posts');
  check(posts.some(p => p.kind === 'image' && p.text) && posts.some(p => p.kind === 'text'), 'channel: text posts and image posts with captions');
  check(posts.filter(p => p.kind !== 'service').every(p => typeof p.views === 'number'), 'channel: every post has a view count');
  check(news.type === 'channel' && selectChatSubtitle(s, news) === '1,284 subscribers', 'channel: subscriber count in the header');
  check(buildTimeline(posts, s.currentUserId).filter(i => i.kind === 'date').length >= 2, 'channel: posts get date separators');

  // Reactions
  const post = posts.find(p => (p.reactions ?? []).length > 0)!;
  const r0 = post.reactions!.find(r => !r.mine)!;
  const react = (st: AppState, emoji: string) => appReducer(st, { type: 'TOGGLE_REACTION', chatId: 'c_news', messageId: post.id, emoji });
  const reactionsOf = (st: AppState) => st.messages['c_news'].find(m => m.id === post.id)!.reactions ?? [];
  const added = react(s, r0.emoji);
  check(reactionsOf(added).find(r => r.emoji === r0.emoji)?.count === r0.count + 1 && reactionsOf(added).find(r => r.emoji === r0.emoji)?.mine === true,
    'reaction: tapping adds mine and the count goes up by one');
  const removed = react(added, r0.emoji);
  check(reactionsOf(removed).find(r => r.emoji === r0.emoji)?.count === r0.count && !reactionsOf(removed).some(r => r.mine),
    'reaction: tapping again removes mine and the count goes back');
  check(reactionsOf(react(react(s, '🎉'), '🎉')).every(r => r.count > 0), 'reaction: counts never reach zero or below (empty chips disappear)');
  const twice = react(react(s, r0.emoji), '😮');
  check(reactionsOf(twice).filter(r => r.mine).length === 1 && reactionsOf(twice).find(r => r.mine)?.emoji === '😮', 'reaction: I have at most one reaction per post');
  check(reactionsOf(twice).reduce((n, r) => n + r.count, 0) === (post.reactions ?? []).reduce((n, r) => n + r.count, 0) + 1, 'reaction: switching emoji does not add a second vote');
  check(react(s, '👍') !== s && appReducer(s, { type: 'TOGGLE_REACTION', chatId: 'c_news', messageId: 'm_missing', emoji: '👍' }) === s, 'reaction: unknown post is ignored');
  // Stored on the message itself, so leaving and reopening the channel shows the same state.
  check(reactionsOf(added) === added.messages['c_news'].find(m => m.id === post.id)!.reactions, 'reaction: kept in the store (survives navigation)');

  // Notifications = muted (bug fixed in Phase 6)
  const off = appReducer(s, { type: 'TOGGLE_CHANNEL_NOTIFICATIONS', chatId: 'c_news' });
  check(off.chats['c_news'].type === 'channel' && !off.chats['c_news'].notificationsOn && off.chats['c_news'].muted && selectChatRow(off, off.chats['c_news']).muted,
    'notifications: off in Channel Info = 🔇 in the Chat List');
  const on = appReducer(off, { type: 'TOGGLE_CHANNEL_NOTIFICATIONS', chatId: 'c_news' });
  check(on.chats['c_news'].type === 'channel' && on.chats['c_news'].notificationsOn && !on.chats['c_news'].muted, 'notifications: on again = not muted');
  const viaMute = appReducer(s, { type: 'TOGGLE_MUTE', chatId: 'c_news' });
  check(viaMute.chats['c_news'].type === 'channel' && viaMute.chats['c_news'].muted && !viaMute.chats['c_news'].notificationsOn, 'notifications: TOGGLE_MUTE on a channel keeps both flags in step');

  // New Channel form rules
  check(!isValidChannelName('') && !isValidChannelName('   \n ') && isValidChannelName(' Dev  Diary '), 'new channel: empty/whitespace name is invalid');
  check(normalizeChannelName('  Dev   Diary  ') === 'Dev Diary', 'new channel: name is trimmed and collapsed');
  check(normalizeChannelDescription('  Line one  \nLine two\n\n\n\nLine three  ') === 'Line one\nLine two\n\nLine three', 'new channel: description keeps its line breaks (extra blank lines collapsed)');
  check(normalizeChannelDescription('   ') === '', 'new channel: empty description is allowed');

  // Creating a channel
  const make = (st: AppState, id: string, title: string, description: string) =>
    appReducer(st, { type: 'CREATE_CHANNEL', chatId: id, title, description, link: makeChannelLink(title), createdAt: later, serviceMessageId: `${id}_svc` });
  const desc = normalizeChannelDescription('Daily notes\n\nfrom class');
  const c1 = make(s, 'c_ch1', normalizeChannelName(' Dev   Diary '), desc);
  const ch = c1.chats['c_ch1'];
  check(ch?.type === 'channel' && ch.title === 'Dev Diary' && ch.description === 'Daily notes\n\nfrom class', 'create: name trimmed, description with line breaks kept');
  check(ch?.type === 'channel' && ch.ownerId === s.currentUserId && ch.subscriberCount === 1 && ch.notificationsOn && !ch.muted, 'create: I am the owner and first subscriber, notifications on');
  check(ch?.type === 'channel' && ch.link === 't.me/devdiary', 'create: fictional public link from the name');
  check(ch !== undefined && selectChatSubtitle(c1, ch) === '1 subscriber', 'create: header says "1 subscriber" (singular)');
  const c2 = make(c1, 'c_ch2', 'Dev Diary', '');
  check(c2.chats['c_ch2']?.type === 'channel' && (c2.chats['c_ch2'] as { link: string }).link === 't.me/devdiary2' && uniqueChannelLink(c2, 't.me/devdiary') === 't.me/devdiary3',
    'create: a second channel with the same name gets its own link');
  check(make(c1, 'c_ch1', 'Again', '') === c1, 'create: the same channel ID cannot be created twice (double tap)');
  check(make(s, 'c_bad', '   ', '') === s, 'create: whitespace name is refused');
  check(new Set(Array.from({ length: 50 }, () => createId('c'))).size === 50, 'create: generated channel IDs are unique');
  const list = selectChatList(c1);
  check(list[list.findIndex(c => !c.pinned)].id === 'c_ch1', 'create: new channel appears at the top of the unpinned chats');
  check(selectChatRow(c1, c1.chats['c_ch1']).chatType === 'channel' && selectChatRow(c1, c1.chats['c_ch1']).senderPrefix === undefined, 'create: Chat List row is a channel row');
  const ownerPost = appReducer(c1, { type: 'SEND_MESSAGE', chatId: 'c_ch1', messageId: 'm_p6_1', text: 'Hello subscribers', createdAt: later + 1 });
  const lastPost = ownerPost.messages['c_ch1'][ownerPost.messages['c_ch1'].length - 1];
  check(lastPost.text === 'Hello subscribers' && lastPost.views === 1 && Array.isArray(lastPost.reactions), 'create: the owner can post (with views and reactions)');
  check(appReducer(s, { type: 'SEND_MESSAGE', chatId: 'c_news', messageId: 'm_p6_2', text: 'Hi', createdAt: later }) === s, 'subscriber: cannot post in someone else\'s channel');

  // Shared media, search, invalid IDs, empty channels
  const media = selectSharedMedia(s, 'c_news');
  check(media.photos.length >= 1 && media.photos.every(p => p.chatId === 'c_news'), 'channel media: only this channel\'s photos');
  check(selectSharedMedia(c1, 'c_ch1').photos.length === 0, 'channel media: a new channel has none');
  const hit = searchAll(s, 'reusable components').messages.find(m => m.chatId === 'c_news');
  check(hit !== undefined && findTimelineIndex(buildTimeline(posts, s.currentUserId), hit.id) >= 0, 'search: a channel post is found and located in the feed');
  check(selectChatPhotos(s, 'c_news').length === media.photos.length, 'viewer: channel photos open in the Media Viewer');
  check(buildTimeline(c1.messages['c_ch1'], s.currentUserId).every(i => i.kind !== 'message'), 'empty channel: only the "created" notice, no posts');
  check(selectSharedMedia(s, 'c_nope').photos.length === 0 && buildTimeline(s.messages['c_nope'] ?? [], s.currentUserId).length === 0, 'invalid channel ID: nothing to show, no crash');
}

// ---------- Phase 7: settings and appearance ----------
{
  const s = fresh();
  const setA = (st: AppState, patch: Partial<AppState['appearance']>) => appReducer(st, { type: 'SET_APPEARANCE', patch });

  // Profile comes from the single current-user record
  const me = selectCurrentUser(s);
  check(me.id === s.currentUserId && me.firstName === 'Omar' && me.username === 'omar_nasser', 'settings: name and username of the current user');
  const signed = appReducer(s, { type: 'SIGN_IN', phoneNumber: '+972 599 765 432' });
  check(selectCurrentUser(signed).phone === '+972 599 765 432', 'settings: shows the phone number entered at sign-in');
  check(Object.values(signed.users).filter(u => u.id === s.currentUserId).length === 1, 'settings: only one copy of the current user');

  // Theme
  check(s.appearance.theme === 'light' && s.appearance.accent === 'blue' && s.appearance.textScale === 1, 'appearance: defaults are Light, Blue, 100%');
  const dark = setA(s, { theme: 'dark' });
  check(dark.appearance.theme === 'dark' && setA(dark, { theme: 'light' }).appearance.theme === 'light', 'appearance: Light and Dark selection');
  // The drawer moon/sun button sends the same SET_APPEARANCE, so both always agree.
  const drawerToggle = (st: AppState) => setA(st, { theme: st.appearance.theme === 'dark' ? 'light' : 'dark' });
  check(drawerToggle(s).appearance.theme === 'dark' && drawerToggle(dark).appearance.theme === 'light', 'appearance: drawer toggle and Chat Appearance share one theme value');

  // Accent
  for (const name of ACCENT_NAMES) check(setA(s, { accent: name }).appearance.accent === name, `appearance: accent ${ACCENT_LABELS[name]} can be selected`);
  check(ACCENT_NAMES.includes('blue') && buildPalette('light', 'blue').accent === '#3390EC', 'appearance: default Telegram blue is kept');

  // Text size
  check(setA(s, { textScale: 1.15 }).appearance.textScale === 1.15, 'text size: 115% is stored');
  check(setA(s, { textScale: 2 }).appearance.textScale === TEXT_SCALE_MAX && setA(s, { textScale: 0.1 }).appearance.textScale === TEXT_SCALE_MIN, 'text size: limited to 85%–130%');
  check(setA(s, { textScale: 1.03 }).appearance.textScale === 1.05 && setA(s, { textScale: 0.849 }).appearance.textScale === 0.85, 'text size: snaps to 5% steps');

  // Changing one setting keeps the others
  const custom = setA(setA(setA(s, { theme: 'dark' }), { accent: 'violet' }), { textScale: 1.2 });
  check(custom.appearance.theme === 'dark' && custom.appearance.accent === 'violet' && custom.appearance.textScale === 1.2, 'appearance: each change keeps the other two');
  check(setA(custom, { accent: 'green' }).appearance.theme === 'dark' && setA(custom, { accent: 'green' }).appearance.textScale === 1.2, 'appearance: accent change keeps theme and size');

  // Kept while using the app (one store value; other actions never touch it)
  let used = custom;
  used = appReducer(used, { type: 'MARK_READ', chatId: 'c_team' });
  used = appReducer(used, { type: 'SEND_MESSAGE', chatId: 'c_maya', messageId: 'm_p7_1', text: 'hi', createdAt: Date.now() });
  used = appReducer(used, { type: 'TOGGLE_MUTE', chatId: 'c_maya' });
  check(used.appearance === custom.appearance, 'appearance: unchanged by other actions (kept when navigating)');
  check(setA(s, {}) !== undefined && setA(s, {}).appearance.textScale === 1, 'appearance: an empty change keeps everything');

  // Readable contrast for every theme × accent (at least 3:1, WCAG minimum for UI elements)
  for (const mode of ['light', 'dark'] as const) {
    for (const name of ACCENT_NAMES) {
      const p = buildPalette(mode, name);
      const pairs: [string, string, string][] = [
        ['icon/text on accent (FAB, badges, buttons)', p.textOnAccent, p.accent],
        ['accent on surface (links, switches, tabs)', p.accent, p.surface],
        ['header text on header', p.headerText, p.header],
        ['time/ticks on outgoing bubble', p.bubbleOutMeta, p.bubbleOut],
        ['text on outgoing bubble', p.bubbleOutText, p.bubbleOut],
        ['text on incoming bubble', p.bubbleInText, p.bubbleIn],
      ];
      const weak = pairs.filter(([, a, b]) => contrastRatio(a, b) < 3).map(([label]) => label);
      check(weak.length === 0, `contrast: ${mode} ${name} ≥ 3:1${weak.length ? ' (failing: ' + weak.join(', ') + ')' : ''}`);
      // Phase 8A: normal-size text needs 4.5:1 (WCAG AA).
      const textPairs: [string, string, string][] = [
        ['text on page', p.text, p.groupedBackground],
        ['secondary text on page/cards/inputs', p.textSecondary, p.groupedBackground],
        ['secondary text on input', p.textSecondary, p.inputBackground],
        ['accent text (links, titles) on page', p.accentText, p.groupedBackground],
        ['accent text on cards', p.accentText, p.surface],
        ['link on cards', p.link, p.surface],
        ['danger text', p.danger, p.groupedBackground],
        ['header title', p.headerText, p.header],
        ['header subtitle', p.headerSubtext, p.header],
        ['white text on buttons and badges', p.textOnAccent, p.accentStrong],
        ['muted badge number', p.textOnAccent, p.mutedBadge],
        ['time in incoming bubble', p.bubbleInMeta, p.bubbleIn],
        ['time in outgoing bubble', p.bubbleOutMeta, p.bubbleOut],
        ['text in bubbles', p.bubbleInText, p.bubbleIn],
      ];
      if (mode === 'light') textPairs.push(['date pill text', p.serviceText, p.serviceBubble]);
      const weakText = textPairs.filter(([, a, b]) => contrastRatio(a, b) < 4.5).map(([label]) => label);
      check(weakText.length === 0, `text contrast: ${mode} ${name} ≥ 4.5:1${weakText.length ? ' (failing: ' + weakText.join(', ') + ')' : ''}`);
    }
  }
}

// ---------- Phase 8A: persistence and Reset Demo Data ----------
{
  const s = fresh();
  const fresh0 = createInitialState();
  const roundTrip = (st: AppState) => restoreState(serializeState(st), createInitialState());

  // First launch
  const first = restoreState(null, fresh0);
  check(first.status === 'empty' && first.state === fresh0 && !first.state.auth.isSignedIn, 'first launch: no save → sample data, signed out (Welcome)');
  check(restoreState('', fresh0).status === 'empty', 'first launch: empty string counts as no save');

  // Build a "used" state: signed in, a message, a group, a channel, reactions, mute, appearance
  let used = appReducer(s, { type: 'SIGN_IN', phoneNumber: '+972 599 765 432' });
  const t0 = Date.now() + 60_000;
  used = appReducer(used, { type: 'SEND_MESSAGE', chatId: 'c_maya', messageId: 'm_p8_1', text: 'Saved message', createdAt: t0 });
  used = appReducer(used, { type: 'CREATE_GROUP', chatId: 'c_p8_group', title: 'Saved Group', memberIds: ['u_maya', 'u_karim'], createdAt: t0, serviceMessageId: 'm_p8_g' });
  used = appReducer(used, { type: 'CREATE_CHANNEL', chatId: 'c_p8_channel', title: 'Saved Channel', description: 'Line 1\nLine 2', link: 't.me/savedchannel', createdAt: t0, serviceMessageId: 'm_p8_c' });
  const post = used.messages['c_news'].find(m => (m.reactions ?? []).length > 0)!;
  used = appReducer(used, { type: 'TOGGLE_REACTION', chatId: 'c_news', messageId: post.id, emoji: '🔥' });
  used = appReducer(used, { type: 'TOGGLE_CHANNEL_NOTIFICATIONS', chatId: 'c_news' });
  used = appReducer(used, { type: 'TOGGLE_MUTE', chatId: 'c_karim' });
  used = appReducer(used, { type: 'MARK_READ', chatId: 'c_yousef' });
  used = appReducer(used, { type: 'SET_APPEARANCE', patch: { theme: 'dark', accent: 'pink', textScale: 1.25 } });

  const raw = serializeState(used);
  check(typeof raw === 'string' && JSON.parse(raw).version === 1, 'save: state is serialised as versioned JSON');
  check(!/12345/.test(raw), 'save: the demo verification code is never stored');
  check(!('users' in JSON.parse(raw)) && !('sharedItems' in JSON.parse(raw)), 'save: contacts and shared files are not copied (they come from sample data)');
  check(STORAGE_KEY.startsWith('telegram-rn-final:'), 'save: uses one project-specific storage key');

  const back = roundTrip(used);
  const r = back.state;
  check(back.status === 'restored', 'restore: status "restored"');
  check(r.auth.isSignedIn && selectCurrentUser(r).phone === '+972 599 765 432', 'restore: signed in with the same fictional phone number');
  check(r.appearance.theme === 'dark' && r.appearance.accent === 'pink' && r.appearance.textScale === 1.25, 'restore: theme, accent and text size');
  check(r.messages['c_maya'].some(m => m.id === 'm_p8_1' && m.text === 'Saved message'), 'restore: sent messages');
  const g = r.chats['c_p8_group'];
  check(g?.type === 'group' && g.title === 'Saved Group' && g.memberIds.length === 3 && g.adminIds[0] === s.currentUserId, 'restore: created group with members and admin');
  const c = r.chats['c_p8_channel'];
  check(c?.type === 'channel' && c.description === 'Line 1\nLine 2' && c.ownerId === s.currentUserId && c.link === 't.me/savedchannel', 'restore: created channel with description and link');
  const rp = r.messages['c_news'].find(m => m.id === post.id)!;
  check(rp.reactions?.find(x => x.mine)?.emoji === '🔥', 'restore: my reaction');
  check(r.chats['c_news'].type === 'channel' && !r.chats['c_news'].notificationsOn && r.chats['c_news'].muted, 'restore: channel notifications (and the matching 🔇)');
  check(r.chats['c_karim'].muted && r.chats['c_yousef'].unreadCount === 0, 'restore: mute and read state');
  check(selectChatList(r)[selectChatList(r).findIndex(x => !x.pinned)].id === selectChatList(used)[selectChatList(used).findIndex(x => !x.pinned)].id, 'restore: Chat List order is the same');
  check(JSON.stringify(roundTrip(r).state.chats) === JSON.stringify(r.chats), 'restore: saving again gives the same chats (stable)');

  // Invalid, outdated or damaged storage
  for (const bad of ['{', 'null', '42', '"text"', '[]', '{"version":1}', '{"version":1,"chats":[],"messages":{}}']) {
    const res = restoreState(bad, fresh0);
    check(res.state === fresh0 && res.status === 'corrupted', `corrupted: ${bad} → sample data`);
  }
  const old = JSON.parse(raw); old.version = 0;
  check(restoreState(JSON.stringify(old), fresh0).status === 'outdated' && restoreState(JSON.stringify(old), fresh0).state === fresh0, 'outdated: other version → sample data');

  // Partly damaged save: broken items are dropped, the rest is kept
  const damaged = JSON.parse(raw);
  damaged.chats['c_broken'] = { id: 'c_broken', type: 'group', title: '', memberIds: [], adminIds: [], pinned: false, muted: false, unreadCount: 0, createdAt: 1 };
  damaged.chats['c_wrongid'] = { ...damaged.chats['c_maya'], id: 'c_other' };
  damaged.chats['c_ghost'] = { id: 'c_ghost', type: 'private', userId: 'u_nobody', pinned: false, muted: false, unreadCount: 0 };
  damaged.messages['c_maya'].push({ id: 'm_bad', chatId: 'c_maya', senderId: 'u_maya', createdAt: 'yesterday', kind: 'text', text: 'x' });
  damaged.messages['c_maya'].push({ id: 'm_bad2', chatId: 'c_maya', senderId: 'u_maya', createdAt: 5, kind: 'image', imageKey: 'photo99' });
  damaged.messages['c_news'][0].reactions = [{ emoji: '👍', count: -3, mine: false }];
  damaged.appearance = { theme: 'neon', accent: 'gold', textScale: 9 };
  damaged.isSignedIn = 'yes';
  damaged.phone = 12345;
  const fixed = restoreState(JSON.stringify(damaged), createInitialState());
  check(fixed.status === 'restored', 'damaged: still restores what is valid');
  check(!fixed.state.chats['c_broken'] && !fixed.state.chats['c_wrongid'] && !fixed.state.chats['c_ghost'], 'damaged: invalid chats are dropped');
  check(!fixed.state.messages['c_maya'].some(m => m.id === 'm_bad' || m.id === 'm_bad2') && fixed.state.messages['c_maya'].some(m => m.id === 'm_p8_1'), 'damaged: invalid messages dropped, valid ones kept');
  check(!fixed.state.messages['c_news'].some(m => m.id === damaged.messages['c_news'][0].id), 'damaged: a post with impossible reaction counts is dropped');
  check(fixed.state.appearance.theme === 'light' && fixed.state.appearance.accent === 'blue' && fixed.state.appearance.textScale === 1.3, 'damaged: bad appearance values fall back (size clamped to 130%)');
  check(fixed.state.auth.isSignedIn === false && selectCurrentUser(fixed.state).phone === selectCurrentUser(fresh0).phone, 'damaged: bad sign-in data means signed out');
  check(Object.keys(fixed.state.chats).every(id => Array.isArray(fixed.state.messages[id])), 'damaged: every chat still has a message list');

  // Reset Demo Data
  const reset = appReducer(used, { type: 'RESET_DEMO', state: createInitialState() });
  check(!reset.auth.isSignedIn, 'reset: signed out (Welcome screen)');
  check(!reset.chats['c_p8_group'] && !reset.chats['c_p8_channel'] && !reset.messages['c_maya'].some(m => m.id === 'm_p8_1'), 'reset: created chats and sent messages are gone');
  check(reset.appearance.theme === 'light' && reset.appearance.accent === 'blue' && reset.appearance.textScale === 1, 'reset: appearance back to Light, Blue, 100%');
  check(Object.keys(reset.chats).length === Object.keys(fresh0.chats).length && reset.chats['c_news'].type === 'channel' && reset.chats['c_news'].notificationsOn, 'reset: original sample chats and settings are back');
  check(appReducer(s, { type: 'HYDRATE', state: r }) === r, 'hydrate: the restored state replaces the start state');
}

console.log(`\n${passed} checks passed`);
