import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../icons/Icon';
import { API_URL } from '../lib/config';
import type { OrgChoice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

export function LoginScreen() {
  const { signInStaff } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgChoices, setOrgChoices] = useState<OrgChoice[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    setError('');
    const { error: err, orgChoices: choices } = await signInStaff(
      email.trim(),
      password,
      selectedOrgId || undefined,
    );
    setLoading(false);
    if (choices?.length) {
      setOrgChoices(choices);
      setSelectedOrgId(choices[0].organization_id);
      setError(err ?? 'Select your organization to continue.');
      return;
    }
    setOrgChoices([]);
    if (err) setError(err);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <View style={styles.brandRow}>
              <View style={styles.mark}>
                <Icon name="home" size={14} color={colors.paper} />
              </View>
              <View>
                <Text style={styles.brand}>Nivas</Text>
                <Text style={styles.tag}>Staff Portal</Text>
              </View>
            </View>

            <Text style={styles.sub}>
              Sign in with your staff email and password to manage properties, tenants, and payments.
            </Text>

            {orgChoices.length > 0 && (
              <View style={styles.field}>
                <Text style={styles.label}>Organization</Text>
                <View style={styles.selectWrap}>
                  {orgChoices.map((org) => (
                    <Pressable
                      key={org.organization_id}
                      style={[styles.selectOpt, selectedOrgId === org.organization_id && styles.selectOptActive]}
                      onPress={() => setSelectedOrgId(org.organization_id)}
                    >
                      <Text
                        style={[
                          styles.selectText,
                          selectedOrgId === org.organization_id && styles.selectTextActive,
                        ]}
                      >
                        {org.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="you@example.com"
                placeholderTextColor={colors.inkFaint}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor={colors.inkFaint}
              />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable style={[styles.btn, loading && styles.btnDisabled]} onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.btnText}>{orgChoices.length > 0 ? 'Continue' : 'Sign In'}</Text>
              )}
            </Pressable>

            <Text style={styles.apiHint}>API: {API_URL}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 24,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontFamily: fonts.fraunces,
    fontSize: 22,
    color: colors.forest,
  },
  tag: {
    fontFamily: fonts.interSemiBold,
    fontSize: 12,
    color: colors.inkFaint,
    marginTop: 2,
  },
  sub: {
    fontFamily: fonts.inter,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 19,
    marginBottom: 20,
  },
  field: { marginBottom: 14 },
  label: {
    fontFamily: fonts.interSemiBold,
    fontSize: 12,
    color: colors.inkSoft,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontFamily: fonts.inter,
    fontSize: 14,
    color: colors.ink,
  },
  selectWrap: { gap: 6 },
  selectOpt: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  selectOptActive: {
    borderColor: colors.forest,
    backgroundColor: colors.paidTint,
  },
  selectText: {
    fontFamily: fonts.inter,
    fontSize: 13,
    color: colors.inkSoft,
  },
  selectTextActive: {
    color: colors.forest,
    fontFamily: fonts.interSemiBold,
  },
  error: {
    fontFamily: fonts.interSemiBold,
    fontSize: 12.5,
    color: colors.unpaid,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: colors.forest,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: {
    fontFamily: fonts.interBold,
    fontSize: 14,
    color: colors.white,
  },
  apiHint: {
    fontFamily: fonts.inter,
    fontSize: 10,
    color: colors.inkFaint,
    marginTop: 16,
    textAlign: 'center',
  },
});
