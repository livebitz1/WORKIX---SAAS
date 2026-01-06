import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const RADIUS_OPTIONS = [1, 3, 5, 10];

const DUMMY_JOBS = [
  { id: '1', title: 'Mobile App UI Polish', distanceKm: 0.8, category: 'Design', urgency: 'High' },
  { id: '2', title: 'Landing Page Fixes', distanceKm: 2.4, category: 'Development', urgency: 'Medium' },
  { id: '3', title: 'Logo & Brand Assets', distanceKm: 3.1, category: 'Design', urgency: 'Low' },
  { id: '4', title: 'Short Promo Video', distanceKm: 4.6, category: 'Video', urgency: 'High' },
  { id: '5', title: 'Local SEO Audit', distanceKm: 6.2, category: 'Marketing', urgency: 'Medium' },
  { id: '6', title: 'WordPress Speed Tune', distanceKm: 9.5, category: 'Development', urgency: 'Low' },
];

function Header({ locationPlaceholder }: { locationPlaceholder: string }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>Nearby Work</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>6 Active</Text>
          </View>
        </View>
        <Text style={styles.headerSubtitle}>{locationPlaceholder}</Text>
      </View>
      <View style={styles.avatarPlaceholder} />
    </View>
  );
}

function RadiusSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={styles.radiusSection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>Search radius</Text>
        <Text style={styles.radiusValue}>{value} km</Text>
      </View>
      <FlatList
        data={RADIUS_OPTIONS}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        keyExtractor={(item) => String(item)}
        contentContainerStyle={styles.radiusList}
        renderItem={({ item }) => {
          const active = item === value;
          return (
            <TouchableOpacity
              activeOpacity={0.6}
              onPress={() => onChange(item)}
              style={[styles.chip, active && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

function JobCard({ job, onPress }: { job: (typeof DUMMY_JOBS)[0]; onPress: () => void }) {
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Design: '#ec4899',
      Development: '#3b82f6',
      Video: '#f59e0b',
      Marketing: '#10b981',
    };
    return colors[category] || '#8b5cf6';
  };

  const getUrgencyColor = (urgency: string) => {
    const colors: Record<string, string> = {
      High: '#ef4444',
      Medium: '#f59e0b',
      Low: '#10b981',
    };
    return colors[urgency] || '#6b7280';
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.categoryBadge} style={[styles.categoryBadge, { backgroundColor: getCategoryColor(job.category) + '20' }]}>
          <Text style={[styles.categoryBadgeText, { color: getCategoryColor(job.category) }]}>
            {job.category}
          </Text>
        </View>
        <View style={styles.urgencyBadge} style={[styles.urgencyBadge, { backgroundColor: getUrgencyColor(job.urgency) + '20' }]}>
          <Text style={[styles.urgencyBadgeText, { color: getUrgencyColor(job.urgency) }]}>
            {job.urgency}
          </Text>
        </View>
      </View>

      <Text style={styles.jobTitle}>{job.title}</Text>

      <View style={styles.cardFooter}>
        <View style={styles.distanceInfo}>
          <Text style={styles.distanceIcon}>📍</Text>
          <Text style={styles.jobDistance}>{job.distanceKm.toFixed(1)} km away</Text>
        </View>
        <TouchableOpacity
          style={styles.callButton}
          activeOpacity={0.8}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`Call for ${job.title}`}>
          <Text style={styles.callButtonText}>Call</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const [radius, setRadius] = useState<number>(3);

  // Filter jobs in real-time according to the selected radius
  const filteredJobs = DUMMY_JOBS.filter((job) => job.distanceKm <= radius);

  const renderItem = useCallback(
    ({ item }) => <JobCard job={item} onPress={() => {}} />,
    [],
  );

  const ListHeader = (
    <View style={styles.containerTop}>
      <Header locationPlaceholder="Downtown, San Francisco" />
      <RadiusSelector value={radius} onChange={setRadius} />

      <View style={styles.jobsHeader}>
        <Text style={styles.jobsHeaderTitle}>Available Opportunities</Text>
        <Text style={styles.jobsHeaderSubtitle}>{`Showing ${filteredJobs.length} result${filteredJobs.length === 1 ? '' : 's'} · Sorted by distance`}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={filteredJobs}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  containerTop: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#f8fafc',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    backgroundColor: '#f8fafc',
  },
  // Header Styles
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerContent: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  badge: {
    backgroundColor: '#dbeafe',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e40af',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#cbd5e1',
    marginLeft: 12,
  },
  // Radius Selector Styles
  radiusSection: {
    marginBottom: 24,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  radiusValue: {
    fontSize: 16,
    color: '#0ea5a4',
    fontWeight: '700',
  },
  radiusList: {
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    minWidth: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: '#0ea5a4',
    borderColor: '#0ea5a4',
  },
  chipText: {
    color: '#475569',
    fontWeight: '600',
    fontSize: 13,
  },
  chipTextActive: {
    color: '#ffffff',
  },
  // Jobs Header
  jobsHeader: {
    marginBottom: 4,
  },
  jobsHeaderTitle: {
    fontSize: 16,
    color: '#0f172a',
    fontWeight: '700',
    marginBottom: 4,
  },
  jobsHeaderSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  // Job Card Styles
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  urgencyBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  urgencyBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
    lineHeight: 22,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  distanceIcon: {
    fontSize: 14,
  },
  jobDistance: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  callButton: {
    backgroundColor: '#0ea5a4',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    minWidth: 70,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0ea5a4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  callButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.3,
  },
});