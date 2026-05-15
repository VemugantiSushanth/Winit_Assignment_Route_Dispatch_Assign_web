import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { TouchableOpacity, Text, View } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { useAuth } from '../../src/context/AuthContext';

export default function MainLayout() {
  const { signOut, employee } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <Stack screenOptions={{
      headerStyle: {
        backgroundColor: '#fff',
      },
      headerShadowVisible: false,
      headerTitle: '', 
      headerRight: () => (
        <TouchableOpacity onPress={handleLogout} style={{ marginRight: 8 }}>
          <LogOut size={20} color="#ef4444" />
        </TouchableOpacity>
      ),
      headerLeft: () => (
        <View style={{ marginLeft: 8 }}>
          <Text style={{ fontSize: 10, color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>User</Text>
          <Text style={{ fontSize: 12, color: '#1e293b', fontWeight: '700' }}>{employee?.full_name || 'Van Sales'}</Text>
        </View>
      )
    }}>
      <Stack.Screen name="index" options={{ title: '' }} />
    </Stack>
  );
}
