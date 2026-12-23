import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  FlatList,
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
import { fetchFireData, resolveMediaUrl } from '../API/machines';
import Footer, { FooterTab } from '../Components/Footer';
import Header from '../Components/Header';
import FireEventCard from '../Components/FireEventCard';
import { FireDetectionEvent } from '../Types/fireDetection';
import { RootStackParamList } from '../Types/Navigation';
import { colors, spacing } from '../Utils/dimensions';
import { createRootTabNavigateAction } from '../Utils/RootTabNavigation';
import CustomLoader from '../Components/CustomLoader';
import WebSocketService from '../services/WebSocketService';
import GlobalApi from '../API/GlobalApi';

type DashboardNavProp = NativeStackNavigationProp<
  RootStackParamList,
  'DashboardFire'
>;
type DashboardRouteProp = RouteProp<RootStackParamList, 'DashboardFire'>;

function DashboardFire() {
  const navigation = useNavigation<DashboardNavProp>();
  const route = useRoute<DashboardRouteProp>();
  const showProductionCount = route.params?.showProductionCount ?? false;
  const [activeTab, setActiveTab] = useState<FooterTab>('dashboard');
  const [events, setEvents] = useState<FireDetectionEvent[]>([]);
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

  const loadData = useCallback(async () => {
    try {
      console.log('DashboardFire: loadData start');
      setError(null);
      const data = await fetchFireData();
      console.log('DashboardFire: fetchFireData returned', data.length);
      setEvents(data);
    } catch (err) {
      setError('Could not load fire events. Pull down to retry.');
      console.warn('fetchFireData failed:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let interval: ReturnType<typeof setInterval> | null = null;
      let isActive = true;

      const startPolling = async () => {
        console.log('DashboardFire: page focused');

        setLoading(true);

        await loadData();

        if (!isActive) {
          return;
        }

        setLoading(false);

        interval = setInterval(() => {
          if (isActive) {
            console.log('DashboardFire: polling loadData');
            loadData();
          }
        }, 5000);
      };

      startPolling();

      return () => {
        console.log('DashboardFire: page unfocused - stopping polling');

        isActive = false;

        if (interval) {
          clearInterval(interval);
          interval = null;
        }
      };
    }, [loadData]),
  );

  useFocusEffect(
    useCallback(() => {
      setActiveTab('dashboard');
    }, []),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleVideoPress = useCallback(
    (event: FireDetectionEvent) => {
      const clipIsUrl =
        event.clip_url.startsWith('/') || event.clip_url.startsWith('http');
      if (!clipIsUrl) return;
      const videoUri = resolveMediaUrl(event.clip_url);
      if (!videoUri) return;
      navigation.navigate('VideoPlayer', {
        videoUri,
        title: event.stream_id,
      });
    },
    [navigation],
  );

  const handleSettingsPress = useCallback(() => {
    navigation.dispatch(
      createRootTabNavigateAction({
        name: 'Settings',
        params: { context: 'fire', showProductionCount },
      }),
    );
  }, [navigation, showProductionCount]);

  const handleKpiPress = useCallback(() => {
    navigation.dispatch(
      createRootTabNavigateAction({
        name: 'KPIFire',
        params: { showProductionCount },
      }),
    );
  }, [navigation, showProductionCount]);

  const renderItem = ({ item }: { item: FireDetectionEvent }) => (
    <FireEventCard event={item} onPress={() => handleVideoPress(item)} />
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <CustomLoader visible={loading} />
      <Header />

      {loading && events.length === 0 ? (
        <View style={styles.centerFill}>
          <ActivityIndicator size="large" color={colors.primaryBlue} />
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={item => item.event_id}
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
            error ? <Text style={styles.errorText}>{error}</Text> : null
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
    paddingVertical: spacing.xs,
    paddingBottom: spacing.xxl,
  },
  errorText: {
    color: colors.textMuted,
    textAlign: 'center',
    marginVertical: spacing.md,
    fontWeight: '600',
  },
});
export default DashboardFire;
