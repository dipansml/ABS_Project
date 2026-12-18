import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { resolveMediaUrl } from '../API/machines';
import { FireDetectionEvent } from '../Types/fireDetection';
import SignalIndicator from './SignalIndicator';

type Props = {
  event: FireDetectionEvent;
  onPress?: () => void;
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function FireEventCard({ event, onPress }: Props) {
  const snapshotUri = resolveMediaUrl(event.snapshot_url);
  const canPlayVideo = Boolean(
    event.clip_url &&
    (event.clip_url.startsWith('/') || event.clip_url.startsWith('http')),
  );
  const duration = Number(event.duration_seconds);
  const durationLabel = Number.isFinite(duration)
    ? `${duration.toFixed(1)}s`
    : '—';
  const normalizedKind = event.kind.trim().toLowerCase();
  const signalStatus =
    normalizedKind === 'fire' ||
    normalizedKind === 'fire & smoke' ||
    normalizedKind === 'smoke'
      ? 'green'
      : 'red';

  return (
    <View style={styles.card}>
      <View style={styles.body}>
        <Pressable
          style={styles.preview}
          onPress={onPress}
          disabled={!onPress || !canPlayVideo}
          accessibilityRole="button"
          accessibilityLabel={`Play fire detection clip from ${event.stream_id}`}
        >
          {snapshotUri ? (
            <Image
              source={{ uri: snapshotUri }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : null}
          {canPlayVideo ? (
            <View style={styles.playOverlay}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
          ) : (
            <Text style={styles.unavailable}>Clip unavailable</Text>
          )}
        </Pressable>
        <View style={styles.info}>
          <Text style={styles.label}>
            Camera : <Text style={styles.value}>{event.stream_id}</Text>
          </Text>
          <Text style={styles.label}>
            Capture Date :{' '}
            <Text style={styles.value}>{formatDate(event.started_at)}</Text>
          </Text>
          <Text style={styles.label}>
            Capture Time :{' '}
            <Text style={styles.value}>{formatTime(event.started_at)}</Text>
          </Text>
          <Text style={styles.label}>
            Duration : <Text style={styles.value}>{durationLabel}</Text>
          </Text>
        </View>
        <View style={styles.signalBox}>
          <SignalIndicator status={signalStatus} size={40} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    marginVertical: 6,
    marginHorizontal: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  preview: {
    width: 100,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  playIcon: {
    color: '#fff',
    fontSize: 26,
  },
  unavailable: {
    color: '#6b7280',
    fontSize: 10,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingHorizontal: 10,
  },
  signalBox: {
    width: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '400',
    marginBottom: 4,
    color: '#1a1a1a',
  },
  value: {
    color: '#1E3A8A',
    fontWeight: '600',
    fontSize: 11,
  },
});

export default FireEventCard;
