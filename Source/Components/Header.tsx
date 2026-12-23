import React from 'react';
import {
  Image,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../Types/Navigation';
import { colors, spacing } from '../Utils/dimensions';

type HeaderNavigationProp = NativeStackNavigationProp<RootStackParamList>;

function Header() {
  const { height } = useWindowDimensions();
  const navigation = useNavigation<HeaderNavigationProp>();
  const route = useRoute();
  const showBackButton =
    Platform.OS === 'ios' &&
    (route.name === 'Dashboard' ||
      route.name === 'KPI' ||
      route.name === 'DashboardFire' ||
      route.name === 'KPIFire' ||
      route.name === 'KPIVehicle' ||
      route.name === 'NumberPlateDetectionDetail' ||
      route.name === 'Settings' ||
      route.name === 'VehicleTracking');

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Home');
    }
  };

  // Responsive header height
  const headerHeight = Math.min(Math.max(height * 0.1, 70), 100);

  return (
    <ImageBackground
      source={require('../Images/header-bg.jpg')}
      style={[styles.header, { height: headerHeight }]}
      resizeMode="cover"
    >
      <View style={[styles.content, showBackButton && styles.contentWithBack]}>
        {showBackButton ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            onPress={handleBackPress}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.backButtonPressed,
            ]}
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>
        ) : null}
        <Image
          source={require('../Images/inmmlogo.png')}
          style={[styles.logo, showBackButton && styles.logoWithBack]}
          resizeMode="contain"
        />

        <View
          style={[styles.divider, showBackButton && styles.dividerWithBack]}
        />

        <Text style={[styles.title, showBackButton && styles.titleWithBack]}>
          Industrial Monitoring
        </Text>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
  },

  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },

  contentWithBack: {
    paddingHorizontal: spacing.sm,
  },

  backButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    marginRight: spacing.sm,
  },

  backButtonPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },

  backIcon: {
    color: colors.white,
    fontSize: 32,
    lineHeight: 34,
    marginTop: -3,
  },

  logo: {
    width: 70,
    height: 70,
  },

  logoWithBack: {
    width: 52,
    height: 52,
  },

  divider: {
    width: 2,
    height: 28,
    backgroundColor: colors.white,
    opacity: 0.9,
    marginHorizontal: spacing.md,
  },

  dividerWithBack: {
    marginHorizontal: spacing.sm,
  },

  title: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '800',
    flexShrink: 1,
  },

  titleWithBack: {
    fontSize: 17,
  },
});

export default Header;
