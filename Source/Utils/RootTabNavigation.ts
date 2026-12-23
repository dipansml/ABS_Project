import { CommonActions } from '@react-navigation/native';
import { RootStackParamList } from '../Types/Navigation';

type RootTabRoute =
  | { name: 'Dashboard'; params?: RootStackParamList['Dashboard'] }
  | { name: 'KPI'; params?: RootStackParamList['KPI'] }
  | { name: 'VehicleTracking' }
  | { name: 'KPIVehicle' }
  | { name: 'Settings'; params?: RootStackParamList['Settings'] }
  | { name: 'DashboardFire'; params?: RootStackParamList['DashboardFire'] }
  | { name: 'KPIFire'; params?: RootStackParamList['KPIFire'] };

export function createRootTabNavigateAction(route: RootTabRoute) {
  return CommonActions.navigate({ ...route, pop: true });
}
