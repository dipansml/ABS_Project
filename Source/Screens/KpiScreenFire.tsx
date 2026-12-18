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

type KpiNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'KPIFire'
>;

function KpiScreenFire() {
  const navigation = useNavigation<KpiNavigationProp>();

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
            createRootTabNavigateAction({ name: 'DashboardFire' }),
          )
        }
        onKpiPress={() => {}}
        onSettingsPress={() =>
          navigation.dispatch(
            createRootTabNavigateAction({ name: 'Settings' }),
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
