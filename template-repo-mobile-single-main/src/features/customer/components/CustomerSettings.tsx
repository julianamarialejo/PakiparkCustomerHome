import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { COLORS } from '@features/customer/data';
import type { SettingsPage } from '@features/customer/types';
import { showMessage } from '@features/customer/utils';

function SettingRow({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.flexOne}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.itemSubtitle}>{subtitle}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: COLORS.primary }} />
    </View>
  );
}

function Header({ title, subtitle, onBack }: { title: string; subtitle: string; onBack: () => void }) {
  return (
    <View style={styles.pageHeader}>
      <Pressable onPress={onBack} style={styles.backButton}>
        <Ionicons name="chevron-back" size={22} color={COLORS.text} />
      </Pressable>
      <View>
        <Text style={styles.pageTitle}>{title}</Text>
        <Text style={styles.pageSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

export function CustomerSettings() {
  const [activePage, setActivePage] = useState<SettingsPage>(null);
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [confirmedPayment, setConfirmedPayment] = useState<string | null>('card');
  const [gcashNumber, setGcashNumber] = useState('');
  const [mayaNumber, setMayaNumber] = useState('');
  const [cardForm, setCardForm] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [bankForm, setBankForm] = useState({ bankName: '', accountName: '', accountNumber: '' });
  const [security, setSecurity] = useState({ twoFactorAuth: false, currentPassword: '', newPassword: '', confirmPassword: '' });
  const [notifications, setNotifications] = useState({ emailNotifications: true, smsNotifications: false, pushNotifications: true, bookingReminders: true });
  const [preferences, setPreferences] = useState({ language: 'English', theme: 'light', highContrast: false });

  const paymentLabel: Record<string, string> = {
    gcash: 'GCash',
    maya: 'Maya',
    cod: 'Cash on Delivery',
    card: 'Credit / Debit Card',
    bank: 'Bank Account',
  };

  const confirmPayment = () => {
    if (!selectedPayment) return showMessage('Choose Payment Method', 'Please select a payment method to continue.');
    if (selectedPayment === 'gcash' && gcashNumber.length < 10) return showMessage('Invalid GCash Number', 'Please enter a valid 10-digit GCash number.');
    if (selectedPayment === 'maya' && mayaNumber.length < 10) return showMessage('Invalid Maya Number', 'Please enter a valid 10-digit Maya number.');
    if (selectedPayment === 'card' && (!cardForm.name || cardForm.number.replace(/\s/g, '').length < 16 || !cardForm.expiry || cardForm.cvv.length < 3)) {
      return showMessage('Incomplete Card Details', 'Please complete your card information before continuing.');
    }
    if (selectedPayment === 'bank' && (!bankForm.bankName || !bankForm.accountName || bankForm.accountNumber.length < 8)) {
      return showMessage('Incomplete Bank Details', 'Please provide your bank details before continuing.');
    }
    setConfirmedPayment(selectedPayment);
    showMessage('Payment Method Saved', `${paymentLabel[selectedPayment]} is now your preferred payment method.`);
  };

  if (activePage === 'payment-methods') {
    const methods = [
      { id: 'cod', title: 'Cash on Delivery', subtitle: 'Pay in cash upon arrival', icon: 'payments', color: '#F59E0B' },
      { id: 'gcash', title: 'GCash', subtitle: 'Pay via GCash mobile wallet', icon: 'smartphone', color: '#2563EB' },
      { id: 'maya', title: 'Maya', subtitle: 'Pay via Maya mobile wallet', icon: 'smartphone', color: '#16A34A' },
      { id: 'card', title: 'Credit / Debit Card', subtitle: 'Visa, Mastercard, JCB accepted', icon: 'credit-card', color: '#1E3D5A' },
      { id: 'bank', title: 'Bank Account', subtitle: 'BDO, BPI, UnionBank and more', icon: 'account-balance', color: '#7C3AED' },
    ];

    return (
      <View style={styles.page}>
        <Header title="Payment Methods" subtitle="Select and manage your preferred payment" onBack={() => setActivePage(null)} />
        {confirmedPayment ? (
          <View style={styles.confirmedBanner}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.surface} />
            <View style={styles.flexOne}>
              <Text style={styles.confirmedLabel}>Payment Method Set</Text>
              <Text style={styles.confirmedValue}>{paymentLabel[confirmedPayment]}</Text>
            </View>
          </View>
        ) : null}
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {methods.map((method) => (
            <View key={method.id} style={[styles.optionCard, selectedPayment === method.id ? styles.optionCardActive : null]}>
              <Pressable onPress={() => setSelectedPayment(method.id)} style={styles.optionHeader}>
                <View style={[styles.iconBubble, { backgroundColor: method.color }]}>
                  <MaterialIcons name={method.icon as never} size={22} color={COLORS.surface} />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.itemTitle}>{method.title}</Text>
                  <Text style={styles.itemSubtitle}>{method.subtitle}</Text>
                </View>
                {confirmedPayment === method.id ? <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} /> : null}
              </Pressable>
              {selectedPayment === method.id ? (
                <View style={styles.optionBody}>
                  {method.id === 'gcash' ? (
                    <TextInput value={gcashNumber} onChangeText={(value) => setGcashNumber(value.replace(/\D/g, '').slice(0, 10))} style={styles.input} placeholder="9XX XXX XXXX" placeholderTextColor={COLORS.subtle} />
                  ) : null}
                  {method.id === 'maya' ? (
                    <TextInput value={mayaNumber} onChangeText={(value) => setMayaNumber(value.replace(/\D/g, '').slice(0, 10))} style={styles.input} placeholder="9XX XXX XXXX" placeholderTextColor={COLORS.subtle} />
                  ) : null}
                  {method.id === 'card' ? (
                    <>
                      <TextInput value={cardForm.name} onChangeText={(value) => setCardForm({ ...cardForm, name: value })} style={styles.input} placeholder="Cardholder Name" placeholderTextColor={COLORS.subtle} />
                      <TextInput value={cardForm.number} onChangeText={(value) => setCardForm({ ...cardForm, number: value.replace(/\D/g, '').slice(0, 16).match(/.{1,4}/g)?.join(' ') ?? '' })} style={styles.input} placeholder="Card Number" placeholderTextColor={COLORS.subtle} />
                      <View style={styles.row}>
                        <TextInput value={cardForm.expiry} onChangeText={(value) => setCardForm({ ...cardForm, expiry: value })} style={[styles.input, styles.flexOne]} placeholder="MM / YY" placeholderTextColor={COLORS.subtle} />
                        <TextInput value={cardForm.cvv} onChangeText={(value) => setCardForm({ ...cardForm, cvv: value.replace(/\D/g, '').slice(0, 4) })} style={[styles.input, styles.flexOne]} placeholder="CVV" placeholderTextColor={COLORS.subtle} />
                      </View>
                    </>
                  ) : null}
                  {method.id === 'bank' ? (
                    <>
                      <TextInput value={bankForm.bankName} onChangeText={(value) => setBankForm({ ...bankForm, bankName: value })} style={styles.input} placeholder="Bank Name" placeholderTextColor={COLORS.subtle} />
                      <TextInput value={bankForm.accountName} onChangeText={(value) => setBankForm({ ...bankForm, accountName: value })} style={styles.input} placeholder="Account Name" placeholderTextColor={COLORS.subtle} />
                      <TextInput value={bankForm.accountNumber} onChangeText={(value) => setBankForm({ ...bankForm, accountNumber: value.replace(/\D/g, '') })} style={styles.input} placeholder="Account Number" placeholderTextColor={COLORS.subtle} />
                    </>
                  ) : null}
                  {method.id === 'cod' ? <Text style={styles.itemSubtitle}>Please prepare the exact amount in Philippine Peso upon arrival.</Text> : null}
                </View>
              ) : null}
            </View>
          ))}
          <Pressable onPress={confirmPayment} style={styles.primaryButton}><Text style={styles.primaryButtonText}>{confirmedPayment ? `Using ${paymentLabel[confirmedPayment]}` : 'Continue'}</Text></Pressable>
        </ScrollView>
      </View>
    );
  }

  if (activePage === 'security') {
    return (
      <View style={styles.page}>
        <Header title="Security Settings" subtitle="Protect your account and login information" onBack={() => setActivePage(null)} />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <SettingRow title="Two-Factor Authentication" subtitle="Add an extra layer of security to your account" value={security.twoFactorAuth} onChange={(value) => setSecurity({ ...security, twoFactorAuth: value })} />
          </View>
          <View style={styles.card}>
            <Text style={styles.itemTitle}>Update Password</Text>
            <TextInput value={security.currentPassword} onChangeText={(value) => setSecurity({ ...security, currentPassword: value })} style={styles.input} placeholder="Current Password" placeholderTextColor={COLORS.subtle} secureTextEntry />
            <TextInput value={security.newPassword} onChangeText={(value) => setSecurity({ ...security, newPassword: value })} style={styles.input} placeholder="New Password" placeholderTextColor={COLORS.subtle} secureTextEntry />
            <TextInput value={security.confirmPassword} onChangeText={(value) => setSecurity({ ...security, confirmPassword: value })} style={styles.input} placeholder="Confirm New Password" placeholderTextColor={COLORS.subtle} secureTextEntry />
          </View>
          <View style={styles.dangerCard}>
            <Text style={styles.dangerTitle}>Danger Zone</Text>
            <Text style={styles.dangerText}>Once you delete your account, there is no going back. Please be certain.</Text>
            <Pressable onPress={() => showMessage('Delete Account', 'Account deletion would be confirmed from the backend flow.')} style={styles.dangerButton}>
              <Text style={styles.dangerButtonText}>Delete My Account</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => {
              if (security.newPassword !== security.confirmPassword) return showMessage('Password Mismatch', 'Passwords do not match.');
              showMessage('Security Updated', 'Security settings updated successfully.');
            }}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Save Security Changes</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  if (activePage === 'notifications') {
    return (
      <View style={styles.page}>
        <Header title="Notification Settings" subtitle="Configure notification preferences and channels" onBack={() => setActivePage(null)} />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <SettingRow title="Email Notifications" subtitle="Receive receipts and summaries via email" value={notifications.emailNotifications} onChange={(value) => setNotifications({ ...notifications, emailNotifications: value })} />
            <SettingRow title="SMS Notifications" subtitle="Urgent alerts via text message" value={notifications.smsNotifications} onChange={(value) => setNotifications({ ...notifications, smsNotifications: value })} />
            <SettingRow title="Push Notifications" subtitle="Real-time app notifications" value={notifications.pushNotifications} onChange={(value) => setNotifications({ ...notifications, pushNotifications: value })} />
            <SettingRow title="Booking Reminders" subtitle="Alerts before your booking starts or ends" value={notifications.bookingReminders} onChange={(value) => setNotifications({ ...notifications, bookingReminders: value })} />
          </View>
          <Pressable onPress={() => showMessage('Notifications Updated', 'Notification settings updated.')} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Save Notification Settings</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  if (activePage === 'preferences') {
    return (
      <View style={styles.page}>
        <Header title="App Preferences" subtitle="Customize your app experience" onBack={() => setActivePage(null)} />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <Text style={styles.label}>Language</Text>
            <View style={styles.segmentRow}>
              {['English', 'Filipino', 'Spanish', 'French'].map((language) => (
                <Pressable key={language} onPress={() => setPreferences({ ...preferences, language })} style={[styles.segment, preferences.language === language ? styles.segmentActive : null]}>
                  <Text style={[styles.segmentText, preferences.language === language ? styles.segmentTextActive : null]}>{language}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.label}>Appearance</Text>
            <View style={styles.segmentRow}>
              {['light', 'dark'].map((theme) => (
                <Pressable key={theme} onPress={() => setPreferences({ ...preferences, theme })} style={[styles.segment, preferences.theme === theme ? styles.segmentActive : null]}>
                  <Text style={[styles.segmentText, preferences.theme === theme ? styles.segmentTextActive : null]}>{theme.charAt(0).toUpperCase() + theme.slice(1)}</Text>
                </Pressable>
              ))}
            </View>
            <SettingRow title="High Contrast" subtitle="Make text easier to read" value={preferences.highContrast} onChange={(value) => setPreferences({ ...preferences, highContrast: value })} />
          </View>
          <Pressable onPress={() => showMessage('Preferences Saved', 'App preferences saved successfully.')} style={styles.darkButton}>
            <Text style={styles.primaryButtonText}>Save All Preferences</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  const pages = [
    { id: 'payment-methods' as const, label: 'Payment Methods', description: 'Manage your saved cards and e-wallets', icon: 'credit-card', color: COLORS.primary },
    { id: 'security' as const, label: 'Security & Login', description: 'Update your password and secure your account', icon: 'shield', color: COLORS.success },
    { id: 'notifications' as const, label: 'Notifications', description: 'Manage alerts, reminders, and promos', icon: 'notifications', color: '#9333EA' },
    { id: 'preferences' as const, label: 'App Preferences', description: 'Configure language, theme, and accessibility', icon: 'tune', color: '#2563EB' },
  ];

  return (
    <View style={styles.page}>
      <View>
        <Text style={styles.pageTitle}>Settings</Text>
        <Text style={styles.pageSubtitle}>Manage your account configuration</Text>
      </View>
      <View style={styles.overview}>
        {pages.map((page) => (
          <Pressable key={page.id} onPress={() => setActivePage(page.id)} style={styles.overviewItem}>
            <View style={[styles.iconBubble, { backgroundColor: page.color }]}>
              <MaterialIcons name={page.icon as never} size={22} color={COLORS.surface} />
            </View>
            <View style={styles.flexOne}>
              <Text style={styles.itemTitle}>{page.label}</Text>
              <Text style={styles.itemSubtitle}>{page.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.subtle} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  page: { gap: 16 },
  pageHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: { width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  pageTitle: { fontSize: 30, fontWeight: '800', color: COLORS.text },
  pageSubtitle: { fontSize: 14, color: COLORS.muted },
  scrollContent: { gap: 14, paddingBottom: 24 },
  confirmedBanner: { backgroundColor: COLORS.navy, borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  confirmedLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '800', textTransform: 'uppercase' },
  confirmedValue: { fontSize: 16, color: COLORS.primary, fontWeight: '800', marginTop: 2 },
  optionCard: { backgroundColor: COLORS.surface, borderRadius: 20, borderWidth: 2, borderColor: COLORS.border, overflow: 'hidden' },
  optionCardActive: { borderColor: COLORS.primary },
  optionHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  optionBody: { borderTopWidth: 1, borderTopColor: COLORS.border, padding: 16, gap: 12 },
  iconBubble: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  itemSubtitle: { fontSize: 12, color: COLORS.muted, marginTop: 2, lineHeight: 18 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, color: COLORS.text, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  card: { backgroundColor: COLORS.surface, borderRadius: 24, borderWidth: 1, borderColor: COLORS.border, padding: 18, gap: 12 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 6 },
  dangerCard: { backgroundColor: '#FEF2F2', borderColor: '#FECACA', borderWidth: 1, borderRadius: 22, padding: 18, gap: 10 },
  dangerTitle: { fontSize: 16, fontWeight: '800', color: '#B91C1C' },
  dangerText: { fontSize: 13, color: '#DC2626' },
  dangerButton: { alignSelf: 'flex-start', borderWidth: 2, borderColor: '#FECACA', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10 },
  dangerButtonText: { color: '#DC2626', fontWeight: '800', fontSize: 13 },
  primaryButton: { backgroundColor: COLORS.primary, borderRadius: 18, paddingVertical: 16, alignItems: 'center' },
  darkButton: { backgroundColor: COLORS.navy, borderRadius: 18, paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: COLORS.surface, fontSize: 14, fontWeight: '800' },
  label: { fontSize: 11, color: COLORS.subtle, fontWeight: '800', textTransform: 'uppercase' },
  segmentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segment: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: COLORS.surface },
  segmentActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  segmentText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  segmentTextActive: { color: COLORS.surface },
  overview: { backgroundColor: COLORS.surface, borderRadius: 28, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  overviewItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: COLORS.border },
});
