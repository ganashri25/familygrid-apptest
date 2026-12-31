import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, fonts, radius, spacing } from './theme';

interface Props {
  onGetStarted: () => void;
  onLogin: () => void;
}

export default function WelcomeScreen({ onGetStarted, onLogin }: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 720;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.container, isWide && styles.containerWide]}>
          <View style={styles.logoMark}>
            <View style={styles.logoRow}>
              <View style={[styles.logoCell, { backgroundColor: colors.mint }]} />
              <View style={[styles.logoCell, { backgroundColor: colors.teal }]} />
            </View>
            <View style={styles.logoRow}>
              <View style={[styles.logoCell, { backgroundColor: colors.coral }]} />
              <View style={[styles.logoCell, { backgroundColor: colors.cream }]} />
            </View>
          </View>

          <Text style={styles.brand}>FamilyGrid</Text>
          <Text style={styles.headline}>
            Every family member, size, measurement, and purchase in one calm place.
          </Text>
          <Text style={styles.description}>
            Stop guessing shirt sizes or digging through old receipts. Track measurements, favorite brands,
            purchases, and shared notes securely across Android and Web.
          </Text>

          <View style={[styles.actions, isWide && styles.actionsWide]}>
            <Pressable style={styles.primaryBtn} onPress={onGetStarted}>
              <Text style={styles.primaryBtnText}>Get Started</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={onLogin}>
              <Text style={styles.secondaryBtnText}>Login</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: '100vh' as unknown as number,
    backgroundColor: colors.deepNavy,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: 680,
    backgroundColor: colors.cream,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    alignItems: 'center',
  },
  containerWide: {
    padding: 40,
  },
  logoMark: {
    gap: 6,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.deepNavy,
  },
  logoRow: {
    flexDirection: 'row',
    gap: 6,
  },
  logoCell: {
    width: 22,
    height: 22,
    borderRadius: 5,
  },
  brand: {
    fontFamily: fonts.family,
    fontSize: 32,
    fontWeight: fonts.semiBold,
    color: colors.deepNavy,
    textAlign: 'center',
  },
  headline: {
    fontFamily: fonts.family,
    fontSize: 20,
    fontWeight: fonts.medium,
    color: colors.teal,
    textAlign: 'center',
    lineHeight: 28,
  },
  description: {
    fontFamily: fonts.family,
    fontSize: 15,
    fontWeight: fonts.regular,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 520,
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  actionsWide: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: colors.teal,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
    minWidth: 160,
  },
  primaryBtnText: {
    fontFamily: fonts.family,
    fontSize: 15,
    fontWeight: fonts.semiBold,
    color: colors.white,
  },
  secondaryBtn: {
    backgroundColor: colors.mint,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
    minWidth: 160,
  },
  secondaryBtnText: {
    fontFamily: fonts.family,
    fontSize: 15,
    fontWeight: fonts.semiBold,
    color: colors.deepNavy,
  },
});
