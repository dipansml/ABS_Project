import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  AppState,
  AppStateStatus,
  Easing,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  useNavigation,
  useFocusEffect,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { fetchMachines, resolveMediaUrl } from '../API/machines';
import Footer, { FooterTab } from '../Components/Footer';
import Header from '../Components/Header';
import MachineCard from '../Components/MachineCard';
import { Machine } from '../Types/machine';
import { RootStackParamList } from '../Types/Navigation';
import { colors, spacing } from '../Utils/dimensions';
import { createRootTabNavigateAction } from '../Utils/RootTabNavigation';
import CustomLoader from '../Components/CustomLoader';
import WebSocketService from '../services/WebSocketService';
import GlobalApi from '../API/GlobalApi';

type DashboardNavProp = NativeStackNavigationProp<
  RootStackParamList,
  'Dashboard'
>;
type DashboardRouteProp = RouteProp<RootStackParamList, 'Dashboard'>;

function Dashboard() {
  const navigation = useNavigation<DashboardNavProp>();
  const route = useRoute<DashboardRouteProp>();
  const showProductionCount = route.params?.showProductionCount ?? false;
  const [activeTab, setActiveTab] = useState<FooterTab>('dashboard');
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);

  useFocusEffect(
    useCallback(() => {
      console.log('Dashboard focused - connecting WebSocket');

      const connectSocket = () => {
        console.log('Connecting WebSocket...');

        WebSocketService.connect(
          GlobalApi.socket_url,

          data => {
            console.log('REAL TIME DATA:', data);
            console.log('WEBSOCKET TYPE:', data.type);

            if (data.type === 'live_update') {
              console.log('Live update received');
              console.log('Machines:', data.machines);
              console.log('Cameras:', data.cameras);
            }
          },

          isConnected => {
            setSocketConnected(isConnected);
            console.log('WebSocket connected:', isConnected);
          },
        );
      };

      const handleAppStateChange = (nextAppState: AppStateStatus) => {
        console.log('AppState changed:', nextAppState);

        if (nextAppState === 'active') {
          console.log('App became active - connecting WebSocket');
          // connectSocket();
        } else if (
          nextAppState === 'background' ||
          nextAppState === 'inactive'
        ) {
          console.log('App went to background - disconnecting WebSocket');

          WebSocketService.disconnect();
          setSocketConnected(false);
        }
      };

      const subscription = AppState.addEventListener(
        'change',
        handleAppStateChange,
      );

      return () => {
        console.log('Dashboard unfocused - disconnecting WebSocket');

        subscription.remove();

        WebSocketService.disconnect();
        setSocketConnected(false);
      };
    }, []),
  );

  const loadMachines = useCallback(async () => {
    try {
      console.log('Dashboard: loadMachines start');
      setError(null);
      const data = await fetchMachines();
      console.log('Dashboard: fetchMachines returned', data?.length);
      setMachines(
        [...data].sort((first, second) =>
          (first.mc_id ?? '').localeCompare(second.mc_id ?? '', undefined, {
            numeric: true,
          }),
        ),
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unknown network error.';
      setError(`Could not load machines: ${message}. Pull down to retry.`);
      console.warn('fetchMachines failed:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let interval: ReturnType<typeof setInterval> | null = null;
      let isActive = true;

      const startPolling = async () => {
        console.log('Dashboard: page focused');

        setLoading(true);

        await loadMachines();

        if (!isActive) {
          return;
        }

        setLoading(false);

        interval = setInterval(() => {
          if (isActive) {
            console.log('Dashboard: polling loadMachines');
            loadMachines();
          }
        }, 5000);
      };

      startPolling();

      return () => {
        console.log('Dashboard: page unfocused - stopping polling');

        isActive = false;

        if (interval) {
          clearInterval(interval);
          interval = null;
        }
      };
    }, [loadMachines]),
  );

  useFocusEffect(
    useCallback(() => {
      setActiveTab('dashboard');
    }, []),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMachines();
    setRefreshing(false);
  }, [loadMachines]);

  const handleMachinePress = useCallback(
    (machine: Machine) => {
      const videoUri = resolveMediaUrl(machine.video_url);
      if (!videoUri) return;
      navigation.navigate('VideoPlayer', {
        videoUri,
        title: machine.name,
      });
    },
    [navigation],
  );

  const handleSettingsPress = useCallback(() => {
    navigation.dispatch(
      createRootTabNavigateAction({
        name: 'Settings',
        params: { context: 'machine', showProductionCount },
      }),
    );
  }, [navigation, showProductionCount]);

  const handleKpiPress = useCallback(() => {
    navigation.dispatch(
      createRootTabNavigateAction({
        name: 'KPI',
        params: { showProductionCount },
      }),
    );
  }, [navigation, showProductionCount]);

  const renderItem = ({ item }: { item: Machine }) => (
    <MachineCard
      machine={item}
      onPress={() => handleMachinePress(item)}
      showProductionCount={showProductionCount}
    />
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <CustomLoader visible={loading} />
      <Header />

      {loading && machines.length === 0 ? (
        <View style={styles.centerFill}>
          <ActivityIndicator size="large" color={colors.primaryBlue} />
        </View>
      ) : (
        <FlatList
          data={machines}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primaryBlue]}
              tintColor={colors.primaryBlue}
            />
          }
          ListHeaderComponent={
            error && machines.length > 0 ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={error ? styles.errorText : styles.emptyText}>
                {error ?? 'No data found.'}
              </Text>
            </View>
          }
        />
      )}

      <Footer
        activeTab={activeTab}
        onDashboardPress={() => {}}
        onKpiPress={handleKpiPress}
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
  centerFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
    paddingVertical: spacing.xs,
    paddingBottom: spacing.xxl,
  },
  emptyState: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyText: {
    color: colors.textMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
  errorText: {
    color: '#B42318',
    textAlign: 'center',
    marginVertical: spacing.md,
    fontWeight: '600',
  },
});
export default Dashboard;
