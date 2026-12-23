import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  useNavigation,
  useFocusEffect,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Footer, { FooterTab } from '../Components/Footer';
import Header from '../Components/Header';
import MachineUtilizationDashboard from '../Components/MachineUtilizationDashboard';
import { colors } from '../Utils/dimensions';
import { RootStackParamList } from '../Types/Navigation';
import { createRootTabNavigateAction } from '../Utils/RootTabNavigation';

type KpiNavProp = NativeStackNavigationProp<RootStackParamList, 'KPI'>;
type KpiRouteProp = RouteProp<RootStackParamList, 'KPI'>;

function KPIScreen() {
  const navigation = useNavigation<KpiNavProp>();
  const route = useRoute<KpiRouteProp>();
  const [activeTab, setActiveTab] = useState<FooterTab>('kpi');
  const showProductionCount = route.params?.showProductionCount ?? false;

  const handleDashboardPress = useCallback(() => {
    navigation.dispatch(
      createRootTabNavigateAction({
        name: 'Dashboard',
        params: { showProductionCount },
      }),
    );
  }, [navigation, showProductionCount]);

  const handleSettingsPress = useCallback(() => {
    navigation.dispatch(
      createRootTabNavigateAction({
        name: 'Settings',
        params: { context: 'machine', showProductionCount },
      }),
    );
  }, [navigation, showProductionCount]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <Header />

      <MachineUtilizationDashboard
        showProductionCount={showProductionCount}
      />

      <Footer
        activeTab={activeTab}
        onDashboardPress={handleDashboardPress}
        onKpiPress={() => {}}
        onSettingsPress={handleSettingsPress}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

export default KPIScreen;