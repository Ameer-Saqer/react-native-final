// Typed route list for the whole app. Params carry IDs and plain values only, never whole objects.
export type RootStackParamList = {
  // Signed out (Phase 2): screens 1–3
  Welcome: undefined;
  PhoneNumber: undefined;
  VerificationCode: { countryCode: string; number: string };

  // Signed in. TEMPORARY development destination until the Chat List arrives in Phase 3.
  // Not one of the 20 required screens.
  ComponentGallery: undefined;
};

declare global {
  namespace ReactNavigation {
    // Makes useNavigation() typed everywhere without passing generics.
    interface RootParamList extends RootStackParamList {}
  }
}
