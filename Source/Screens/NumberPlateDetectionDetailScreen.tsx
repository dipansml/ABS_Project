import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../Types/Navigation';
import { spacing } from '../Utils/dimensions';
import movementData from '../Constants/vehicleMovementData.json';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'NumberPlateDetectionDetail'
>;

const formatDateTime = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

function NumberPlateDetectionDetailScreen({ navigation, route }: Props) {
  const { detection } = route.params;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back to vehicle detections"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detection details</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summaryCard}>
          <Text style={styles.label}>NUMBER PLATE</Text>
          <Text style={styles.plateText}>
            {detection.plate_ocr || 'Not detected'}
          </Text>
          <Text style={styles.subheading}>{detection.ai_class}</Text>
        </View>

        <MovementChart />

        <View style={styles.detailsCard}>
          <Detail
            label="Date and time"
            value={formatDateTime(detection.detected_at)}
          />
          <Detail label="AI class" value={detection.ai_class} />
          <Detail label="Source" value={detection.source_name} />
          <Detail label="Plate OCR" value={detection.plate_ocr || '—'} />
          <Detail
            label="Duration"
            value={`${detection.duration_seconds} seconds`}
          />
          <Detail label="Detection ID" value={String(detection.id)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MovementChart() {
  const maxStayMinutes = Math.max(
    ...movementData.map(point => point.stayMinutes),
    1,
  );

  return (
    <View style={styles.chartCard}>
      <View style={styles.chartHeading}>
        <View>
          <Text style={styles.label}>VEHICLE MOVEMENT</Text>
        </View>
        <Text style={styles.chartUnit}>minutes</Text>
      </View>
      <View style={styles.chart}>
        {movementData.map(point => (
          <View key={point.location} style={styles.chartColumn}>
            <Text style={styles.chartValue}>{point.stayMinutes}</Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${Math.max(
                      (point.stayMinutes / maxStayMinutes) * 100,
                      2,
                    )}%`,
                  },
                ]}
              />
            </View>
            <Text style={styles.chartLocation}>{point.location}</Text>
          </View>
        ))}
      </View>
      <View style={styles.chartLegend}>
        <View style={styles.legendDot} />
        <Text style={styles.chartSubtitle}>Minutes spent at each location</Text>
      </View>
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F5FA',
  },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D8E0EB',
  },
  backButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
  },
  backIcon: {
    color: '#173154',
    fontSize: 34,
    lineHeight: 38,
  },
  headerTitle: {
    color: '#173154',
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  summaryCard: {
    padding: spacing.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    gap: 7,
  },
  plateText: {
    color: '#173154',
    fontSize: 25,
    fontWeight: '700',
  },
  subheading: {
    alignSelf: 'flex-start',
    color: '#244C83',
    backgroundColor: '#DFE9F8',
    borderRadius: 6,
    overflow: 'hidden',
    fontSize: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  chartCard: {
    padding: spacing.md,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    gap: 12,
  },
  chartHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartSubtitle: {
    color: '#718096',
    fontSize: 11,
    marginTop: 4,
  },
  chartUnit: {
    color: '#244C83',
    backgroundColor: '#DFE9F8',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  chart: {
    height: 174,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D8E0EB',
    paddingTop: 4,
  },
  chartColumn: {
    flex: 1,
    alignItems: 'center',
  },
  chartValue: {
    color: '#49617E',
    fontSize: 10,
    height: 16,
  },
  barTrack: {
    flex: 1,
    width: '60%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    borderBottomWidth: 0,
    backgroundColor: '#F3F6FA',
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    backgroundColor: '#3B82C4',
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  chartLocation: {
    color: '#718096',
    fontSize: 9,
    height: 30,
    marginTop: 5,
    textAlign: 'center',
  },
  chartLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#3B82C4',
  },
  detailsCard: {
    paddingHorizontal: spacing.md,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  detailRow: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D8E0EB',
    gap: 5,
  },
  label: {
    color: '#49617E',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  value: {
    color: '#173154',
    fontSize: 14,
  },
});

export default NumberPlateDetectionDetailScreen;
