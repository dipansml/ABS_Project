import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Header from '../Components/Header';
import { RootStackParamList } from '../Types/Navigation';

type HomeNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

type HomeModule = {
  title: string;
  description: string;
  image: number;
  navigatesToDashboard: boolean;
  navigatesToFireDashboard: boolean;
  navigatesToVehicleTracking?: boolean;
  showProductionCount?: boolean;
};

const modules: HomeModule[] = [
  {
    title: 'Machine Utilization',
    description: 'Monitor active and idle equipment',
    image: require('../Images/1.png'),
    navigatesToDashboard: true,
    navigatesToFireDashboard: false,
  },
  {
    title: 'Vehicle Tracking (ANPR)',
    description: 'Vehicle tracking and on-site overview',
    image: require('../Images/2.png'),
    navigatesToDashboard: false,
    navigatesToFireDashboard: false,
    navigatesToVehicleTracking: true,
  },
  {
    title: 'Perimeter & Zones',
    description: 'Perimeter and zone monitoring',
    image: require('../Images/3.png'),
    navigatesToDashboard: false,
    navigatesToFireDashboard: false,
  },
  {
    title: 'Production Count',
    description: 'Production output overview',
    image: require('../Images/4.png'),
    navigatesToDashboard: true,
    navigatesToFireDashboard: false,
    showProductionCount: true,
  },
  {
    title: 'Fire Detection',
    description: 'Fire detection and monitoring',
    image: require('../Images/fire_detection.png'),
    navigatesToDashboard: false,
    navigatesToFireDashboard: true,
  },
  {
    title: 'Analytics & Alerts',
    description: 'Analytics and monitoring alerts',
    image: require('../Images/5.png'),
    navigatesToDashboard: false,
    navigatesToFireDashboard: false,
  },
];

function HomeScreen() {
  const navigation = useNavigation<HomeNavigationProp>();
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openDashboard = (showProductionCount = false) =>
    navigation.navigate('Dashboard', { showProductionCount });
  const openVehicleTracking = () => navigation.navigate('VehicleTracking');
  const showUnderConstruction = () => {
    setToastVisible(true);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);
      toastTimerRef.current = null;
    }, 2200);
  };

  useEffect(
    () => () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    },
    [],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <Header />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {modules.map(module => (
          <Pressable
            key={module.title}
            onPress={
              module.navigatesToDashboard
                ? () => openDashboard(module.showProductionCount)
                : module.navigatesToFireDashboard
                  ? () => navigation.navigate('DashboardFire')
                : module.navigatesToVehicleTracking
                  ? openVehicleTracking
                  : showUnderConstruction
            }
            accessibilityRole="button"
            accessibilityLabel={
              module.navigatesToDashboard || module.navigatesToFireDashboard
                ? `Open ${module.title}`
                : module.navigatesToVehicleTracking
                  ? `Open ${module.title}`
                  : `${module.title}, under construction`
            }
            style={({ pressed }) => [
              styles.moduleCard,
              pressed && styles.moduleCardPressed,
            ]}
          >
            <Image source={module.image} style={styles.moduleImage} />
            <View style={styles.moduleCopy}>
              <Text style={styles.moduleTitle}>{module.title}</Text>
              <Text style={styles.moduleDescription}>{module.description}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      {toastVisible ? (
        <View pointerEvents="none" style={styles.toastContainer}>
          <Text accessibilityLiveRegion="polite" style={styles.toastText}>
            Under Construction
          </Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F5FA',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
    gap: 14,
  },
  moduleCard: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#1C2A3A',
    shadowOpacity: 0.1,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  moduleCardPressed: {
    opacity: 0.82,
  },
  moduleImage: {
    width: 66,
    height: 66,
    flexShrink: 0,
    borderRadius: 12,
    backgroundColor: '#E8F0FC',
  },
  moduleCopy: {
    flex: 1,
    minWidth: 0,
    marginLeft: 14,
  },
  moduleTitle: {
    color: '#17243A',
    fontSize: 17,
    fontWeight: '700',
  },
  moduleDescription: {
    color: '#536174',
    fontSize: 13,
    marginTop: 4,
  },
  toastContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 28,
    alignItems: 'center',
    zIndex: 1,
  },
  toastText: {
    overflow: 'hidden',
    borderRadius: 10,
    backgroundColor: '#1C2A3A',
    color: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 11,
    fontSize: 14,
    fontWeight: '600',
    elevation: 4,
  },
});

export default HomeScreen;