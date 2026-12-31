import { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { authApi, AuthUser, Brand, FamilyMember, fgApi, Measurement, Note, Purchase, Size } from './api';
import AuthScreen from './AuthScreen';
import WelcomeScreen from './WelcomeScreen';
import { colors, fonts, radius, spacing } from './theme';

type Tab = 'home' | 'members' | 'sizes' | 'brands' | 'measurements' | 'purchases' | 'notes' | 'profile' | 'settings';
const TABS: { key: Tab; label: string }[] = [
  { key: 'home', label: 'Overview' },
  { key: 'members', label: 'Members' },
  { key: 'sizes', label: 'Sizes' },
  { key: 'brands', label: 'Brands' },
  { key: 'measurements', label: 'Measurements' },
  { key: 'purchases', label: 'Purchases' },
  { key: 'notes', label: 'Notes' },
  { key: 'profile', label: 'Profile' },
  { key: 'settings', label: 'Settings' },
];

export default function App() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authRoute, setAuthRoute] = useState<'welcome' | 'login' | 'signup'>('welcome');
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchFilter, setSearchFilter] = useState<'all' | 'members' | 'brands' | 'sizes' | 'purchases'>('all');
  const [banner, setBanner] = useState<{ text: string; isError: boolean } | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  const [memberName, setMemberName] = useState('');
  const [memberRelation, setMemberRelation] = useState('');
  const [memberDob, setMemberDob] = useState('');
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [measureMemberId, setMeasureMemberId] = useState('');
  const [measureCategory, setMeasureCategory] = useState('');
  const [measureValue, setMeasureValue] = useState('');
  const [measureUnit, setMeasureUnit] = useState('cm');
  const [editingMeasureId, setEditingMeasureId] = useState<string | null>(null);
  const [sizeMemberId, setSizeMemberId] = useState('');
  const [sizeBrandId, setSizeBrandId] = useState<string>('');
  const [sizeItemType, setSizeItemType] = useState('');
  const [sizeLabel, setSizeLabel] = useState('');
  const [sizeFit, setSizeFit] = useState('just_right');
  const [editingSizeId, setEditingSizeId] = useState<string | null>(null);
  const [brandName, setBrandName] = useState('');
  const [brandCategory, setBrandCategory] = useState('');
  const [brandWebsite, setBrandWebsite] = useState('');
  const [brandSearch, setBrandSearch] = useState('');
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [purchaseMemberId, setPurchaseMemberId] = useState('');
  const [purchaseBrandId, setPurchaseBrandId] = useState('');
  const [purchaseSizeId, setPurchaseSizeId] = useState('');
  const [purchaseItemName, setPurchaseItemName] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [purchaseCurrency, setPurchaseCurrency] = useState('USD');
  const [purchaseStore, setPurchaseStore] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [editingPurchaseId, setEditingPurchaseId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteMemberId, setNoteMemberId] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newAccountPassword, setNewAccountPassword] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem('familygrid_notifications') !== 'false');
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => (localStorage.getItem('familygrid_theme') === 'dark' ? 'dark' : 'light'));

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [m, sz, b, ms, p, n] = await Promise.all([
        fgApi.getMembers(),
        fgApi.getSizes(),
        fgApi.getBrands(),
        fgApi.getMeasurements(),
        fgApi.getPurchases(),
        fgApi.getNotes(),
      ]);
      setMembers(m);
      setSizes(sz);
      setBrands(b);
      setMeasurements(ms);
      setPurchases(p);
      setNotes(n);
      setBanner(null);
    } catch (e) {
      setBanner({
        text: e instanceof Error ? `Backend error: ${e.message}` : 'Unable to load data from backend.',
        isError: true,
      });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('familygrid_jwt');
    if (!token) return;
    authApi
      .me()
      .then((u) => {
        setUser(u);
        setProfileName(u.fullName);
        setProfileEmail(u.email);
        loadAll();
      })
      .catch(() => localStorage.removeItem('familygrid_jwt'));
  }, [loadAll]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session even if backend is unreachable.
    }
    localStorage.removeItem('familygrid_jwt');
    setUser(null);
    setBanner(null);
  };

  const handleSaveMember = async () => {
    if (!user || !memberName.trim() || !memberRelation.trim()) {
      setBanner({ text: 'Please enter both name and relationship.', isError: true });
      return;
    }
    const dob = memberDob.trim() || null;
    if (dob && !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      setBanner({ text: 'Date of birth must use YYYY-MM-DD format.', isError: true });
      return;
    }
    try {
      if (editingMemberId) {
        const updated = await fgApi.updateMember(editingMemberId, {
          fullName: memberName.trim(),
          relationship: memberRelation.trim(),
          dateOfBirth: dob,
        });
        setMembers((prev) => prev.map((m) => (m.id === editingMemberId ? updated : m)));
        setEditingMemberId(null);
        setBanner({ text: 'Family member updated.', isError: false });
      } else {
        const created = await fgApi.createMember({
          ownerUserId: user.id,
          fullName: memberName.trim(),
          relationship: memberRelation.trim(),
          dateOfBirth: dob,
        });
        setMembers((prev) => [...prev, created]);
        setBanner({ text: 'Family member added.', isError: false });
      }
      setMemberName('');
      setMemberRelation('');
      setMemberDob('');
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to save member.', isError: true });
    }
  };

  const handleEditMember = (m: FamilyMember) => {
    setEditingMemberId(m.id);
    setMemberName(m.fullName);
    setMemberRelation(m.relationship);
    setMemberDob(m.dateOfBirth ?? '');
  };

  const handleDeleteMember = async (m: FamilyMember) => {
    const confirmed = window.confirm(`Delete family member "${m.fullName}"? This cannot be undone.`);
    if (!confirmed) return;
    try {
      await fgApi.deleteMember(m.id);
      setMembers((prev) => prev.filter((item) => item.id !== m.id));
      if (editingMemberId === m.id) {
        setEditingMemberId(null);
        setMemberName('');
        setMemberRelation('');
      }
      setBanner({ text: `"${m.fullName}" removed.`, isError: false });
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to delete member.', isError: true });
    }
  };

  const handleSaveMeasurement = async () => {
    const memberId = measureMemberId || members[0]?.id || '';
    const numeric = Number(measureValue);
    if (!editingMeasureId && !memberId) {
      setBanner({ text: 'Add a family member before saving measurements.', isError: true });
      return;
    }
    if (!measureCategory.trim() || !Number.isFinite(numeric) || numeric <= 0) {
      setBanner({ text: 'Enter a valid measurement category and positive value.', isError: true });
      return;
    }
    try {
      if (editingMeasureId) {
        const updated = await fgApi.updateMeasurement(editingMeasureId, {
          category: measureCategory.trim(),
          value: numeric,
          unit: measureUnit,
        });
        setMeasurements((prev) => prev.map((m) => (m.id === editingMeasureId ? updated : m)));
        setEditingMeasureId(null);
        setBanner({ text: 'Measurement updated.', isError: false });
      } else {
        const created = await fgApi.createMeasurement({
          familyMemberId: memberId,
          category: measureCategory.trim(),
          value: numeric,
          unit: measureUnit,
        });
        setMeasurements((prev) => [...prev, created]);
        setBanner({ text: 'Measurement added.', isError: false });
      }
      setMeasureCategory('');
      setMeasureValue('');
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to save measurement.', isError: true });
    }
  };

  const handleDeleteMeasurement = async (m: Measurement) => {
    if (!window.confirm(`Delete "${m.category}" (${m.value} ${m.unit})?`)) return;
    try {
      await fgApi.deleteMeasurement(m.id);
      setMeasurements((prev) => prev.filter((item) => item.id !== m.id));
      if (editingMeasureId === m.id) {
        setEditingMeasureId(null);
        setMeasureCategory('');
        setMeasureValue('');
      }
      setBanner({ text: 'Measurement deleted.', isError: false });
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to delete measurement.', isError: true });
    }
  };

  const handleSaveSize = async () => {
    const memberId = sizeMemberId || members[0]?.id || '';
    if (!editingSizeId && !memberId) {
      setBanner({ text: 'Add a family member before saving sizes.', isError: true });
      return;
    }
    if (!sizeItemType.trim() || !sizeLabel.trim()) {
      setBanner({ text: 'Enter both item type and size label.', isError: true });
      return;
    }
    try {
      const brandId = sizeBrandId || null;
      if (editingSizeId) {
        const updated = await fgApi.updateSize(editingSizeId, {
          brandId,
          itemType: sizeItemType.trim(),
          sizeLabel: sizeLabel.trim(),
          fitFeedback: sizeFit,
        });
        setSizes((prev) => prev.map((s) => (s.id === editingSizeId ? updated : s)));
        setEditingSizeId(null);
        setBanner({ text: 'Size updated.', isError: false });
      } else {
        const created = await fgApi.createSize({
          familyMemberId: memberId,
          brandId,
          itemType: sizeItemType.trim(),
          sizeLabel: sizeLabel.trim(),
          fitFeedback: sizeFit,
        });
        setSizes((prev) => [...prev, created]);
        setBanner({ text: 'Size added.', isError: false });
      }
      setSizeItemType('');
      setSizeLabel('');
      setSizeBrandId('');
      setSizeFit('just_right');
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to save size.', isError: true });
    }
  };

  const handleDeleteSize = async (s: Size) => {
    if (!window.confirm(`Delete size "${s.itemType} (${s.sizeLabel})"?`)) return;
    try {
      await fgApi.deleteSize(s.id);
      setSizes((prev) => prev.filter((item) => item.id !== s.id));
      if (editingSizeId === s.id) {
        setEditingSizeId(null);
        setSizeItemType('');
        setSizeLabel('');
      }
      setBanner({ text: 'Size deleted.', isError: false });
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to delete size.', isError: true });
    }
  };

  const handleSaveBrand = async () => {
    if (!brandName.trim()) {
      setBanner({ text: 'Brand name is required.', isError: true });
      return;
    }
    try {
      const payload = {
        name: brandName.trim(),
        category: brandCategory.trim() || undefined,
        websiteUrl: brandWebsite.trim() || undefined,
      };
      if (editingBrandId) {
        const updated = await fgApi.updateBrand(editingBrandId, payload);
        setBrands((prev) => prev.map((b) => (b.id === editingBrandId ? updated : b)));
        setEditingBrandId(null);
        setBanner({ text: 'Brand updated.', isError: false });
      } else {
        const created = await fgApi.createBrand(payload);
        setBrands((prev) => [...prev, created]);
        setBanner({ text: 'Brand added.', isError: false });
      }
      setBrandName('');
      setBrandCategory('');
      setBrandWebsite('');
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to save brand.', isError: true });
    }
  };

  const handleDeleteBrand = async (b: Brand) => {
    if (!window.confirm(`Permanently delete brand "${b.name}"?`)) return;
    try {
      await fgApi.deleteBrand(b.id);
      setBrands((prev) => prev.filter((item) => item.id !== b.id));
      if (editingBrandId === b.id) {
        setEditingBrandId(null);
        setBrandName('');
        setBrandCategory('');
        setBrandWebsite('');
      }
      setBanner({ text: `Brand "${b.name}" deleted.`, isError: false });
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to delete brand.', isError: true });
    }
  };

  const handleSavePurchase = async () => {
    const memberId = purchaseMemberId || members[0]?.id || '';
    const numericPrice = Number(purchasePrice);
    if (!editingPurchaseId && !memberId) {
      setBanner({ text: 'Add a family member before recording purchases.', isError: true });
      return;
    }
    if (!purchaseItemName.trim() || !Number.isFinite(numericPrice) || numericPrice < 0) {
      setBanner({ text: 'Enter a valid product name and non-negative price.', isError: true });
      return;
    }
    const dateValue = purchaseDate.trim() || undefined;
    if (dateValue && !/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
      setBanner({ text: 'Purchase date must use YYYY-MM-DD format.', isError: true });
      return;
    }
    try {
      const common = {
        brandId: purchaseBrandId || null,
        sizeId: purchaseSizeId || null,
        itemName: purchaseItemName.trim(),
        price: numericPrice,
        currency: (purchaseCurrency.trim() || 'USD').toUpperCase().slice(0, 3),
        storeName: purchaseStore.trim() || null,
        purchasedAt: dateValue,
      };
      if (editingPurchaseId) {
        const updated = await fgApi.updatePurchase(editingPurchaseId, common);
        setPurchases((prev) => prev.map((p) => (p.id === editingPurchaseId ? updated : p)));
        setEditingPurchaseId(null);
        setBanner({ text: 'Purchase updated.', isError: false });
      } else {
        const created = await fgApi.createPurchase({ familyMemberId: memberId, ...common });
        setPurchases((prev) => [created, ...prev]);
        setBanner({ text: 'Purchase recorded.', isError: false });
      }
      setPurchaseItemName('');
      setPurchasePrice('');
      setPurchaseStore('');
      setPurchaseDate('');
      setPurchaseBrandId('');
      setPurchaseSizeId('');
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to save purchase.', isError: true });
    }
  };

  const handleDeletePurchase = async (p: Purchase) => {
    if (!window.confirm(`Delete purchase "${p.itemName}"?`)) return;
    try {
      await fgApi.deletePurchase(p.id);
      setPurchases((prev) => prev.filter((item) => item.id !== p.id));
      if (editingPurchaseId === p.id) {
        setEditingPurchaseId(null);
        setPurchaseItemName('');
        setPurchasePrice('');
        setPurchaseStore('');
        setPurchaseDate('');
      }
      setBanner({ text: 'Purchase deleted.', isError: false });
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to delete purchase.', isError: true });
    }
  };

  const handleSaveNote = async () => {
    if (!user || !noteTitle.trim() || !noteBody.trim()) {
      setBanner({ text: 'Please enter both note title and body.', isError: true });
      return;
    }
    try {
      const familyMemberId = noteMemberId || null;
      if (editingNoteId) {
        await fgApi.updateNote(editingNoteId, { familyMemberId, title: noteTitle.trim(), body: noteBody.trim() });
        setEditingNoteId(null);
        setBanner({ text: 'Note updated.', isError: false });
      } else {
        await fgApi.createNote({ authorUserId: user.id, familyMemberId, title: noteTitle.trim(), body: noteBody.trim() });
        setBanner({ text: 'Note saved.', isError: false });
      }
      setNoteTitle('');
      setNoteBody('');
      setNoteMemberId('');
      await loadAll();
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to save note.', isError: true });
    }
  };

  const handleDeleteNote = async (n: Note) => {
    if (!window.confirm(`Delete note "${n.title}"?`)) return;
    try {
      await fgApi.deleteNote(n.id);
      if (editingNoteId === n.id) {
        setEditingNoteId(null);
        setNoteTitle('');
        setNoteBody('');
        setNoteMemberId('');
      }
      await loadAll();
      setBanner({ text: 'Note deleted.', isError: false });
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to delete note.', isError: true });
    }
  };

  const handleUpdateProfile = async () => {
    if (!profileName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileEmail.trim())) {
      setBanner({ text: 'Please enter a valid name and email address.', isError: true });
      return;
    }
    try {
      const updated = await authApi.updateProfile(profileName.trim(), profileEmail.trim());
      setUser(updated);
      setProfileName(updated.fullName);
      setProfileEmail(updated.email);
      setBanner({ text: 'Profile updated successfully.', isError: false });
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to update profile.', isError: true });
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || newAccountPassword.length < 8) {
      setBanner({ text: 'Enter your current password and a new password (min 8 chars).', isError: true });
      return;
    }
    try {
      const res = await authApi.changePassword(currentPassword, newAccountPassword);
      setCurrentPassword('');
      setNewAccountPassword('');
      setBanner({ text: res.message, isError: false });
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to change password.', isError: true });
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Permanently delete your account and ALL associated family members, measurements, sizes, purchases, and notes? This cannot be undone.'
    );
    if (!confirmed) return;
    try {
      await authApi.deleteAccount();
      localStorage.removeItem('familygrid_jwt');
      setUser(null);
      setMembers([]);
      setSizes([]);
      setBrands([]);
      setMeasurements([]);
      setPurchases([]);
      setNotes([]);
      setAuthRoute('welcome');
      setBanner(null);
    } catch (e) {
      setBanner({ text: e instanceof Error ? e.message : 'Failed to delete account.', isError: true });
    }
  };

  if (!user) {
    if (authRoute === 'welcome') {
      return (
        <WelcomeScreen
          onGetStarted={() => setAuthRoute('signup')}
          onLogin={() => setAuthRoute('login')}
        />
      );
    }
    return (
      <AuthScreen
        initialMode={authRoute}
        onBack={() => setAuthRoute('welcome')}
        onAuthenticated={(u, _token, message) => {
          setUser(u);
          setProfileName(u.fullName);
          setProfileEmail(u.email);
          setBanner({ text: message, isError: false });
          loadAll();
        }}
      />
    );
  }

  return (
    <SafeAreaView style={[styles.root, themeMode === 'dark' && { backgroundColor: colors.deepNavy }]}>
      <View style={[styles.shell, !isDesktop && { flexDirection: 'column' }]}>
        {isDesktop && (
          <View style={styles.sidebar}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Image source={{ uri: '/familygrid-logo.png' }} style={{ width: 34, height: 34, borderRadius: 8 }} />
              <Text style={styles.brand}>FamilyGrid</Text>
            </View>
            <Text style={styles.userEmail}>{user.fullName}</Text>
            <View style={styles.navStack}>
              {TABS.map((t) => (
                <Pressable
                  key={t.key}
                  style={[styles.sideTab, activeTab === t.key && styles.sideTabActive]}
                  onPress={() => setActiveTab(t.key)}
                >
                  <Text style={[styles.sideTabText, activeTab === t.key && styles.sideTabTextActive]}>{t.label}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutText}>Logout</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.main}>
          {!isDesktop && (
            <View style={styles.mobileHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Image source={{ uri: '/familygrid-logo.png' }} style={{ width: 30, height: 30, borderRadius: 6 }} />
                <Text style={styles.brand}>FamilyGrid</Text>
              </View>
              <Pressable style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
              </Pressable>
            </View>
          )}

          <ScrollView contentContainerStyle={styles.content}>
            {banner && (
              <View style={[styles.banner, banner.isError ? styles.bannerError : styles.bannerOk]}>
                <Text style={[styles.bannerText, banner.isError && { color: colors.white }]}>{banner.text}</Text>
              </View>
            )}

            <View style={styles.headerRow}>
              <Text style={styles.pageTitle}>{TABS.find((t) => t.key === activeTab)?.label}</Text>
              <Pressable style={styles.secondaryBtn} onPress={loadAll}>
                <Text style={styles.secondaryBtnText}>{loadingData ? 'Refreshing...' : 'Refresh'}</Text>
              </Pressable>
            </View>

            {activeTab === 'home' && (
              <View style={styles.stack}>
                <View style={[styles.statGrid, !isDesktop && { flexDirection: 'column' }]}>
                  <Pressable style={[styles.statCard, { borderTopColor: colors.teal }]} onPress={() => setActiveTab('members')}>
                    <Text style={styles.statValue}>{members.length}</Text>
                    <Text style={styles.statLabel}>Family Members</Text>
                  </Pressable>
                  <Pressable style={[styles.statCard, { borderTopColor: colors.mint }]} onPress={() => setActiveTab('sizes')}>
                    <Text style={styles.statValue}>{sizes.length}</Text>
                    <Text style={styles.statLabel}>Saved Sizes</Text>
                  </Pressable>
                  <Pressable style={[styles.statCard, { borderTopColor: colors.deepNavy }]} onPress={() => setActiveTab('brands')}>
                    <Text style={styles.statValue}>{brands.length}</Text>
                    <Text style={styles.statLabel}>Brands</Text>
                  </Pressable>
                  <Pressable style={[styles.statCard, { borderTopColor: colors.coral }]} onPress={() => setActiveTab('purchases')}>
                    <Text style={styles.statValue}>{purchases.length}</Text>
                    <Text style={styles.statLabel}>Recent Purchases</Text>
                  </Pressable>
                </View>

                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Search & Filter</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <TextInput
                      style={[styles.input, { flex: 1 }]}
                      value={globalSearch}
                      onChangeText={setGlobalSearch}
                      placeholder="Search members, brands, sizes, purchases..."
                      placeholderTextColor={colors.mutedText}
                    />
                    {(globalSearch !== '' || searchFilter !== 'all') && (
                      <Pressable
                        style={styles.secondaryBtn}
                        onPress={() => {
                          setGlobalSearch('');
                          setSearchFilter('all');
                        }}
                      >
                        <Text style={styles.secondaryBtnText}>Clear</Text>
                      </Pressable>
                    )}
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                    {(['all', 'members', 'brands', 'sizes', 'purchases'] as const).map((cat) => (
                      <Pressable
                        key={cat}
                        style={[
                          styles.secondaryBtn,
                          searchFilter !== cat && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy },
                        ]}
                        onPress={() => setSearchFilter(cat)}
                      >
                        <Text style={styles.secondaryBtnText}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</Text>
                      </Pressable>
                    ))}
                  </View>
                  {(() => {
                    const q = globalSearch.trim().toLowerCase();
                    if (!q && searchFilter === 'all') return null;
                    const results: { key: string; title: string; subtitle: string; target: Tab }[] = [];
                    if (searchFilter === 'all' || searchFilter === 'members') {
                      members
                        .filter((m) => !q || m.fullName.toLowerCase().includes(q) || m.relationship.toLowerCase().includes(q))
                        .forEach((m) => results.push({ key: `m-${m.id}`, title: m.fullName, subtitle: `Member · ${m.relationship}`, target: 'members' }));
                    }
                    if (searchFilter === 'all' || searchFilter === 'brands') {
                      brands
                        .filter((b) => !q || b.name.toLowerCase().includes(q) || (b.category ?? '').toLowerCase().includes(q))
                        .forEach((b) => results.push({ key: `b-${b.id}`, title: b.name, subtitle: `Brand · ${b.category ?? 'General'}`, target: 'brands' }));
                    }
                    if (searchFilter === 'all' || searchFilter === 'sizes') {
                      sizes
                        .filter((s) => !q || s.itemType.toLowerCase().includes(q) || s.sizeLabel.toLowerCase().includes(q))
                        .forEach((s) => results.push({ key: `s-${s.id}`, title: `${s.itemType} · ${s.sizeLabel}`, subtitle: `Size · ${s.fitFeedback.replace('_', ' ')}`, target: 'sizes' }));
                    }
                    if (searchFilter === 'all' || searchFilter === 'purchases') {
                      purchases
                        .filter((p) => !q || p.itemName.toLowerCase().includes(q) || (p.storeName ?? '').toLowerCase().includes(q))
                        .forEach((p) => results.push({ key: `p-${p.id}`, title: p.itemName, subtitle: `Purchase · ${p.currency} ${p.price} · ${p.purchasedAt}`, target: 'purchases' }));
                    }
                    if (results.length === 0) {
                      return <Text style={styles.emptyText}>No matching records found in PostgreSQL.</Text>;
                    }
                    return (
                      <View style={{ gap: spacing.xs }}>
                        {results.map((r) => (
                          <Pressable key={r.key} style={styles.listCard} onPress={() => setActiveTab(r.target)}>
                            <View>
                              <Text style={styles.itemTitle}>{r.title}</Text>
                              <Text style={styles.itemSub}>{r.subtitle}</Text>
                            </View>
                            <Text style={[styles.itemSub, { color: colors.teal, fontWeight: fonts.semiBold }]}>Open →</Text>
                          </Pressable>
                        ))}
                      </View>
                    );
                  })()}
                </View>

                <View style={styles.card}>
                  <View style={styles.headerRow}>
                    <Text style={styles.cardTitle}>Recent Purchases</Text>
                    <Pressable onPress={() => setActiveTab('purchases')}>
                      <Text style={styles.itemSub}>View all →</Text>
                    </Pressable>
                  </View>
                  {purchases.length === 0 ? (
                    <Text style={styles.emptyText}>No purchases recorded in PostgreSQL yet.</Text>
                  ) : (
                    purchases.slice(0, 5).map((p) => (
                      <View key={p.id} style={styles.listCard}>
                        <Text style={styles.itemTitle}>{p.itemName}</Text>
                        <Text style={styles.itemSub}>{p.currency} {p.price} · {p.purchasedAt}</Text>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}

            {activeTab === 'sizes' && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{editingSizeId ? 'Edit Brand Size' : 'Add Brand Size'}</Text>
                  {!editingSizeId && members.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                      {members.map((m) => {
                        const selected = (sizeMemberId || members[0]?.id) === m.id;
                        return (
                          <Pressable
                            key={m.id}
                            style={[styles.secondaryBtn, !selected && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                            onPress={() => setSizeMemberId(m.id)}
                          >
                            <Text style={styles.secondaryBtnText}>{m.fullName}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                  {brands.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                      <Pressable
                        style={[styles.secondaryBtn, sizeBrandId !== '' && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                        onPress={() => setSizeBrandId('')}
                      >
                        <Text style={styles.secondaryBtnText}>Any Brand</Text>
                      </Pressable>
                      {brands.map((b) => (
                        <Pressable
                          key={b.id}
                          style={[styles.secondaryBtn, sizeBrandId !== b.id && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                          onPress={() => setSizeBrandId(b.id)}
                        >
                          <Text style={styles.secondaryBtnText}>{b.name}</Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                  <TextInput style={styles.input} value={sizeItemType} onChangeText={setSizeItemType} placeholder="Item type (e.g. shirt, jeans, shoes) *" placeholderTextColor={colors.mutedText} />
                  <TextInput style={styles.input} value={sizeLabel} onChangeText={setSizeLabel} placeholder="Size label (e.g. M, 32, UK 8) *" placeholderTextColor={colors.mutedText} />
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                    {['runs_small', 'just_right', 'runs_large'].map((fit) => (
                      <Pressable
                        key={fit}
                        style={[styles.secondaryBtn, sizeFit !== fit && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                        onPress={() => setSizeFit(fit)}
                      >
                        <Text style={styles.secondaryBtnText}>{fit.replace('_', ' ')}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <Pressable style={[styles.primaryBtn, { flex: 1 }]} onPress={handleSaveSize}>
                      <Text style={styles.primaryBtnText}>{editingSizeId ? 'Update Size' : 'Save Size'}</Text>
                    </Pressable>
                    {editingSizeId && (
                      <Pressable style={styles.secondaryBtn} onPress={() => { setEditingSizeId(null); setSizeItemType(''); setSizeLabel(''); }}>
                        <Text style={styles.secondaryBtnText}>Cancel</Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                {sizes.length === 0 ? (
                  <Text style={styles.emptyText}>No saved sizes in PostgreSQL yet.</Text>
                ) : (
                  sizes.map((s) => {
                    const owner = members.find((m) => m.id === s.familyMemberId)?.fullName ?? 'Member';
                    const brand = brands.find((b) => b.id === s.brandId)?.name ?? 'Any brand';
                    return (
                      <View key={s.id} style={styles.listCard}>
                        <View>
                          <Text style={styles.itemTitle}>{s.itemType} · {s.sizeLabel}</Text>
                          <Text style={styles.itemSub}>{owner} · {brand} · {s.fitFeedback.replace('_', ' ')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
                          <Pressable
                            onPress={() => {
                              setEditingSizeId(s.id);
                              setSizeMemberId(s.familyMemberId);
                              setSizeBrandId(s.brandId ?? '');
                              setSizeItemType(s.itemType);
                              setSizeLabel(s.sizeLabel);
                              setSizeFit(s.fitFeedback);
                            }}
                          >
                            <Text style={[styles.itemSub, { color: colors.teal, fontWeight: fonts.semiBold }]}>Edit</Text>
                          </Pressable>
                          <Pressable onPress={() => handleDeleteSize(s)}>
                            <Text style={styles.deleteText}>Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            )}

            {activeTab === 'brands' && (() => {
              const query = brandSearch.trim().toLowerCase();
              const filteredBrands = query
                ? brands.filter((b) => b.name.toLowerCase().includes(query) || (b.category ?? '').toLowerCase().includes(query))
                : brands;
              return (
                <View style={styles.stack}>
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>{editingBrandId ? 'Edit Brand' : 'Add Brand'}</Text>
                    <TextInput style={styles.input} value={brandName} onChangeText={setBrandName} placeholder="Brand name *" placeholderTextColor={colors.mutedText} />
                    <TextInput style={styles.input} value={brandCategory} onChangeText={setBrandCategory} placeholder="Category (e.g. clothing, footwear)" placeholderTextColor={colors.mutedText} />
                    <TextInput style={styles.input} value={brandWebsite} onChangeText={setBrandWebsite} placeholder="Website URL (optional)" placeholderTextColor={colors.mutedText} />
                    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                      <Pressable style={[styles.primaryBtn, { flex: 1 }]} onPress={handleSaveBrand}>
                        <Text style={styles.primaryBtnText}>{editingBrandId ? 'Update Brand' : 'Save Brand'}</Text>
                      </Pressable>
                      {editingBrandId && (
                        <Pressable
                          style={styles.secondaryBtn}
                          onPress={() => {
                            setEditingBrandId(null);
                            setBrandName('');
                            setBrandCategory('');
                            setBrandWebsite('');
                          }}
                        >
                          <Text style={styles.secondaryBtnText}>Cancel</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>

                  <TextInput
                    style={styles.input}
                    value={brandSearch}
                    onChangeText={setBrandSearch}
                    placeholder="Search brands by name or category..."
                    placeholderTextColor={colors.mutedText}
                  />

                  {filteredBrands.length === 0 ? (
                    <Text style={styles.emptyText}>{query ? 'No brands match your search.' : 'No brands saved in PostgreSQL yet.'}</Text>
                  ) : (
                    filteredBrands.map((b) => (
                      <View key={b.id} style={styles.listCard}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{b.name}</Text>
                          <Text style={styles.itemSub}>
                            {b.category ?? 'General'}{b.websiteUrl ? ` · ${b.websiteUrl}` : ''}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
                          <Pressable
                            onPress={() => {
                              setEditingBrandId(b.id);
                              setBrandName(b.name);
                              setBrandCategory(b.category ?? '');
                              setBrandWebsite(b.websiteUrl ?? '');
                            }}
                          >
                            <Text style={[styles.itemSub, { color: colors.teal, fontWeight: fonts.semiBold }]}>Edit</Text>
                          </Pressable>
                          <Pressable onPress={() => handleDeleteBrand(b)}>
                            <Text style={styles.deleteText}>Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              );
            })()}

            {activeTab === 'members' && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{editingMemberId ? 'Edit Family Member' : 'Add Family Member'}</Text>
                  <TextInput style={styles.input} value={memberName} onChangeText={setMemberName} placeholder="Full name *" placeholderTextColor={colors.mutedText} />
                  <TextInput style={styles.input} value={memberRelation} onChangeText={setMemberRelation} placeholder="Relationship (e.g. Parent, Child) *" placeholderTextColor={colors.mutedText} />
                  <TextInput style={styles.input} value={memberDob} onChangeText={setMemberDob} placeholder="Date of birth (YYYY-MM-DD, optional)" placeholderTextColor={colors.mutedText} />
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <Pressable style={[styles.primaryBtn, { flex: 1 }]} onPress={handleSaveMember}>
                      <Text style={styles.primaryBtnText}>{editingMemberId ? 'Update Member' : 'Save Member'}</Text>
                    </Pressable>
                    {editingMemberId && (
                      <Pressable
                        style={styles.secondaryBtn}
                        onPress={() => {
                          setEditingMemberId(null);
                          setMemberName('');
                          setMemberRelation('');
                        }}
                      >
                        <Text style={styles.secondaryBtnText}>Cancel</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
                {members.length === 0 ? (
                  <Text style={styles.emptyText}>No family members yet. Add your first member above.</Text>
                ) : (
                  members.map((m) => (
                    <View key={m.id} style={styles.listCard}>
                      <View>
                        <Text style={styles.itemTitle}>{m.fullName}</Text>
                        <Text style={styles.itemSub}>{m.relationship}{m.dateOfBirth ? ` · DOB ${m.dateOfBirth}` : ''}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
                        <Pressable onPress={() => handleEditMember(m)}>
                          <Text style={[styles.itemSub, { color: colors.teal, fontWeight: fonts.semiBold }]}>Edit</Text>
                        </Pressable>
                        <Pressable onPress={() => handleDeleteMember(m)}>
                          <Text style={styles.deleteText}>Delete</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}

            {activeTab === 'measurements' && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{editingMeasureId ? 'Edit Measurement' : 'Add Measurement'}</Text>
                  {!editingMeasureId && members.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                      {members.map((m) => {
                        const selected = (measureMemberId || members[0]?.id) === m.id;
                        return (
                          <Pressable
                            key={m.id}
                            style={[styles.secondaryBtn, !selected && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                            onPress={() => setMeasureMemberId(m.id)}
                          >
                            <Text style={styles.secondaryBtnText}>{m.fullName}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                  <TextInput style={styles.input} value={measureCategory} onChangeText={setMeasureCategory} placeholder="Category (e.g. chest, waist, height) *" placeholderTextColor={colors.mutedText} />
                  <TextInput style={styles.input} value={measureValue} onChangeText={setMeasureValue} placeholder="Value (e.g. 96.5) *" keyboardType="numeric" placeholderTextColor={colors.mutedText} />
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                    {['cm', 'in', 'mm', 'kg', 'lb'].map((u) => (
                      <Pressable
                        key={u}
                        style={[styles.secondaryBtn, measureUnit !== u && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                        onPress={() => setMeasureUnit(u)}
                      >
                        <Text style={styles.secondaryBtnText}>{u}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <Pressable style={[styles.primaryBtn, { flex: 1 }]} onPress={handleSaveMeasurement}>
                      <Text style={styles.primaryBtnText}>{editingMeasureId ? 'Update Measurement' : 'Save Measurement'}</Text>
                    </Pressable>
                    {editingMeasureId && (
                      <Pressable style={styles.secondaryBtn} onPress={() => { setEditingMeasureId(null); setMeasureCategory(''); setMeasureValue(''); }}>
                        <Text style={styles.secondaryBtnText}>Cancel</Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                {measurements.length === 0 ? (
                  <Text style={styles.emptyText}>No measurements recorded in PostgreSQL yet.</Text>
                ) : (
                  measurements.map((m) => {
                    const owner = members.find((mem) => mem.id === m.familyMemberId)?.fullName ?? 'Member';
                    return (
                      <View key={m.id} style={styles.listCard}>
                        <View>
                          <Text style={styles.itemTitle}>{m.category} · {m.value} {m.unit}</Text>
                          <Text style={styles.itemSub}>{owner} · {m.measuredAt}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
                          <Pressable
                            onPress={() => {
                              setEditingMeasureId(m.id);
                              setMeasureMemberId(m.familyMemberId);
                              setMeasureCategory(m.category);
                              setMeasureValue(String(m.value));
                              setMeasureUnit(m.unit);
                            }}
                          >
                            <Text style={[styles.itemSub, { color: colors.teal, fontWeight: fonts.semiBold }]}>Edit</Text>
                          </Pressable>
                          <Pressable onPress={() => handleDeleteMeasurement(m)}>
                            <Text style={styles.deleteText}>Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            )}

            {activeTab === 'purchases' && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{editingPurchaseId ? 'Edit Purchase' : 'Add Purchase'}</Text>
                  {!editingPurchaseId && members.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                      {members.map((m) => {
                        const selected = (purchaseMemberId || members[0]?.id) === m.id;
                        return (
                          <Pressable
                            key={m.id}
                            style={[styles.secondaryBtn, !selected && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                            onPress={() => setPurchaseMemberId(m.id)}
                          >
                            <Text style={styles.secondaryBtnText}>{m.fullName}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                  <TextInput style={styles.input} value={purchaseItemName} onChangeText={setPurchaseItemName} placeholder="Product / item name *" placeholderTextColor={colors.mutedText} />
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <TextInput style={[styles.input, { flex: 1 }]} value={purchasePrice} onChangeText={setPurchasePrice} placeholder="Price *" keyboardType="numeric" placeholderTextColor={colors.mutedText} />
                    <TextInput style={[styles.input, { width: 90 }]} value={purchaseCurrency} onChangeText={setPurchaseCurrency} placeholder="USD" placeholderTextColor={colors.mutedText} />
                  </View>
                  <TextInput style={styles.input} value={purchaseDate} onChangeText={setPurchaseDate} placeholder="Date (YYYY-MM-DD, optional)" placeholderTextColor={colors.mutedText} />
                  <TextInput style={styles.input} value={purchaseStore} onChangeText={setPurchaseStore} placeholder="Store / notes (optional)" placeholderTextColor={colors.mutedText} />
                  {brands.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                      <Pressable
                        style={[styles.secondaryBtn, purchaseBrandId !== '' && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                        onPress={() => setPurchaseBrandId('')}
                      >
                        <Text style={styles.secondaryBtnText}>No Brand</Text>
                      </Pressable>
                      {brands.map((b) => (
                        <Pressable
                          key={b.id}
                          style={[styles.secondaryBtn, purchaseBrandId !== b.id && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                          onPress={() => setPurchaseBrandId(b.id)}
                        >
                          <Text style={styles.secondaryBtnText}>{b.name}</Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                  {sizes.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                      <Pressable
                        style={[styles.secondaryBtn, purchaseSizeId !== '' && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                        onPress={() => setPurchaseSizeId('')}
                      >
                        <Text style={styles.secondaryBtnText}>No Size</Text>
                      </Pressable>
                      {sizes.map((s) => (
                        <Pressable
                          key={s.id}
                          style={[styles.secondaryBtn, purchaseSizeId !== s.id && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                          onPress={() => setPurchaseSizeId(s.id)}
                        >
                          <Text style={styles.secondaryBtnText}>{s.itemType} ({s.sizeLabel})</Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <Pressable style={[styles.primaryBtn, { flex: 1 }]} onPress={handleSavePurchase}>
                      <Text style={styles.primaryBtnText}>{editingPurchaseId ? 'Update Purchase' : 'Save Purchase'}</Text>
                    </Pressable>
                    {editingPurchaseId && (
                      <Pressable
                        style={styles.secondaryBtn}
                        onPress={() => {
                          setEditingPurchaseId(null);
                          setPurchaseItemName('');
                          setPurchasePrice('');
                          setPurchaseStore('');
                          setPurchaseDate('');
                        }}
                      >
                        <Text style={styles.secondaryBtnText}>Cancel</Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                {purchases.length === 0 ? (
                  <Text style={styles.emptyText}>No purchases recorded in PostgreSQL yet.</Text>
                ) : (
                  purchases.map((p) => {
                    const owner = members.find((m) => m.id === p.familyMemberId)?.fullName ?? 'Member';
                    return (
                      <View key={p.id} style={styles.listCard}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{p.itemName}</Text>
                          <Text style={styles.itemSub}>
                            {owner} · {p.currency} {p.price} · {p.purchasedAt}{p.storeName ? ` · ${p.storeName}` : ''}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
                          <Pressable
                            onPress={() => {
                              setEditingPurchaseId(p.id);
                              setPurchaseMemberId(p.familyMemberId);
                              setPurchaseItemName(p.itemName);
                              setPurchasePrice(String(p.price));
                              setPurchaseCurrency(p.currency);
                              setPurchaseStore(p.storeName ?? '');
                              setPurchaseDate(p.purchasedAt);
                            }}
                          >
                            <Text style={[styles.itemSub, { color: colors.teal, fontWeight: fonts.semiBold }]}>Edit</Text>
                          </Pressable>
                          <Pressable onPress={() => handleDeletePurchase(p)}>
                            <Text style={styles.deleteText}>Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            )}

            {activeTab === 'notes' && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{editingNoteId ? 'Edit Note' : 'New Note'}</Text>
                  {members.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                      <Pressable
                        style={[styles.secondaryBtn, noteMemberId !== '' && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                        onPress={() => setNoteMemberId('')}
                      >
                        <Text style={styles.secondaryBtnText}>General</Text>
                      </Pressable>
                      {members.map((m) => (
                        <Pressable
                          key={m.id}
                          style={[styles.secondaryBtn, noteMemberId !== m.id && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                          onPress={() => setNoteMemberId(m.id)}
                        >
                          <Text style={styles.secondaryBtnText}>{m.fullName}</Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                  <TextInput style={styles.input} value={noteTitle} onChangeText={setNoteTitle} placeholder="Title *" placeholderTextColor={colors.mutedText} />
                  <TextInput style={styles.input} value={noteBody} onChangeText={setNoteBody} placeholder="Write a note... *" multiline placeholderTextColor={colors.mutedText} />
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <Pressable style={[styles.primaryBtn, { flex: 1 }]} onPress={handleSaveNote}>
                      <Text style={styles.primaryBtnText}>{editingNoteId ? 'Update Note' : 'Save Note'}</Text>
                    </Pressable>
                    {editingNoteId && (
                      <Pressable
                        style={styles.secondaryBtn}
                        onPress={() => {
                          setEditingNoteId(null);
                          setNoteTitle('');
                          setNoteBody('');
                          setNoteMemberId('');
                        }}
                      >
                        <Text style={styles.secondaryBtnText}>Cancel</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
                {notes.length === 0 ? (
                  <Text style={styles.emptyText}>No notes saved in PostgreSQL yet.</Text>
                ) : (
                  notes.map((n) => {
                    const memberNameLabel = n.familyMemberId
                      ? members.find((m) => m.id === n.familyMemberId)?.fullName ?? 'Member'
                      : 'General';
                    return (
                      <View key={n.id} style={styles.listCard}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{n.title}</Text>
                          <Text style={styles.itemSub}>{memberNameLabel} · {n.body}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
                          <Pressable
                            onPress={() => {
                              setEditingNoteId(n.id);
                              setNoteMemberId(n.familyMemberId ?? '');
                              setNoteTitle(n.title);
                              setNoteBody(n.body);
                            }}
                          >
                            <Text style={[styles.itemSub, { color: colors.teal, fontWeight: fonts.semiBold }]}>Edit</Text>
                          </Pressable>
                          <Pressable onPress={() => handleDeleteNote(n)}>
                            <Text style={styles.deleteText}>Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            )}
            {activeTab === 'profile' && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Account Information</Text>
                  <TextInput style={styles.input} value={profileName} onChangeText={setProfileName} placeholder="Full name *" placeholderTextColor={colors.mutedText} />
                  <TextInput style={styles.input} value={profileEmail} onChangeText={setProfileEmail} placeholder="Email address *" autoCapitalize="none" placeholderTextColor={colors.mutedText} />
                  <Pressable style={styles.primaryBtn} onPress={handleUpdateProfile}>
                    <Text style={styles.primaryBtnText}>Save Profile</Text>
                  </Pressable>
                </View>

                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Change Password</Text>
                  <TextInput style={styles.input} value={currentPassword} onChangeText={setCurrentPassword} placeholder="Current password *" secureTextEntry placeholderTextColor={colors.mutedText} />
                  <TextInput style={styles.input} value={newAccountPassword} onChangeText={setNewAccountPassword} placeholder="New password (min 8 characters) *" secureTextEntry placeholderTextColor={colors.mutedText} />
                  <Pressable style={styles.primaryBtn} onPress={handleChangePassword}>
                    <Text style={styles.primaryBtnText}>Update Password</Text>
                  </Pressable>
                </View>

                <View style={[styles.card, { borderColor: colors.coral }]}>
                  <Text style={[styles.cardTitle, { color: colors.coral }]}>Delete Account</Text>
                  <Text style={styles.itemSub}>
                    Permanently delete your account and all associated family data. This action cannot be undone.
                  </Text>
                  <Pressable style={styles.logoutBtn} onPress={handleDeleteAccount}>
                    <Text style={styles.logoutText}>Delete Account Permanently</Text>
                  </Pressable>
                </View>
              </View>
            )}
            {activeTab === 'settings' && (
              <View style={styles.stack}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Account & Security</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                    <Pressable style={styles.primaryBtn} onPress={() => setActiveTab('profile')}>
                      <Text style={styles.primaryBtnText}>Edit Account</Text>
                    </Pressable>
                    <Pressable style={styles.secondaryBtn} onPress={() => setActiveTab('profile')}>
                      <Text style={styles.secondaryBtnText}>Change Password</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Notifications</Text>
                  <Pressable
                    style={notificationsEnabled ? styles.primaryBtn : styles.secondaryBtn}
                    onPress={() => {
                      const next = !notificationsEnabled;
                      setNotificationsEnabled(next);
                      localStorage.setItem('familygrid_notifications', String(next));
                      setBanner({ text: `Notifications ${next ? 'enabled' : 'disabled'}.`, isError: false });
                    }}
                  >
                    <Text style={notificationsEnabled ? styles.primaryBtnText : styles.secondaryBtnText}>
                      {notificationsEnabled ? 'Notifications: ON (click to disable)' : 'Notifications: OFF (click to enable)'}
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Default Measurement Unit</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
                    {['cm', 'in', 'mm', 'kg', 'lb'].map((u) => (
                      <Pressable
                        key={u}
                        style={[styles.secondaryBtn, measureUnit !== u && { backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.deepNavy }]}
                        onPress={() => {
                          setMeasureUnit(u);
                          localStorage.setItem('familygrid_default_unit', u);
                          setBanner({ text: `Default unit set to ${u}.`, isError: false });
                        }}
                      >
                        <Text style={styles.secondaryBtnText}>{u}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Theme</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    {(['light', 'dark'] as const).map((mode) => (
                      <Pressable
                        key={mode}
                        style={[themeMode === mode ? styles.primaryBtn : styles.secondaryBtn, { flex: 1 }]}
                        onPress={() => {
                          setThemeMode(mode);
                          localStorage.setItem('familygrid_theme', mode);
                          setBanner({ text: `Theme switched to ${mode}.`, isError: false });
                        }}
                      >
                        <Text style={themeMode === mode ? styles.primaryBtnText : styles.secondaryBtnText}>
                          {mode === 'light' ? 'Light (Cream)' : 'Dark (Deep Navy)'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={[styles.card, { borderColor: colors.coral }]}>
                  <Text style={[styles.cardTitle, { color: colors.coral }]}>Delete Account</Text>
                  <Text style={styles.itemSub}>Permanently remove your account and all associated family data.</Text>
                  <Pressable style={styles.logoutBtn} onPress={handleDeleteAccount}>
                    <Text style={styles.logoutText}>Delete Account Permanently</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </ScrollView>

          {!isDesktop && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mobileTabsScroll} contentContainerStyle={styles.mobileTabs}>
              {TABS.map((t) => (
                <Pressable key={t.key} style={styles.mobileTab} onPress={() => setActiveTab(t.key)}>
                  <Text style={[styles.sideTabText, activeTab === t.key && styles.sideTabTextActive]}>{t.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, minHeight: '100vh' as unknown as number, backgroundColor: colors.cream },
  shell: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 240, backgroundColor: colors.deepNavy, padding: spacing.lg, gap: spacing.md },
  brand: { fontFamily: fonts.family, fontSize: 22, fontWeight: fonts.semiBold, color: colors.cream },
  userEmail: { fontFamily: fonts.family, fontSize: 13, fontWeight: fonts.medium, color: colors.mint },
  navStack: { flex: 1, gap: spacing.xs, marginTop: spacing.md },
  sideTab: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.sm },
  sideTabActive: { backgroundColor: colors.teal },
  sideTabText: { fontFamily: fonts.family, fontSize: 14, fontWeight: fonts.medium, color: colors.cream },
  sideTabTextActive: { color: colors.mint, fontWeight: fonts.semiBold },
  logoutBtn: { backgroundColor: colors.coral, paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.sm, alignItems: 'center' },
  logoutText: { fontFamily: fonts.family, fontSize: 14, fontWeight: fonts.semiBold, color: colors.white },
  mobileHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.deepNavy, padding: spacing.md },
  mobileTabsScroll: { flexGrow: 0, backgroundColor: colors.deepNavy, borderTopWidth: 1, borderTopColor: colors.teal },
  mobileTabs: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: spacing.sm, gap: spacing.sm },
  mobileTab: { paddingHorizontal: 10, paddingVertical: 4 },
  main: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md, maxWidth: 1100, width: '100%' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pageTitle: { fontFamily: fonts.family, fontSize: 26, fontWeight: fonts.semiBold, color: colors.deepNavy },
  banner: { padding: 12, borderRadius: radius.sm },
  bannerOk: { backgroundColor: colors.mint },
  bannerError: { backgroundColor: colors.coral },
  bannerText: { fontFamily: fonts.family, fontSize: 13, fontWeight: fonts.medium, color: colors.deepNavy },
  statGrid: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  statCard: { flex: 1, minWidth: 180, backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, borderTopWidth: 4, padding: spacing.md },
  statValue: { fontFamily: fonts.family, fontSize: 30, fontWeight: fonts.semiBold, color: colors.deepNavy },
  statLabel: { fontFamily: fonts.family, fontSize: 14, fontWeight: fonts.medium, color: colors.mutedText },
  stack: { gap: spacing.md },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.sm },
  cardTitle: { fontFamily: fonts.family, fontSize: 16, fontWeight: fonts.semiBold, color: colors.deepNavy },
  listCard: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemTitle: { fontFamily: fonts.family, fontSize: 15, fontWeight: fonts.semiBold, color: colors.deepNavy },
  itemSub: { fontFamily: fonts.family, fontSize: 13, fontWeight: fonts.regular, color: colors.mutedText },
  emptyText: { fontFamily: fonts.family, fontSize: 14, color: colors.mutedText },
  deleteText: { fontFamily: fonts.family, fontSize: 13, fontWeight: fonts.semiBold, color: colors.coral },
  input: { fontFamily: fonts.family, backgroundColor: colors.cream, borderWidth: 1.5, borderColor: colors.deepNavy, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: colors.deepNavy },
  primaryBtn: { backgroundColor: colors.teal, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { fontFamily: fonts.family, fontSize: 14, fontWeight: fonts.semiBold, color: colors.white },
  secondaryBtn: { backgroundColor: colors.mint, borderRadius: radius.sm, paddingVertical: 8, paddingHorizontal: 14 },
  secondaryBtnText: { fontFamily: fonts.family, fontSize: 13, fontWeight: fonts.semiBold, color: colors.deepNavy },
});
