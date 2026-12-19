// Typed route list for the whole app. Params carry IDs and plain values only, never whole objects.

/** Opening a chat; messageId is set when it was opened from a message search result. */
export type ChatRouteParams = { chatId: string; messageId?: string };

export type RootStackParamList = {
  // Signed out (Phase 2): screens 1–3
  Welcome: undefined;
  PhoneNumber: undefined;
  VerificationCode: { countryCode: string; number: string };

  // Signed in (Phase 3): screens 4–7
  ChatList: undefined;
  GlobalSearch: undefined;
  Contacts: undefined;
  NewMessage: undefined;

  // Phase 4: screens 8–11
  PrivateChat: ChatRouteParams;
  ContactProfile: { chatId: string };
  SharedMedia: { chatId: string }; // any chat type, reused by groups and channels later
  MediaViewer: { chatId: string; messageId: string }; // messageId = the photo message that was tapped

  // Phase 5: screens 12–15
  GroupChat: ChatRouteParams;
  GroupInfo: { chatId: string };
  NewGroupMembers: { draftName?: string } | undefined; // draftName: name typed on Group Details, kept on Back
  GroupDetails: { memberIds: string[]; draftName?: string };

  // Phase 6: screens 16–18
  ChannelFeed: ChatRouteParams;
  ChannelInfo: { chatId: string };
  NewChannel: undefined;

  // Built in later phases. Until then they open TemporaryRouteScreen, which is clearly labelled
  // and NOT counted as an assignment screen. The params are already the final ones.
  Settings: undefined; // screen 19, Phase 7
};

declare global {
  namespace ReactNavigation {
    // Makes useNavigation() typed everywhere without passing generics.
    interface RootParamList extends RootStackParamList {}
  }
}
