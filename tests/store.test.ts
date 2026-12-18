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

console.log(`\n${passed} checks passed`);
