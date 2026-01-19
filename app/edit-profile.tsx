import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

type Profile = {
  name: string;
  city: string;
};

const PROFILE_STORAGE_KEY = 'profile';

export const options = {
  title: 'Edit Profile',
  headerBackTitle: 'Home',
};

export default function EditProfileScreen() {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (stored) {
        const parsed: Profile = JSON.parse(stored);
        setName(parsed.name);
        setCity(parsed.city);
      } else {
        setName('');
        setCity('');
      }
    } catch {
      setMessage('Could not load saved profile.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile]),
  );

  const saveChanges = async () => {
    const trimmedName = name.trim();
    const trimmedCity = city.trim();

    if (!trimmedName || !trimmedCity) {
      setMessage('Please enter both a name and a city.');
      return;
    }

    try {
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ name: trimmedName, city: trimmedCity }));
      setMessage('Profile updated.');
      router.replace('/');
    } catch {
      setMessage('Could not save profile.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0b132b' }} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={60}>
        <View style={styles.container}>
          <Text style={styles.heading}>Edit Profile</Text>
          <Text style={styles.subheading}>Update your saved name and city.</Text>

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

            {message ? <Text style={styles.message}>{message}</Text> : null}

            <TouchableOpacity style={styles.primaryButton} onPress={saveChanges}>
              <Text style={styles.primaryText}>Save Changes</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={() => router.back()}>
              <Text style={styles.secondaryText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#e0f2fe',
  },
  subheading: {
    color: '#cbd5e1',
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  label: {
    color: '#94a3b8',
    fontSize: 14,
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
  message: {
    color: '#38bdf8',
  },
  primaryButton: {
    marginTop: 4,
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
