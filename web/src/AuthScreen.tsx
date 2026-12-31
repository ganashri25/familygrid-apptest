import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import { authApi, AuthUser } from './api';
import { colors, fonts, radius, spacing } from './theme';

type Mode = 'login' | 'signup' | 'forgot';

interface Props {
  initialMode?: Mode;
  onAuthenticated: (user: AuthUser, token: string, message: string) => void;
  onBack?: () => void;
}

export default function AuthScreen({ initialMode = 'login', onAuthenticated, onBack }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (mode === 'signup') {
        if (fullName.trim().length < 2) {
          throw new Error('Please enter your full name.');
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          throw new Error('Please enter a valid email address.');
        }
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const res = await authApi.signup(fullName.trim(), email.trim(), password);
        localStorage.setItem('familygrid_jwt', res.token);
        onAuthenticated(res.user, res.token, res.message);
      } else if (mode === 'login') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          throw new Error('Please enter a valid email address.');
        }
        if (!password) {
          throw new Error('Please enter your password.');
        }
        const res = await authApi.login(email.trim(), password);
        localStorage.setItem('familygrid_jwt', res.token);
        onAuthenticated(res.user, res.token, res.message);
      } else if (!resetToken) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          throw new Error('Please enter a valid email address.');
        }
        const res = await authApi.forgotPassword(email.trim());
        setSuccess(res.message);
        if (res.resetToken) setResetToken(res.resetToken);
      } else {
        if (newPassword.length < 8) {
          throw new Error('New password must be at least 8 characters long.');
        }
        const res = await authApi.resetPassword(resetToken.trim(), newPassword);
        setSuccess(res.message);
        setResetToken('');
        setNewPassword('');
        setMode('login');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to reach backend server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Image source={{ uri: '/familygrid-logo.png' }} style={styles.logo} />
        <Text style={styles.brand}>FamilyGrid</Text>
        <Text style={styles.subtitle}>
          {mode === 'login' ? 'Sign in to your account' : mode === 'signup' ? 'Create your account' : 'Reset your password'}
        </Text>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
        {success && (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{success}</Text>
          </View>
        )}

        {mode === 'signup' && (
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Full name"
            placeholderTextColor={colors.mutedText}
          />
        )}

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email address"
          autoCapitalize="none"
          placeholderTextColor={colors.mutedText}
        />

        {mode !== 'forgot' && (
          <View style={styles.passwordRow}>
            <TextInput
              style={styles.passwordInput}
              value={password}
              onChangeText={setPassword}
              placeholder="Password (min 8 characters)"
              secureTextEntry={!showPassword}
              placeholderTextColor={colors.mutedText}
            />
            <Pressable
              style={styles.eyeButton}
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              onPress={() => setShowPassword((prev) => !prev)}
            >
              <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁'}</Text>
            </Pressable>
          </View>
        )}

        {mode === 'signup' && (
          <View style={styles.passwordRow}>
            <TextInput
              style={styles.passwordInput}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm password"
              secureTextEntry={!showConfirmPassword}
              placeholderTextColor={colors.mutedText}
            />
            <Pressable
              style={styles.eyeButton}
              accessibilityLabel={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              onPress={() => setShowConfirmPassword((prev) => !prev)}
            >
              <Text style={styles.eyeText}>{showConfirmPassword ? '🙈' : '👁'}</Text>
            </Pressable>
          </View>
        )}

        {mode === 'forgot' && resetToken !== '' && (
          <>
            <TextInput
              style={styles.input}
              value={resetToken}
              onChangeText={setResetToken}
              placeholder="Reset token"
              placeholderTextColor={colors.mutedText}
            />
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="New password (min 8 characters)"
                secureTextEntry={!showPassword}
                placeholderTextColor={colors.mutedText}
              />
              <Pressable
                style={styles.eyeButton}
                accessibilityLabel={showPassword ? 'Hide new password' : 'Show new password'}
                onPress={() => setShowPassword((prev) => !prev)}
              >
                <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁'}</Text>
              </Pressable>
            </View>
          </>
        )}

        <Pressable style={styles.primaryButton} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.primaryButtonText}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Login'
              : mode === 'signup'
              ? 'Sign Up'
              : resetToken
              ? 'Update Password'
              : 'Send Reset Token'}
          </Text>
        </Pressable>

        <View style={styles.links}>
          {onBack && (
            <Pressable onPress={onBack}>
              <Text style={styles.linkText}>← Welcome</Text>
            </Pressable>
          )}
          {mode !== 'login' && (
            <Pressable onPress={() => switchMode('login')}>
              <Text style={styles.linkText}>Back to Login</Text>
            </Pressable>
          )}
          {mode !== 'signup' && (
            <Pressable onPress={() => switchMode('signup')}>
              <Text style={styles.linkText}>Create Account</Text>
            </Pressable>
          )}
          {mode !== 'forgot' && (
            <Pressable onPress={() => switchMode('forgot')}>
              <Text style={styles.linkText}>Forgot Password?</Text>
            </Pressable>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: '100vh' as unknown as number, backgroundColor: colors.deepNavy, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  card: { width: '100%', maxWidth: 420, backgroundColor: colors.cream, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  brand: { fontFamily: fonts.family, fontSize: 28, fontWeight: fonts.semiBold, color: colors.deepNavy },
  logo: { width: 56, height: 56, borderRadius: 12, alignSelf: 'center' },
  subtitle: { fontFamily: fonts.family, fontSize: 14, fontWeight: fonts.medium, color: colors.mutedText, marginTop: -8 },
  input: { fontFamily: fonts.family, fontWeight: fonts.regular, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.deepNavy, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 15, color: colors.deepNavy },
  passwordRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.deepNavy, borderRadius: radius.sm },
  passwordInput: { flex: 1, fontFamily: fonts.family, fontWeight: fonts.regular, paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 15, color: colors.deepNavy },
  eyeButton: { paddingHorizontal: 12, paddingVertical: 10, justifyContent: 'center', alignItems: 'center' },
  eyeText: { fontSize: 16, color: colors.deepNavy },
  primaryButton: { backgroundColor: colors.teal, borderRadius: radius.md, paddingVertical: 13, alignItems: 'center' },
  primaryButtonText: { fontFamily: fonts.family, fontSize: 15, fontWeight: fonts.semiBold, color: colors.white },
  errorBox: { backgroundColor: colors.coral, borderRadius: radius.sm, padding: spacing.sm },
  errorText: { fontFamily: fonts.family, fontSize: 13, fontWeight: fonts.medium, color: colors.white },
  successBox: { backgroundColor: colors.mint, borderRadius: radius.sm, padding: spacing.sm },
  successText: { fontFamily: fonts.family, fontSize: 13, fontWeight: fonts.medium, color: colors.deepNavy },
  links: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
  linkText: { fontFamily: fonts.family, fontSize: 13, fontWeight: fonts.semiBold, color: colors.teal },
});
