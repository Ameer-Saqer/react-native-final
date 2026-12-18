// Typed route list for the whole app.
// Phase 1 has a single temporary route; the 20 Telegram screens are added from Phase 2 onward.
export type RootStackParamList = {
  ComponentGallery: undefined;
};

declare global {
  namespace ReactNavigation {
    // Makes useNavigation() typed everywhere without passing generics.
    interface RootParamList extends RootStackParamList {}
  }
}
