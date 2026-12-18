export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  Dashboard: { showProductionCount?: boolean } | undefined;
  VehicleTracking: undefined;
  VideoPlayer: { videoUri: string; title: string };
  Settings: undefined;
  KPI: { showProductionCount?: boolean } | undefined;
};