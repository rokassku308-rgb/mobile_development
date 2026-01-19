import { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

type Profile = {
  name: string;
  city: string;
};

type LastViewed = {
  id: string;
  name: string;
  email?: string;
};

const PROFILE_STORAGE_KEY = 'profile';
const LAST_ITEM_STORAGE_KEY = 'last-viewed-item';

export default function HomeScreen() {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [savedProfile, setSavedProfile] = useState<Profile | null>(null);
  const [lastViewed, setLastViewed] = useState<LastViewed | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    void loadData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, []),
  );

  const loadData = useCallback(async () => {
    await Promise.all([loadProfile(), loadLastViewed()]);
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (stored) {
        const parsed: Profile = JSON.parse(stored);
        setSavedProfile(parsed);
        setName(parsed.name);
        setCity(parsed.city);
        setStatusMessage(null);
      } else {
        setSavedProfile(null);
      }
    } catch (error) {
      setStatusMessage('Could not load saved profile.');
    }
  }, []);

  const loadLastViewed = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(LAST_ITEM_STORAGE_KEY);
      if (stored) {
        setLastViewed(JSON.parse(stored) as LastViewed);
      } else {
        setLastViewed(null);
      }
    } catch {
      setLastViewed(null);
    }
  }, []);

  const saveProfile = async () => {
    const trimmedName = name.trim();
    const trimmedCity = city.trim();

    if (!trimmedName || !trimmedCity) {
      setStatusMessage('Please enter both a name and a city.');
      return;
    }

    const profileToSave: Profile = { name: trimmedName, city: trimmedCity };

    try {
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileToSave));
      setSavedProfile(profileToSave);
      setStatusMessage('Profile saved.');
    } catch (error) {
      setStatusMessage('Failed to save profile. Try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={60}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <Text style={styles.heading}>Mini Mobile App</Text>
            <Text style={styles.subheading}>Save your profile and explore users from the API list.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor="#94a3b8"
              value={name}
              onChangeText={setName}
            />
            <Text style={styles.label}>City</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your city"
              placeholderTextColor="#94a3b8"
              value={city}
              onChangeText={setCity}
            />

            <TouchableOpacity style={styles.primaryButton} onPress={saveProfile}>
              <Text style={styles.primaryButtonText}>Save Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push('/edit-profile')}>
              <Text style={styles.secondaryButtonText}>Edit Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push('/profile')}>
              <Text style={styles.secondaryButtonText}>Open Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push('/api-list')}>
              <Text style={styles.secondaryButtonText}>Open API List</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>Saved profile</Text>
            {savedProfile ? (
              <View style={styles.savedRow}>
                <Text style={styles.savedLabel}>Name</Text>
                <Text style={styles.savedValue}>{savedProfile.name}</Text>
              </View>
            ) : (
              <Text style={styles.empty}>No profile saved.</Text>
            )}
            {savedProfile ? (
              <View style={styles.savedRow}>
                <Text style={styles.savedLabel}>City</Text>
                <Text style={styles.savedValue}>{savedProfile.city}</Text>
              </View>
            ) : null}

            {statusMessage ? <Text style={styles.statusMessage}>{statusMessage}</Text> : null}
          </View>

          <View style={[styles.statusCard, { marginBottom: 24 }]}>
            <Text style={styles.statusTitle}>Last viewed API item</Text>
            {lastViewed ? (
              <>
                <View style={styles.savedRow}>
                  <Text style={styles.savedLabel}>Name</Text>
                  <Text style={styles.savedValue}>{lastViewed.name}</Text>
                </View>
                <View style={styles.savedRow}>
                  <Text style={styles.savedLabel}>Email</Text>
                  <Text style={styles.savedValue}>{lastViewed.email ?? 'Unknown'}</Text>
                </View>
              </>
            ) : (
              <Text style={styles.empty}>No item viewed yet.</Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0b132b',
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    backgroundColor: '#0b132b',
    gap: 16,
  },
  hero: {
    marginTop: 4,
    marginBottom: 8,
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: '#e0f2fe',
  },
  subheading: {
    marginTop: 6,
    fontSize: 15,
    color: '#cbd5e1',
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  label: {
    fontSize: 14,
    color: '#94a3b8',
  },
  input: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#f8fafc',
    borderWidth: 1,
    borderColor: '#0ea5e9',
  },
  primaryButton: {
    marginTop: 10,
    backgroundColor: '#0ea5e9',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#0b132b',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButton: {
    marginTop: 8,
    backgroundColor: '#1f2937',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  secondaryButtonText: {
    color: '#e2e8f0',
    fontWeight: '600',
    fontSize: 15,
  },
  statusCard: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#111827',
    borderRadius: 16,
    borderColor: '#1f2937',
    borderWidth: 1,
    gap: 8,
  },
  statusTitle: {
    color: '#cbd5e1',
    fontWeight: '700',
    fontSize: 15,
  },
  savedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  savedLabel: {
    color: '#94a3b8',
  },
  savedValue: {
    color: '#e2e8f0',
    fontWeight: '600',
  },
  empty: {
    color: '#64748b',
  },
  statusMessage: {
    marginTop: 6,
    color: '#38bdf8',
  },
});
