import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

type DetailParams = {
  id?: string;
  name?: string;
  email?: string;
  city?: string;
  company?: string;
  phone?: string;
  website?: string;
};

export const options = {
  title: 'Details',
  headerBackTitle: 'Back',
};

const InfoRow = ({ label, value }: { label: string; value?: string }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value && value.trim() ? value : 'Not provided'}</Text>
  </View>
);

export default function DetailsScreen() {
  const params = useLocalSearchParams<DetailParams>();
  const normalizeParam = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>{normalizeParam(params.name) ?? 'Selected Item'}</Text>
        <Text style={styles.subheading}>Details passed from the API list.</Text>

        <View style={styles.card}>
          <InfoRow label="ID" value={normalizeParam(params.id)} />
          <InfoRow label="Email" value={normalizeParam(params.email)} />
          <InfoRow label="City" value={normalizeParam(params.city)} />
          <InfoRow label="Company" value={normalizeParam(params.company)} />
          <InfoRow label="Phone" value={normalizeParam(params.phone)} />
          <InfoRow label="Website" value={normalizeParam(params.website)} />
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={() => router.back()}>
          <Text style={styles.primaryText}>Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0b132b',
  },
  container: {
    padding: 20,
    gap: 14,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#e0f2fe',
  },
  subheading: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: '#94a3b8',
    width: 90,
  },
  value: {
    color: '#e2e8f0',
    flex: 1,
    textAlign: 'right',
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: '#0ea5e9',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: {
    color: '#0b132b',
    fontWeight: '700',
    fontSize: 16,
  },
});
