export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  Dashboard: { showProductionCount?: boolean } | undefined;
  VideoPlayer: { videoUri: string; title: string };
  Settings: undefined;
  KPI: { showProductionCount?: boolean } | undefined;
};