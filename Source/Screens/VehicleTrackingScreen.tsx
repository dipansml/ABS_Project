import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  Image,
  InputAccessoryView,
  Keyboard,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Footer, { FooterTab } from '../Components/Footer';
import Header from '../Components/Header';
import {
  fetchNumberPlateDetections,
  NumberPlateDetection,
  resolveNumberPlateMediaUrl,
} from '../API/numberPlate';
import { colors, spacing } from '../Utils/dimensions';
import { RootStackParamList } from '../Types/Navigation';
import { createRootTabNavigateAction } from '../Utils/RootTabNavigation';

type DateFilter = 'from' | 'to';
type VehicleTrackingNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'VehicleTracking'
>;

const SEARCH_ACCESSORY_ID = 'vehicleTrackingSearchAccessory';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const formatDate = (date: Date): string =>
  `${String(date.getMonth() + 1).padStart(2, '0')}/${String(
    date.getDate(),
  ).padStart(2, '0')}/${date.getFullYear()}`;

const formatApiDate = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;

const formatDetectionDate = (dateValue: string): string => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  const time = [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map(value => String(value).padStart(2, '0'))
    .join(':');

  return `${date.getDate()} ${MONTHS[date.getMonth()]}, ${time}`;
};

const startOfToday = (): Date => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const startOfDefaultRange = (): Date => {
  const date = startOfToday();
  date.setDate(date.getDate() - 3);
  return date;
};

