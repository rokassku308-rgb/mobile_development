import { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Profile = {
  name: string;
  city: string;
};

const PROFILE_STORAGE_KEY = 'profile';

export const options = {
  title: 'Profile',
  headerBackTitle: 'Home',
};

export default function ProfileScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (stored) {
        const parsed: Profile = JSON.parse(stored);
        setProfile(parsed);
        setMessage(null);
      } else {
        setProfile(null);
        setMessage('No profile saved yet.');
      }
    } catch (error) {
      setMessage('Could not load saved data.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile]),
  );

  const clearProfile = async () => {
    try {
      await AsyncStorage.removeItem(PROFILE_STORAGE_KEY);
      setProfile(null);
      setMessage('Profile cleared.');
    } catch (error) {
      setMessage('Unable to clear profile.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>Data is loaded from AsyncStorage each time this screen opens.</Text>

        <View style={styles.card}>
          {profile ? (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Name</Text>
                <Text style={styles.value}>{profile.name}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>City</Text>
                <Text style={styles.value}>{profile.city}</Text>
              </View>
            </>
          ) : (
            <Text style={styles.empty}>No profile saved.</Text>
          )}

          {message ? <Text style={styles.message}>{message}</Text> : null}
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={clearProfile}>
          <Text style={styles.primaryText}>Clear Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={() => router.replace('/')}>
          <Text style={styles.secondaryText}>Back Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0b132b',
  },
  container: {
    flex: 1,
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#e0f2fe',
  },
  subtitle: {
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
  },
  value: {
    color: '#e2e8f0',
    fontWeight: '600',
  },
  empty: {
    color: '#64748b',
  },
  message: {
    marginTop: 4,
    color: '#38bdf8',
  },
  primaryButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: {
    color: '#0b132b',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: '#1f2937',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  secondaryText: {
    color: '#e2e8f0',
    fontWeight: '600',
    fontSize: 15,
  },
});
