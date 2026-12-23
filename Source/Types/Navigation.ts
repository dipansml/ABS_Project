export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  Dashboard: { showProductionCount?: boolean } | undefined;
  VehicleTracking: undefined;
  VideoPlayer: { videoUri: string; title: string };
  Settings:
    | {
        context?: 'machine' | 'fire' | 'vehicle';
        showProductionCount?: boolean;
      }
    | undefined;
  KPI: { showProductionCount?: boolean } | undefined;
  DashboardFire: { showProductionCount?: boolean } | undefined;
  KPIFire: { showProductionCount?: boolean } | undefined;
  KPIVehicle: undefined;
};