import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radius, spacing } from './theme';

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
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [familyName, setFamilyName] = useState('Sample Family');
  const [newTask, setNewTask] = useState('');
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newMember, setNewMember] = useState('');
  const [members, setMembers] = useState(INITIAL_MEMBERS);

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
      <View style={styles.header}>
        <Text style={styles.brand}>FamilyGrid</Text>
        <Text style={styles.subtitle}>{familyName}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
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
    fontSize: 24,
    fontWeight: '700',
    color: colors.cream,
  },
  subtitle: {
    fontSize: 13,
    color: colors.mint,
    marginTop: 2,
    fontWeight: '600',
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.lg * 2,
  },
  stack: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.deepNavy,
  },
  heroCard: {
    backgroundColor: colors.deepNavy,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.cream,
  },
  heroBody: {
    fontSize: 15,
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
    fontSize: 28,
    fontWeight: '700',
    color: colors.deepNavy,
  },
  statLabel: {
    fontSize: 14,
    color: colors.mutedText,
    fontWeight: '600',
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
    fontSize: 14,
    fontWeight: '700',
    color: colors.deepNavy,
  },
  input: {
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
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: colors.mint,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.deepNavy,
    fontSize: 15,
    fontWeight: '700',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.deepNavy,
  },
  itemSubtitle: {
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
    color: colors.deepNavy,
    fontSize: 12,
    fontWeight: '700',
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
    fontSize: 13,
    fontWeight: '600',
    color: colors.cream,
  },
  activeTabText: {
    color: colors.mint,
    fontWeight: '700',
  },
});
