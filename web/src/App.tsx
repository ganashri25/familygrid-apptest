import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

type Tab = 'home' | 'members' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>FamilyGrid</Text>
        <Text style={styles.subtitle}>React Native Web Starter</Text>
      </View>

      <View style={styles.content}>
        {activeTab === 'home' && (
          <View>
            <Text style={styles.sectionTitle}>Home</Text>
            <Text style={styles.body}>Welcome to FamilyGrid. Backend API: http://localhost:8080/api/v1/health</Text>
          </View>
        )}
        {activeTab === 'members' && (
          <View>
            <Text style={styles.sectionTitle}>Members</Text>
            <Text style={styles.body}>Family member directory will live here.</Text>
          </View>
        )}
        {activeTab === 'settings' && (
          <View>
            <Text style={styles.sectionTitle}>Settings</Text>
            <Text style={styles.body}>Household and notification preferences will live here.</Text>
          </View>
        )}
      </View>

      <View style={styles.tabBar}>
        {(['home', 'members', 'settings'] as Tab[]).map((tab) => (
          <Pressable
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: '100vh' as unknown as number, backgroundColor: '#F5F7FA' },
  header: { padding: 20, backgroundColor: '#1E3A5F' },
  title: { fontSize: 24, fontWeight: '700', color: '#FFFFFF' },
  subtitle: { fontSize: 13, color: '#CBD5E1', marginTop: 4 },
  content: { flex: 1, padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: '#0F172A', marginBottom: 8 },
  body: { fontSize: 15, color: '#475569' },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#E2E8F0', backgroundColor: '#FFFFFF' },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  activeTab: { borderTopWidth: 2, borderTopColor: '#1E3A5F' },
  tabText: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  activeTabText: { color: '#1E3A5F', fontWeight: '700' },
});
