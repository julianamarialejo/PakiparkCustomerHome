import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@features/customer/data';
import type { NotificationItem, Vehicle } from '@features/customer/types';

const pakiparkLogo = require('../../../../assets/pakipark-logo.png');

export function CustomerHeader({
  userName,
  profilePicture,
  unreadCount,
  notifications,
  onGuidePress,
  onReservePress,
  onProfilePress,
  onNotificationPress,
}: {
  userName: string;
  profilePicture: string | null;
  unreadCount: number;
  notifications: NotificationItem[];
  onGuidePress: () => void;
  onReservePress: () => void;
  onProfilePress: () => void;
  onNotificationPress: (id: string) => void;
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <View style={styles.headerCard}>
      <View style={styles.headerTop}>
        <Image source={pakiparkLogo} style={styles.brandLogo} resizeMode="contain" />
        <View style={styles.headerActions}>
          <Pressable onPress={onGuidePress} style={styles.iconButton}>
            <Ionicons name="help-circle-outline" size={20} color={COLORS.text} />
          </Pressable>
          <View style={styles.notificationWrap}>
            <Pressable onPress={() => setShowNotifications((current) => !current)} style={styles.iconButton}>
              <Ionicons name="notifications-outline" size={20} color={COLORS.text} />
              {unreadCount > 0 ? (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                </View>
              ) : null}
            </Pressable>
            {showNotifications ? (
              <View style={styles.notificationPopup}>
                <View style={styles.notificationPopupHeader}>
                  <Text style={styles.notificationPopupTitle}>Notifications</Text>
                  <Pressable onPress={() => setShowNotifications(false)}>
                    <Ionicons name="close" size={16} color={COLORS.subtle} />
                  </Pressable>
                </View>
                {notifications.length > 0 ? (
                  <View style={styles.notificationPopupList}>
                    {notifications.slice(0, 3).map((notification) => (
                      <Pressable
                        key={notification.id}
                        onPress={() => {
                          onNotificationPress(notification.id);
                          setShowNotifications(false);
                        }}
                        style={styles.notificationPopupItem}
                      >
                        <View
                          style={[
                            styles.notificationDot,
                            {
                              backgroundColor: notification.read
                                ? '#D1D5DB'
                                : notification.type === 'confirmed'
                                  ? COLORS.success
                                  : notification.type === 'completed'
                                    ? '#2563EB'
                                    : COLORS.danger,
                            },
                          ]}
                        />
                        <View style={styles.flexOne}>
                          <Text style={styles.notificationTitle}>{notification.title}</Text>
                          <Text style={styles.notificationMessage}>{notification.message}</Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  <View style={styles.notificationEmpty}>
                    <Ionicons name="notifications-outline" size={34} color="#D1D5DB" />
                    <Text style={styles.notificationEmptyText}>No notifications yet</Text>
                  </View>
                )}
              </View>
            ) : null}
          </View>
          <Pressable onPress={onProfilePress} style={styles.avatar}>
            {profilePicture ? (
              <Image source={{ uri: profilePicture }} style={styles.avatarImage} />
            ) : (
              <Ionicons name="person-outline" size={22} color={COLORS.surface} />
            )}
          </Pressable>
          <Ionicons name="chevron-down" size={16} color={COLORS.subtle} />
        </View>
      </View>

      <View style={styles.headerTextWrap}>
        <Text style={styles.headerTitle}>Welcome, {userName}!</Text>
        <Text style={styles.headerSubtitle}>Ready to park? Let&apos;s find you a spot.</Text>
      </View>

      <Pressable onPress={onReservePress} style={styles.reserveButton}>
        <Text style={styles.reserveButtonText}>Reserve a Spot Now</Text>
      </Pressable>
    </View>
  );
}

export function QuickActionCard({
  title,
  subtitle,
  mascot,
  onPress,
  variant = 'light',
}: {
  title: string;
  subtitle: string;
  mascot: string;
  onPress: () => void;
  variant?: 'primary' | 'dark' | 'light';
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.quickActionCard,
        variant === 'primary' ? styles.quickActionCardPrimary : null,
        variant === 'dark' ? styles.quickActionCardDark : null,
      ]}
    >
      <Image source={{ uri: mascot }} style={styles.quickActionMascot} resizeMode="contain" />
      <Text
        style={[
          styles.quickActionTitle,
          variant === 'primary' || variant === 'dark' ? styles.quickActionTitleDark : null,
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.quickActionSubtitle,
          variant === 'primary' || variant === 'dark' ? styles.quickActionSubtitleDark : null,
        ]}
      >
        {subtitle}
      </Text>
    </Pressable>
  );
}

export function VehicleManagement({
  cars,
  selectedCarIndex,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
}: {
  cars: Vehicle[];
  selectedCarIndex: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.inlineRow}>
          <MaterialCommunityIcons name="car" size={20} color={COLORS.text} />
          <Text style={styles.sectionTitle}>My Vehicles</Text>
        </View>
        <Pressable onPress={onAdd} style={styles.smallButton}>
          <Ionicons name="add" size={16} color={COLORS.surface} />
          <Text style={styles.smallButtonText}>Add New</Text>
        </Pressable>
      </View>

      <View style={styles.verticalList}>
        {cars.map((car, index) => (
          <Pressable
            key={`${car.plateNumber}-${index}`}
            onPress={() => onSelect(index)}
            style={[styles.vehicleCard, index === selectedCarIndex ? styles.vehicleCardActive : null]}
          >
            <View style={styles.vehicleTop}>
              <View>
                <Text style={styles.vehicleName}>{car.brand} {car.model}</Text>
                <Text style={styles.vehicleMeta}>{car.color}</Text>
              </View>
              {index === selectedCarIndex ? (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>Active</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.plateNumber}>{car.plateNumber}</Text>
            <View style={styles.actionRow}>
              <Pressable onPress={() => onEdit(index)} style={styles.softButton}>
                <MaterialIcons name="edit" size={16} color={COLORS.muted} />
                <Text style={styles.softButtonText}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => onDelete(index)} style={styles.deleteButton}>
                <MaterialIcons name="delete-outline" size={16} color={COLORS.danger} />
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function RecentBookings({
  items,
  onViewAll,
}: {
  items: { loc: string; date: string; price: string }[];
  onViewAll: () => void;
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Bookings</Text>
        <Pressable onPress={onViewAll}>
          <Text style={styles.linkText}>View All</Text>
        </Pressable>
      </View>
      <View style={styles.verticalList}>
        {items.map((item) => (
          <View key={`${item.loc}-${item.date}`} style={styles.recentBookingCard}>
            <View style={styles.flexOne}>
              <View style={styles.inlineRow}>
                <Ionicons name="location" size={15} color={COLORS.primary} />
                <Text style={styles.recentBookingTitle}>{item.loc}</Text>
              </View>
              <View style={styles.inlineRow}>
                <Ionicons name="time-outline" size={12} color={COLORS.muted} />
                <Text style={styles.recentBookingMeta}>{item.date}</Text>
              </View>
            </View>
            <Text style={styles.recentBookingPrice}>P{item.price}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#ECEDEF',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 18,
    gap: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandLogo: { width: 72, height: 58 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconButton: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  notificationWrap: { position: 'relative' },
  notificationBadge: { position: 'absolute', top: -4, right: -4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  notificationBadgeText: { color: COLORS.surface, fontSize: 9, fontWeight: '800' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.navy, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  headerTextWrap: { gap: 2 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text, lineHeight: 36 },
  headerSubtitle: { fontSize: 14, color: COLORS.muted, lineHeight: 20 },
  reserveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.24,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  reserveButtonText: { color: COLORS.surface, fontSize: 15, fontWeight: '800' },
  notificationPopup: {
    position: 'absolute',
    top: 34,
    right: -12,
    width: 260,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8EBF0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    overflow: 'hidden',
    zIndex: 20,
  },
  notificationPopupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F4',
  },
  notificationPopupTitle: { fontSize: 15, color: COLORS.text, fontWeight: '700' },
  notificationPopupList: { padding: 10, gap: 10 },
  notificationPopupItem: { flexDirection: 'row', gap: 10, padding: 8, borderRadius: 12, backgroundColor: '#FAFBFC' },
  notificationEmpty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 28, paddingHorizontal: 16, gap: 8 },
  notificationEmptyText: { fontSize: 14, color: '#98A2B3', fontWeight: '600' },
  notificationItem: { flexDirection: 'row', gap: 10 },
  notificationDot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  notificationTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  notificationMessage: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  notificationTime: { fontSize: 10, color: COLORS.subtle, marginTop: 4 },
  quickActionCard: {
    flex: 1,
    minHeight: 94,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#E7E9EE',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 8,
    paddingBottom: 14,
    paddingTop: 40,
    gap: 4,
    shadowColor: '#0F172A',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  quickActionCardPrimary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.24,
  },
  quickActionCardDark: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.2,
  },
  quickActionMascot: { width: 84, height: 84, position: 'absolute', top: -30 },
  quickActionTitle: { fontSize: 12, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  quickActionTitleDark: { color: COLORS.surface },
  quickActionSubtitle: { fontSize: 10, color: '#98A2B3', textAlign: 'center', fontWeight: '700' },
  quickActionSubtitleDark: { color: 'rgba(255,255,255,0.7)' },
  sectionCard: { backgroundColor: COLORS.surface, borderRadius: 24, borderWidth: 1, borderColor: COLORS.border, padding: 18, gap: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  smallButton: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.navy, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10 },
  smallButtonText: { color: COLORS.surface, fontSize: 12, fontWeight: '700' },
  verticalList: { gap: 12 },
  vehicleCard: { borderWidth: 2, borderColor: '#E5E7EB', borderRadius: 20, padding: 16, gap: 12 },
  vehicleCardActive: { borderColor: COLORS.primary, backgroundColor: '#FFF7F2' },
  vehicleTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  vehicleName: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  vehicleMeta: { fontSize: 13, color: COLORS.muted, marginTop: 3 },
  activeBadge: { backgroundColor: COLORS.primary, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  activeBadgeText: { color: COLORS.surface, fontSize: 10, fontWeight: '800' },
  plateNumber: { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: 1 },
  actionRow: { flexDirection: 'row', gap: 10 },
  softButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#F3F4F6', borderRadius: 12, paddingVertical: 10 },
  softButtonText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  deleteButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#FEF2F2', borderRadius: 12, paddingVertical: 10 },
  deleteButtonText: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },
  linkText: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  recentBookingCard: { backgroundColor: '#F9FAFB', borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  recentBookingTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  recentBookingMeta: { fontSize: 12, color: COLORS.muted },
  recentBookingPrice: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
});
