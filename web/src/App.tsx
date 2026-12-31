import { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { authApi, AuthUser } from './api';
import AuthScreen from './AuthScreen';
import { colors, fonts, radius, spacing } from './theme';

type Tab = 'home' | 'members' | 'tasks' | 'settings';

const INITIAL_MEMBERS = [
  { name: 'Alex Rivera', role: 'Admin', status: 'Active' },
  { name: 'Maya Rivera', role: 'Member', status: 'Active' },
];

const INITIAL_TASKS = [
  { title: 'Grocery run', owner: 'Alex Rivera', due: 'Today', priority: 'High' },
  { title: 'Pay electricity bill', owner: 'Maya Rivera', due: 'Tomorrow', priority: 'Normal' },
];

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authBanner, setAuthBanner] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [familyName, setFamilyName] = useState('Sample Family');
  const [newTask, setNewTask] = useState('');
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newMember, setNewMember] = useState('');
  const [members, setMembers] = useState(INITIAL_MEMBERS);

  useEffect(() => {
    const token = localStorage.getItem('familygrid_jwt');
    if (!token) return;
    authApi
      .me()
      .then((u) => setUser(u))
      .catch(() => localStorage.removeItem('familygrid_jwt'));
  }, []);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session even if backend is unreachable
    }
    localStorage.removeItem('familygrid_jwt');
    setUser(null);
    setAuthBanner(null);
  };

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={(u, _token, message) => {
          setUser(u);
          setAuthBanner(message);
        }}
      />
    );
  }

  const addTask = () => {
    const trimmed = newTask.trim();
    if (!trimmed) return;
    setTasks([{ title: trimmed, owner: members[0]?.name ?? 'Unassigned', due: 'Soon', priority: 'Normal' }, ...tasks]);
    setNewTask('');
  };

  const addMember = () => {
    const trimmed = newMember.trim();
    if (!trimmed) return;
    setMembers([...members, { name: trimmed, role: 'Member', status: 'Invited' }]);
    setNewMember('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
        <View>
          <Text style={styles.brand}>FamilyGrid</Text>
          <Text style={styles.subtitle}>{user.fullName} · {familyName}</Text>
        </View>
        <Pressable style={styles.secondaryButton} onPress={handleLogout}>
          <Text style={styles.secondaryButtonText}>Logout</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {authBanner && (
          <View style={[styles.badge, { marginBottom: spacing.md, alignSelf: 'flex-start' }]}>
            <Text style={styles.badgeText}>{authBanner}</Text>
          </View>
        )}
        {activeTab === 'home' && (
          <View style={styles.stack}>
            <View style={styles.heroCard}>
              <Text style={styles.heroTitle}>Welcome home</Text>
              <Text style={styles.heroBody}>
                Coordinate tasks, members, and schedules in one shared space.
              </Text>
              <View style={styles.row}>
                <Pressable style={styles.primaryButton} onPress={() => setActiveTab('tasks')}>
                  <Text style={styles.primaryButtonText}>View Tasks</Text>
                </Pressable>
                <Pressable style={styles.secondaryButton} onPress={() => setActiveTab('members')}>
                  <Text style={styles.secondaryButtonText}>Manage Members</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.statRow}>
              <View style={[styles.statCard, { borderTopColor: colors.teal }]}>
                <Text style={styles.statValue}>{members.length}</Text>
                <Text style={styles.statLabel}>Members</Text>
              </View>
              <View style={[styles.statCard, { borderTopColor: colors.coral }]}>
                <Text style={styles.statValue}>{tasks.length}</Text>
                <Text style={styles.statLabel}>Open Tasks</Text>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'members' && (
          <View style={styles.stack}>
            <Text style={styles.sectionTitle}>Family Members</Text>
            <View style={styles.card}>
              <Text style={styles.label}>Add Member</Text>
              <TextInput
                style={styles.input}
                value={newMember}
                onChangeText={setNewMember}
                placeholder="Full name"
                placeholderTextColor={colors.mutedText}
              />
              <Pressable style={styles.primaryButton} onPress={addMember}>
                <Text style={styles.primaryButtonText}>Invite Member</Text>
              </Pressable>
            </View>

            {members.map((m, idx) => (
              <View key={`${m.name}-${idx}`} style={styles.listCard}>
                <View>
                  <Text style={styles.itemTitle}>{m.name}</Text>
                  <Text style={styles.itemSubtitle}>{m.role}</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{m.status}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'tasks' && (
          <View style={styles.stack}>
            <Text style={styles.sectionTitle}>Shared Tasks</Text>
            <View style={styles.card}>
              <Text style={styles.label}>New Task</Text>
              <TextInput
                style={styles.input}
                value={newTask}
                onChangeText={setNewTask}
                placeholder="e.g. Pick up prescriptions"
                placeholderTextColor={colors.mutedText}
              />
              <Pressable style={styles.primaryButton} onPress={addTask}>
                <Text style={styles.primaryButtonText}>Add Task</Text>
              </Pressable>
            </View>

            {tasks.map((t, idx) => (
              <View key={`${t.title}-${idx}`} style={styles.listCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{t.title}</Text>
                  <Text style={styles.itemSubtitle}>
                    {t.owner} · Due {t.due}
                  </Text>
                </View>
                <View
                  style={[
                    styles.badge,
                    t.priority === 'High' && { backgroundColor: colors.coral },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      t.priority === 'High' && { color: colors.white },
                    ]}
                  >
                    {t.priority}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'settings' && (
          <View style={styles.stack}>
            <Text style={styles.sectionTitle}>Household Settings</Text>
            <View style={styles.card}>
              <Text style={styles.label}>Family Name</Text>
              <TextInput
                style={styles.input}
                value={familyName}
                onChangeText={setFamilyName}
                placeholder="Enter family name"
                placeholderTextColor={colors.mutedText}
              />
              <Text style={styles.helperText}>
                Backend API: http://localhost:8080/api/v1/health
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(['home', 'members', 'tasks', 'settings'] as Tab[]).map((tab) => {
          const active = activeTab === tab;
          return (
            <Pressable
              key={tab}
              style={[styles.tab, active && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, active && styles.activeTabText]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: '100vh' as unknown as number,
    backgroundColor: colors.cream,
  },
  header: {
    backgroundColor: colors.deepNavy,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  brand: {
    fontFamily: fonts.family,
    fontSize: 24,
    fontWeight: fonts.semiBold,
    color: colors.cream,
  },
  subtitle: {
    fontFamily: fonts.family,
    fontSize: 13,
    color: colors.mint,
    marginTop: 2,
    fontWeight: fonts.medium,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.lg * 2,
  },
  stack: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.family,
    fontSize: 22,
    fontWeight: fonts.semiBold,
    color: colors.deepNavy,
  },
  heroCard: {
    backgroundColor: colors.deepNavy,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  heroTitle: {
    fontFamily: fonts.family,
    fontSize: 22,
    fontWeight: fonts.semiBold,
    color: colors.cream,
  },
  heroBody: {
    fontFamily: fonts.family,
    fontSize: 15,
    fontWeight: fonts.regular,
    color: colors.cream,
    opacity: 0.92,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopWidth: 4,
    padding: spacing.md,
  },
  statValue: {
    fontFamily: fonts.family,
    fontSize: 28,
    fontWeight: fonts.semiBold,
    color: colors.deepNavy,
  },
  statLabel: {
    fontFamily: fonts.family,
    fontSize: 14,
    color: colors.mutedText,
    fontWeight: fonts.medium,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  listCard: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.family,
    fontSize: 14,
    fontWeight: fonts.semiBold,
    color: colors.deepNavy,
  },
  input: {
    fontFamily: fonts.family,
    fontWeight: fonts.regular,
    backgroundColor: colors.cream,
    borderWidth: 1.5,
    borderColor: colors.deepNavy,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.deepNavy,
  },
  helperText: {
    fontFamily: fonts.family,
    fontWeight: fonts.regular,
    fontSize: 13,
    color: colors.mutedText,
  },
  primaryButton: {
    backgroundColor: colors.teal,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontFamily: fonts.family,
    color: colors.white,
    fontSize: 15,
    fontWeight: fonts.semiBold,
  },
  secondaryButton: {
    backgroundColor: colors.mint,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontFamily: fonts.family,
    color: colors.deepNavy,
    fontSize: 15,
    fontWeight: fonts.semiBold,
  },
  itemTitle: {
    fontFamily: fonts.family,
    fontSize: 16,
    fontWeight: fonts.semiBold,
    color: colors.deepNavy,
  },
  itemSubtitle: {
    fontFamily: fonts.family,
    fontWeight: fonts.regular,
    fontSize: 13,
    color: colors.mutedText,
    marginTop: 2,
  },
  badge: {
    backgroundColor: colors.mint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: fonts.family,
    color: colors.deepNavy,
    fontSize: 12,
    fontWeight: fonts.medium,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.deepNavy,
    borderTopWidth: 1,
    borderTopColor: colors.teal,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderTopWidth: 3,
    borderTopColor: 'transparent',
  },
  activeTab: {
    borderTopColor: colors.mint,
  },
  tabText: {
    fontFamily: fonts.family,
    fontSize: 13,
    fontWeight: fonts.medium,
    color: colors.cream,
  },
  activeTabText: {
    fontFamily: fonts.family,
    color: colors.mint,
    fontWeight: fonts.semiBold,
  },
});
