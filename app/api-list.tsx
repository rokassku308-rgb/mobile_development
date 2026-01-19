import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

type User = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  website?: string;
  company?: { name?: string };
  address?: { city?: string };
};

const API_URL = 'https://jsonplaceholder.typicode.com/users';
const LAST_ITEM_STORAGE_KEY = 'last-viewed-item';

export const options = {
  title: 'API List',
  headerBackTitle: 'Home',
};

export default function ApiListScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = useCallback(async (showSpinner = true) => {
    if (showSpinner) {
      setLoading(true);
    }
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('Request failed');
      }
      const data = (await response.json()) as User[];
      setUsers(data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      if (showSpinner) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchUsers(false);
    setRefreshing(false);
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    if (!query.trim()) {
      return users;
    }
    const term = query.toLowerCase();
    return users.filter(
      (user) => user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term),
    );
  }, [query, users]);

  const renderItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={styles.listItem}
      onPress={async () => {
        await AsyncStorage.setItem(
          LAST_ITEM_STORAGE_KEY,
          JSON.stringify({ id: String(item.id), name: item.name, email: item.email }),
        );
        router.push({
          pathname: '/details',
          params: {
            id: String(item.id),
            name: item.name,
            email: item.email,
            city: item.address?.city ?? '',
            company: item.company?.name ?? '',
            phone: item.phone ?? '',
            website: item.website ?? '',
          },
        });
      }}>
      <Text style={styles.itemTitle}>{item.name}</Text>
      <Text style={styles.itemSubtitle}>{item.email}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <Text style={styles.heading}>API Users</Text>
        <Text style={styles.subheading}>Data fetched from jsonplaceholder.typicode.com/users</Text>

        <TextInput
          style={styles.search}
          placeholder="Search by name or email"
          placeholderTextColor="#94a3b8"
          value={query}
          onChangeText={setQuery}
        />

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#0ea5e9" />
            <Text style={styles.loadingText}>Loading users...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={() => fetchUsers()}>
              <Text style={styles.primaryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredUsers}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0ea5e9" />}
            ListEmptyComponent={<Text style={styles.empty}>No results found.</Text>}
            contentContainerStyle={filteredUsers.length === 0 ? styles.listEmpty : undefined}
          />
        )}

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
    gap: 12,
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
  search: {
    marginTop: 8,
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#e2e8f0',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#cbd5e1',
  },
  errorText: {
    color: '#fca5a5',
    fontWeight: '600',
  },
  listItem: {
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  itemTitle: {
    color: '#e2e8f0',
    fontWeight: '700',
    fontSize: 16,
  },
  itemSubtitle: {
    color: '#94a3b8',
    marginTop: 4,
  },
  separator: {
    height: 12,
  },
  listEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    color: '#64748b',
  },
  primaryButton: {
    backgroundColor: '#0ea5e9',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: {
    color: '#0b132b',
    fontWeight: '700',
    fontSize: 15,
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
  secondaryText: {
    color: '#e2e8f0',
    fontWeight: '600',
    fontSize: 15,
  },
});
