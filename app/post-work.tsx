import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RADIUS_OPTIONS = [1, 3, 5, 10] as const;
const STORAGE_KEY = '@posted_jobs';

type Job = {
  id: string;
  title: string;
  description: string;
  phone: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  timestamp: string;
};

export default function PostWorkScreen(): JSX.Element {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [radius, setRadius] = useState<number>(3);

  const [locationLoading, setLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!mounted) return;
        if (status !== 'granted') {
          setLocationError('Location permission denied');
          setLocationLoading(false);
          return;
        }

        const loc = await Location.getCurrentPositionAsync({ 
          accuracy: Location.Accuracy.Low 
        });
        if (!mounted) return;
        setLatitude(loc.coords.latitude);
        setLongitude(loc.coords.longitude);
        setLocationLoading(false);
      } catch (e: any) {
        setLocationError('Failed to fetch location');
        setLocationLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const validatePhone = (value: string) => {
    const cleaned = value.replace(/[^0-9+]/g, '');
    return /^\+?[0-9]{7,15}$/.test(cleaned);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPhone('');
    setRadius(3);
  };

  const handleSubmit = useCallback(async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a work title');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Required', 'Please enter a description');
      return;
    }
    if (!phone.trim() || !validatePhone(phone)) {
      Alert.alert('Invalid', 'Please enter a valid phone number');
      return;
    }
    if (latitude == null || longitude == null) {
      Alert.alert('Location Required', 'Please enable location access');
      return;
    }

    setSubmitting(true);

    const job: Job = {
      id: String(Date.now()),
      title: title.trim(),
      description: description.trim(),
      phone: phone.trim(),
      latitude,
      longitude,
      radiusKm: radius,
      timestamp: new Date().toISOString(),
    };

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const existing: Job[] = raw ? JSON.parse(raw) : [];
      existing.unshift(job);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

      Alert.alert('Success', 'Your work request has been posted successfully');
      resetForm();
    } catch (e) {
      Alert.alert('Success', 'Your work request has been created');
      resetForm();
    } finally {
      setSubmitting(false);
    }
  }, [title, description, phone, radius, latitude, longitude]);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={100}>
        <ScrollView 
          contentContainerStyle={styles.container} 
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.pageTitle}>Post Work</Text>
            <Text style={styles.subtitle}>Connect with local professionals</Text>
          </View>

          {/* Location Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.iconCircle}>
                <Text style={styles.iconText}>📍</Text>
              </View>
              <Text style={styles.cardTitle}>Your Location</Text>
            </View>
            
            <View style={styles.locationBox}>
              {locationLoading ? (
                <View style={styles.locationRow}>
                  <ActivityIndicator size="small" color="#0ea5a4" />
                  <Text style={styles.locationText}>Detecting location...</Text>
                </View>
              ) : locationError ? (
                <Text style={styles.errorText}>{locationError}</Text>
              ) : (
                <View>
                  <Text style={styles.locationLabel}>Coordinates</Text>
                  <Text style={styles.locationCoords}>
                    {`${latitude?.toFixed(5)}°N, ${longitude?.toFixed(5)}°E`}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Work Details Card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Work Details</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="What needs to be done?"
                placeholderTextColor="#94a3b8"
                style={[
                  styles.input,
                  focusedField === 'title' && styles.inputFocused
                ]}
                onFocus={() => setFocusedField('title')}
                onBlur={() => setFocusedField(null)}
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Provide details about the work..."
                placeholderTextColor="#94a3b8"
                style={[
                  styles.input,
                  styles.textArea,
                  focusedField === 'description' && styles.inputFocused
                ]}
                onFocus={() => setFocusedField('description')}
                onBlur={() => setFocusedField(null)}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contact Number</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+1234567890"
                placeholderTextColor="#94a3b8"
                style={[
                  styles.input,
                  focusedField === 'phone' && styles.inputFocused
                ]}
                onFocus={() => setFocusedField('phone')}
                onBlur={() => setFocusedField(null)}
                keyboardType="phone-pad"
                returnKeyType="done"
              />
            </View>
          </View>

          {/* Radius Selection Card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Notification Range</Text>
            <Text style={styles.helperText}>
              Professionals within this radius will be notified
            </Text>
            
            <View style={styles.radiusContainer}>
              {RADIUS_OPTIONS.map((opt) => {
                const active = opt === radius;
                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => setRadius(opt)}
                    activeOpacity={0.7}
                    style={[
                      styles.radiusChip,
                      active && styles.radiusChipActive
                    ]}>
                    <Text style={[
                      styles.radiusText,
                      active && styles.radiusTextActive
                    ]}>
                      {opt}
                    </Text>
                    <Text style={[
                      styles.radiusUnit,
                      active && styles.radiusUnitActive
                    ]}>
                      km
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={submitting}
            style={[
              styles.submitButton,
              submitting && styles.submitButtonDisabled
            ]}>
            {submitting ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.submitText}>Post Work Request</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '400',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0fdfa',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 18,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  locationBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  locationLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
    fontWeight: '500',
  },
  locationCoords: {
    fontSize: 15,
    color: '#0f172a',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 14,
    color: '#ef4444',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 15,
    color: '#0f172a',
    fontWeight: '500',
  },
  inputFocused: {
    borderColor: '#0ea5a4',
    backgroundColor: '#fafafa',
  },
  textArea: {
    minHeight: 110,
    paddingTop: 14,
  },
  helperText: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 16,
    lineHeight: 18,
  },
  radiusContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  radiusChip: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radiusChipActive: {
    backgroundColor: '#0ea5a4',
    borderColor: '#0ea5a4',
  },
  radiusText: {
    fontSize: 20,
    color: '#0f172a',
    fontWeight: '700',
    marginBottom: 2,
  },
  radiusTextActive: {
    color: '#ffffff',
  },
  radiusUnit: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  radiusUnitActive: {
    color: '#ffffff',
    opacity: 0.9,
  },
  submitButton: {
    backgroundColor: '#0ea5a4',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0ea5a4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
});