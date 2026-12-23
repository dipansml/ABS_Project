import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Footer from '../Components/Footer';
import Header from '../Components/Header';
import { RootStackParamList } from '../Types/Navigation';
import { colors, spacing } from '../Utils/dimensions';
import { createRootTabNavigateAction } from '../Utils/RootTabNavigation';

type VehicleKpiNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'KPIVehicle'
>;

function KpiScreenVehicle() {
  const navigation = useNavigation<VehicleKpiNavigationProp>();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <Header />

      <View style={styles.content}>
        <Text style={styles.message}>
          KPI screen coming soon or under construction.
        </Text>
      </View>

      <Footer
        activeTab="kpi"
        onDashboardPress={() =>
          navigation.dispatch(
            createRootTabNavigateAction({ name: 'VehicleTracking' }),
          )
        }
        onKpiPress={() => {}}
        onSettingsPress={() =>
          navigation.dispatch(
            createRootTabNavigateAction({
              name: 'Settings',
              params: { context: 'vehicle' },
            }),
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  message: {
    color: colors.navy,
    fontSize: 16,
    textAlign: 'center',
  },
});

export default KpiScreenVehicle;
