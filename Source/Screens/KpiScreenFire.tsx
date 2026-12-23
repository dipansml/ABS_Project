import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Footer from '../Components/Footer';
import Header from '../Components/Header';
import { RootStackParamList } from '../Types/Navigation';
import { colors, spacing } from '../Utils/dimensions';
import { createRootTabNavigateAction } from '../Utils/RootTabNavigation';

type KpiNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'KPIFire'
>;
type KpiRouteProp = RouteProp<RootStackParamList, 'KPIFire'>;

function KpiScreenFire() {
  const navigation = useNavigation<KpiNavigationProp>();
  const route = useRoute<KpiRouteProp>();
  const showProductionCount = route.params?.showProductionCount ?? false;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <Header />

      <View style={styles.content}>
        <Text style={styles.message}>KPI screen coming soon.</Text>
      </View>

      <Footer
        activeTab="kpi"
        onDashboardPress={() =>
          navigation.dispatch(
            createRootTabNavigateAction({
              name: 'DashboardFire',
              params: { showProductionCount },
            }),
          )
        }
        onKpiPress={() => {}}
        onSettingsPress={() =>
          navigation.dispatch(
            createRootTabNavigateAction({
              name: 'Settings',
              params: { context: 'fire', showProductionCount },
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

export default KpiScreenFire;