function VehicleTrackingScreen() {
  const navigation = useNavigation<VehicleTrackingNavigationProp>();
  const { width } = useWindowDimensions();
  const activeTab: FooterTab = 'dashboard';
  const [plateSearch, setPlateSearch] = useState('');
  const [fromDate, setFromDate] = useState(startOfDefaultRange);
  const [toDate, setToDate] = useState(startOfToday);
  const [datePicker, setDatePicker] = useState<DateFilter | null>(null);
  const [pendingDate, setPendingDate] = useState(new Date());
  const [detections, setDetections] = useState<NumberPlateDetection[]>([]);
  const [totalDetections, setTotalDetections] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const openDatePicker = (field: DateFilter) => {
    const currentDate = field === 'from' ? fromDate : toDate;
    setPendingDate(currentDate);
    setDatePicker(field);
  };

  const saveDate = (date: Date) => {
    if (datePicker === 'from') {
      setFromDate(date);
    } else if (datePicker === 'to') {
      setToDate(date);
    }
  };

  useEffect(() => {
    let isCurrentRequest = true;

    const timeout = setTimeout(() => {
      setLoading(true);
      setError(null);

      fetchNumberPlateDetections(
        plateSearch,
        formatApiDate(fromDate),
        formatApiDate(toDate),
      )
        .then(result => {
          if (isCurrentRequest) {
            setDetections(result.items);
            setTotalDetections(result.total);
          }
        })
        .catch(requestError => {
          if (isCurrentRequest) {
            setDetections([]);
            setTotalDetections(0);
            setError(
              requestError instanceof Error
                ? requestError.message
                : 'Failed to load number plate detections.',
            );
          }
        })
        .finally(() => {
          if (isCurrentRequest) {
            setLoading(false);
          }
        });
    }, 350);

    return () => {
      isCurrentRequest = false;
      clearTimeout(timeout);
    };
  }, [fromDate, plateSearch, toDate]);

  const isWideScreen = width >= 760;
  const today = new Date();
  const pickerMinimumDate = datePicker === 'to' ? fromDate : undefined;
  const pickerMaximumDate = datePicker === 'from' ? toDate : today;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <Header />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[styles.filterCard, isWideScreen && styles.filterCardWide]}
        >
          <View style={[styles.searchField, isWideScreen && styles.wideField]}>
            <Text style={styles.fieldLabel}>Search (Number plate)</Text>
            <View style={styles.inputContainer}>
              <MaterialIcons name="search" size={18} color="#64748B" />
              <TextInput
                value={plateSearch}
                onChangeText={setPlateSearch}
                placeholder="e.g. MH46BM8766"
                placeholderTextColor="#8A96A8"
                autoCapitalize="characters"
                autoCorrect={false}
                accessibilityLabel="Search by number plate"
                inputAccessoryViewID={
                  Platform.OS === 'ios' ? SEARCH_ACCESSORY_ID : undefined
                }
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={() => Keyboard.dismiss()}
                style={styles.textInput}
              />
            </View>
          </View>

          <View
            style={[styles.dateFields, isWideScreen && styles.wideDateFields]}
          >
            <DateField
              label="From date"
              value={fromDate}
              onPress={() => openDatePicker('from')}
            />
            <DateField
              label="To date"
              value={toDate}
              onPress={() => openDatePicker('to')}
            />
          </View>
        </View>

        <View style={styles.resultsSection}>
          <Text style={styles.totalText}>
            Showing {detections.length} of {totalDetections} detections
          </Text>
          {loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={colors.primaryBlue} />
              <Text style={styles.emptyText}>Loading detections...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : detections.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                No vehicle records available.
              </Text>
            </View>
          ) : (
            detections.map(detection => (
              <DetectionRow
                key={detection.id}
                detection={detection}
                onPress={() =>
                  navigation.navigate('NumberPlateDetectionDetail', {
                    detection,
                  })
                }
              />
            ))
          )}
        </View>
      </ScrollView>

      {Platform.OS === 'ios' ? (
        <InputAccessoryView nativeID={SEARCH_ACCESSORY_ID}>
          <View style={styles.keyboardAccessory}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Hide keyboard"
              onPress={() => Keyboard.dismiss()}
              style={styles.keyboardAccessoryButton}
            >
              <Text style={styles.keyboardAccessoryText}>Hide Keyboard</Text>
            </TouchableOpacity>
          </View>
        </InputAccessoryView>
      ) : null}

      {Platform.OS === 'ios' && datePicker ? (
        <Modal
          transparent
          animationType="fade"
          visible
          onRequestClose={() => setDatePicker(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.datePickerCard}>
              <DateTimePicker
                value={pendingDate}
                mode="date"
                display="spinner"
                minimumDate={pickerMinimumDate}
                maximumDate={pickerMaximumDate}
                onChange={(_, selectedDate) => {
                  if (selectedDate) {
                    setPendingDate(selectedDate);
                  }
                }}
              />
              <View style={styles.pickerActions}>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => setDatePicker(null)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => {
                    saveDate(pendingDate);
                    setDatePicker(null);
                  }}
                >
                  <Text style={styles.doneText}>Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}

      {Platform.OS === 'android' && datePicker ? (
        <DateTimePicker
          value={pendingDate}
          mode="date"
          display="default"
          minimumDate={pickerMinimumDate}
          maximumDate={pickerMaximumDate}
          onChange={(event, selectedDate) => {
            if (event.type === 'set' && selectedDate) {
              saveDate(selectedDate);
            }
            setDatePicker(null);
          }}
        />
      ) : null}

      <Footer
        activeTab={activeTab}
        onDashboardPress={() =>
          navigation.dispatch(
            createRootTabNavigateAction({ name: 'VehicleTracking' }),
          )
        }
        onKpiPress={() =>
          navigation.dispatch(
            createRootTabNavigateAction({ name: 'KPIVehicle' }),
          )
        }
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

type DateFieldProps = {
  label: string;
  value: Date;
  onPress: () => void;
};

function DateField({ label, value, onPress }: DateFieldProps) {
  return (
    <View style={styles.dateField}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatDate(value)}`}
        activeOpacity={0.75}
        onPress={onPress}
        style={styles.inputContainer}
      >
        <Text style={styles.dateValue}>{formatDate(value)}</Text>
        <MaterialIcons name="calendar-today" size={16} color="#64748B" />
      </TouchableOpacity>
    </View>
  );
}

type DetectionRowProps = {
  detection: NumberPlateDetection;
  onPress: () => void;
};

function DetectionRow({ detection, onPress }: DetectionRowProps) {
  const plateImageUrl = resolveNumberPlateMediaUrl(detection.plate_image_url);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`View details for ${detection.plate_ocr || 'vehicle detection'}`}
      activeOpacity={0.75}
      onPress={onPress}
      style={styles.detectionCard}
    >
      <View style={styles.detectionHeader}>
        <View style={styles.detectionInfo}>
          <Text style={styles.fieldLabel}>DATE TIME</Text>
          <Text style={styles.valueText}>
            {formatDetectionDate(detection.detected_at)}
          </Text>
        </View>
        <View style={styles.detectionInfo}>
          <Text style={styles.fieldLabel}>AI CLASS</Text>
          <Text style={styles.classBadge}>{detection.ai_class}</Text>
        </View>
      </View>
      <View style={styles.detectionDivider} />
      <View style={styles.plateDetails}>
        <View style={styles.plateImageSection}>
          <Text style={styles.fieldLabel}>PLATE</Text>
          {plateImageUrl ? (
            <Image
              source={{ uri: plateImageUrl }}
              style={styles.plateImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.valueText}>—</Text>
          )}
        </View>
        <View style={styles.plateOcrSection}>
          <Text style={styles.fieldLabel}>PLATE OCR</Text>
          <Text style={styles.plateBadge}>{detection.plate_ocr || '—'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F5FA',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  filterCard: {
    backgroundColor: '#EDF2F8',
    borderColor: '#DCE4EF',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  filterCardWide: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  searchField: {
    minWidth: 0,
  },
  wideField: {
    flex: 1,
  },
  fieldLabel: {
    color: '#49617E',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputContainer: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8E0EB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    gap: 8,
  },
  textInput: {
    flex: 1,
    minWidth: 0,
    color: '#17243A',
    fontSize: 14,
    paddingVertical: 8,
  },
  keyboardAccessory: {
    alignItems: 'flex-end',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#D8E0EB',
    backgroundColor: '#F7F9FC',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  keyboardAccessoryButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  keyboardAccessoryText: {
    color: colors.primaryBlue,
    fontSize: 14,
    fontWeight: '600',
  },
  dateFields: {
    flexDirection: 'row',
    gap: 10,
  },
  wideDateFields: {
    flex: 2,
  },
  dateField: {
    flex: 1,
    minWidth: 0,
  },
  dateValue: {
    flex: 1,
    color: '#17243A',
    fontSize: 14,
  },
  resultsSection: {
    gap: 10,
  },
  totalText: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 2,
  },
  emptyState: {
    minHeight: 130,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: spacing.lg,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  errorText: {
    color: '#B42318',
    fontSize: 13,
    textAlign: 'center',
  },
  detectionCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DCE4EF',
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  detectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  detectionInfo: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  valueText: {
    color: '#173154',
    fontSize: 13,
  },
  detectionDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#D8E0EB',
  },
  plateDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  plateImageSection: {
    flex: 1,
    gap: 5,
  },
  plateOcrSection: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 4,
  },
  classBadge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: 6,
    backgroundColor: '#DFE9F8',
    color: '#244C83',
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  plateImage: {
    width: '100%',
    maxWidth: 160,
    height: 58,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#D8E0EB',
    backgroundColor: '#E8EDF4',
  },
  plateBadge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: 6,
    backgroundColor: '#D8EEE8',
    color: '#16805D',
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: 'rgba(15, 30, 55, 0.4)',
  },
  datePickerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
  },
  pickerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#D8E0EB',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  cancelText: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: '600',
  },
  doneText: {
    color: colors.primaryBlue,
    fontSize: 15,
    fontWeight: '700',
  },
});

export default VehicleTrackingScreen;
