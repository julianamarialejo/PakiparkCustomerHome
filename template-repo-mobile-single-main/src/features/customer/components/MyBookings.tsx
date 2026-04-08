import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, Share, StyleSheet, Text, TextInput, View, Linking } from 'react-native';

import { COLORS } from '@features/customer/data';
import type { Booking, BookingStatus } from '@features/customer/types';
import { showMessage } from '@features/customer/utils';

function StatusChip({ status }: { status: Booking['status'] }) {
  const config =
    status === 'active'
      ? { bg: '#DCFCE7', color: '#15803D', label: 'Active', icon: 'checkmark-circle' as const }
      : status === 'completed'
        ? { bg: '#E5E7EB', color: '#4B5563', label: 'Completed', icon: 'checkmark-circle-outline' as const }
        : { bg: '#FEE2E2', color: '#DC2626', label: 'Cancelled', icon: 'close-circle' as const };

  return (
    <View style={[styles.statusChip, { backgroundColor: config.bg }]}>
      <Ionicons name={config.icon} size={12} color={config.color} />
      <Text style={[styles.statusChipText, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

function BookingDetailsModal({
  booking,
  visible,
  onClose,
  onCancel,
}: {
  booking: Booking | null;
  visible: boolean;
  onClose: () => void;
  onCancel: (id: string) => void;
}) {
  if (!visible || !booking) return null;

  const plateMatch = booking.vehicle.match(/\(([^)]+)\)/);
  const plate = plateMatch ? plateMatch[1] : booking.vehicle;
  const vehicleLabel = booking.vehicle.replace(/\s*\([^)]*\)/, '');

  const shareReceipt = async () => {
    await Share.share({
      message: `PAKIPARK RECEIPT\nRef No.: ${booking.reference}\nLocation: ${booking.location}\nDate: ${booking.date}\nTime: ${booking.time}\nVehicle: ${booking.vehicle}\nAmount Paid: P${booking.amount}`,
    });
  };

  const shareBooking = async () => {
    await Share.share({ message: `My parking booking at ${booking.location} on ${booking.date} (${booking.time}) — Ref: ${booking.reference}` });
  };

  const openMaps = async () => {
    const query = encodeURIComponent(`${booking.location}, ${booking.address}`);
    await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const openSupport = async () => {
    await Linking.openURL(`mailto:support@pakipark.com?subject=${encodeURIComponent(`Booking Support - ${booking.reference}`)}`);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.detailScreen}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailTitle}>Booking Details</Text>
          <Pressable onPress={onClose}><Ionicons name="close" size={22} color={COLORS.subtle} /></Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.detailContent}>
          <View style={[styles.banner, booking.status === 'cancelled' ? styles.bannerCancelled : booking.status === 'completed' ? styles.bannerCompleted : null]}>
            <View>
              <Text style={styles.bannerLabel}>Status</Text>
              <Text style={styles.bannerValue}>{booking.status === 'active' ? 'Upcoming' : booking.status === 'completed' ? 'Completed' : 'Cancelled'}</Text>
            </View>
            <View>
              <Text style={styles.bannerLabel}>Ref No.</Text>
              <Text style={styles.bannerRef}>{booking.reference}</Text>
            </View>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.cardTitle}>{booking.location}</Text>
            <Text style={styles.cardSub}>{booking.address}</Text>
            <View style={styles.miniGrid}>
              <View style={styles.miniCard}>
                <Text style={styles.miniLabel}>Spot Number</Text>
                <Text style={styles.miniValue}>{booking.spot}</Text>
              </View>
              <View style={styles.miniCard}>
                <Text style={styles.miniLabel}>Schedule</Text>
                <Text style={styles.cardInfo}>{booking.date}</Text>
                <Text style={styles.cardInfo}>{booking.time}</Text>
              </View>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={[styles.detailCard, styles.flexOne]}>
              <Text style={styles.miniLabel}>Vehicle</Text>
              <Text style={styles.plate}>{plate}</Text>
              <Text style={styles.cardSub}>{vehicleLabel}</Text>
            </View>
            <View style={[styles.amountCard, styles.flexOne]}>
              <Text style={styles.amountLabel}>Amount Paid</Text>
              <Text style={styles.amountValue}>P{booking.amount}</Text>
              <Text style={styles.amountSuccess}>Transaction Success</Text>
            </View>
          </View>

          {booking.status === 'active' ? (
            <Pressable onPress={() => onCancel(booking.id)} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel Booking</Text>
            </Pressable>
          ) : null}
        </ScrollView>

        <View style={styles.actionBar}>
          <Pressable onPress={() => void shareReceipt()} style={styles.actionButton}>
            <Ionicons name="download-outline" size={16} color={COLORS.muted} />
            <Text style={styles.actionText}>Receipt</Text>
          </Pressable>
          <Pressable onPress={() => void shareBooking()} style={styles.actionButton}>
            <Ionicons name="share-social-outline" size={16} color={COLORS.muted} />
            <Text style={styles.actionText}>Share</Text>
          </Pressable>
          <Pressable onPress={() => void openMaps()} style={styles.actionPrimary}>
            <Ionicons name="navigate" size={16} color={COLORS.surface} />
            <Text style={styles.actionPrimaryText}>Maps</Text>
          </Pressable>
          <Pressable onPress={() => void openSupport()} style={styles.actionButton}>
            <Ionicons name="headset-outline" size={16} color={COLORS.muted} />
            <Text style={styles.actionText}>Support</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export function MyBookings({
  bookings,
  setBookings,
}: {
  bookings: Booking[];
  setBookings: (updater: (current: Booking[]) => Booking[]) => void;
}) {
  const [activeFilter, setActiveFilter] = useState<BookingStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesFilter = activeFilter === 'all' || booking.status === activeFilter;
      const query = searchQuery.toLowerCase();
      const matchesSearch = booking.location.toLowerCase().includes(query) || booking.reference.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, bookings, searchQuery]);

  const cancelBooking = (id: string) => {
    setBookings((current) => current.map((booking) => (booking.id === id ? { ...booking, status: 'cancelled' } : booking)));
    setSelectedBooking((current) => (current?.id === id ? { ...current, status: 'cancelled' } : current));
    showMessage('Booking Updated', 'Booking cancelled successfully.');
  };

  const filters: BookingStatus[] = ['all', 'active', 'completed', 'cancelled'];

  return (
    <View style={styles.page}>
      <View>
        <Text style={styles.pageTitle}>My Bookings</Text>
        <Text style={styles.pageSubtitle}>Track and manage your parking reservations</Text>
      </View>

      <View style={styles.searchCard}>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={16} color={COLORS.subtle} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by location or reference..."
            style={styles.searchInput}
            placeholderTextColor={COLORS.subtle}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {filters.map((filter) => (
            <Pressable key={filter} onPress={() => setActiveFilter(filter)} style={[styles.filterChip, activeFilter === filter ? styles.filterChipActive : null]}>
              <Text style={[styles.filterText, activeFilter === filter ? styles.filterTextActive : null]}>{filter.charAt(0).toUpperCase() + filter.slice(1)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.list}>
        {filteredBookings.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="location-outline" size={32} color={COLORS.subtle} />
            <Text style={styles.emptyTitle}>No bookings found</Text>
            <Text style={styles.emptyText}>Try adjusting your search or filters.</Text>
          </View>
        ) : (
          filteredBookings.map((booking) => (
            <Pressable key={booking.id} onPress={() => { setSelectedBooking(booking); setDetailsOpen(true); }} style={styles.bookingCard}>
              <View style={styles.bookingTop}>
                <View style={styles.flexOne}>
                  <Text style={styles.bookingTitle}>{booking.location}</Text>
                  <Text style={styles.bookingAddress}>{booking.address}</Text>
                  <Text style={styles.bookingRef}>{booking.reference}</Text>
                </View>
                <StatusChip status={booking.status} />
              </View>
              <View style={styles.bookingDetails}>
                <Text style={styles.cardInfo}>Spot: {booking.spot}</Text>
                <Text style={styles.cardInfo}>Date: {booking.date}</Text>
                <Text style={styles.cardInfo}>Time: {booking.time}</Text>
                <Text style={styles.cardInfo}>Vehicle: {booking.vehicle}</Text>
              </View>
              <View style={styles.bookingBottom}>
                <Text style={styles.bookingPrice}>{booking.price}</Text>
                <View style={styles.bottomButtons}>
                  {booking.status === 'active' ? (
                    <Pressable onPress={() => cancelBooking(booking.id)} style={styles.cancelInline}>
                      <Text style={styles.cancelInlineText}>Cancel</Text>
                    </Pressable>
                  ) : null}
                  <Pressable onPress={() => { setSelectedBooking(booking); setDetailsOpen(true); }} style={styles.detailsInline}>
                    <Text style={styles.detailsInlineText}>Details</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          ))
        )}
      </View>

      <BookingDetailsModal booking={selectedBooking} visible={detailsOpen} onClose={() => setDetailsOpen(false)} onCancel={cancelBooking} />
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  page: { gap: 16 },
  pageTitle: { fontSize: 30, fontWeight: '800', color: COLORS.text },
  pageSubtitle: { fontSize: 14, color: COLORS.muted },
  searchCard: { backgroundColor: COLORS.surface, borderRadius: 24, borderWidth: 1, borderColor: COLORS.border, padding: 16, gap: 12 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F9FAFB', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14, color: COLORS.text },
  filterRow: { gap: 8 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#F3F4F6' },
  filterChipActive: { backgroundColor: COLORS.primary },
  filterText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: COLORS.surface },
  list: { gap: 12 },
  emptyCard: { backgroundColor: COLORS.surface, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', padding: 28, gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  emptyText: { fontSize: 12, color: COLORS.muted },
  bookingCard: { backgroundColor: COLORS.surface, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, padding: 16, gap: 12 },
  bookingTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  bookingTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  bookingAddress: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  bookingRef: { fontSize: 10, color: COLORS.subtle, marginTop: 4 },
  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 999, alignSelf: 'flex-start' },
  statusChipText: { fontSize: 11, fontWeight: '700' },
  bookingDetails: { gap: 6, backgroundColor: '#F9FAFB', borderRadius: 16, padding: 12 },
  cardInfo: { fontSize: 12, color: COLORS.text, fontWeight: '600' },
  bookingBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bookingPrice: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  bottomButtons: { flexDirection: 'row', gap: 8 },
  cancelInline: { backgroundColor: '#FEF2F2', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  cancelInlineText: { color: COLORS.danger, fontWeight: '700', fontSize: 12 },
  detailsInline: { backgroundColor: '#F3F4F6', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  detailsInlineText: { color: COLORS.muted, fontWeight: '700', fontSize: 12 },
  detailScreen: { flex: 1, backgroundColor: '#F8FAFC' },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  detailTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  detailContent: { padding: 16, gap: 14 },
  banner: { backgroundColor: COLORS.success, borderRadius: 22, padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bannerCompleted: { backgroundColor: COLORS.navy },
  bannerCancelled: { backgroundColor: COLORS.danger },
  bannerLabel: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.7)' },
  bannerValue: { fontSize: 24, fontWeight: '800', color: COLORS.surface },
  bannerRef: { fontSize: 14, fontWeight: '800', color: COLORS.surface, marginTop: 4 },
  detailCard: { backgroundColor: COLORS.surface, borderRadius: 24, borderWidth: 1, borderColor: COLORS.border, padding: 18, gap: 12 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  cardSub: { fontSize: 12, color: COLORS.muted },
  miniGrid: { flexDirection: 'row', gap: 12 },
  miniCard: { flex: 1, backgroundColor: '#F9FAFB', borderRadius: 16, padding: 14, gap: 4 },
  miniLabel: { fontSize: 10, color: COLORS.subtle, fontWeight: '800', textTransform: 'uppercase' },
  miniValue: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  infoRow: { flexDirection: 'row', gap: 12 },
  plate: { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: 1 },
  amountCard: { backgroundColor: COLORS.navy, borderRadius: 24, padding: 18, gap: 6 },
  amountLabel: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' },
  amountValue: { fontSize: 28, fontWeight: '800', color: COLORS.surface },
  amountSuccess: { fontSize: 10, color: '#4ADE80', fontWeight: '800', textTransform: 'uppercase' },
  cancelButton: { borderWidth: 2, borderColor: '#FECACA', borderRadius: 18, paddingVertical: 14, alignItems: 'center' },
  cancelButtonText: { color: COLORS.danger, fontWeight: '800', fontSize: 14 },
  actionBar: { flexDirection: 'row', gap: 8, borderTopWidth: 1, borderTopColor: COLORS.border, padding: 16 },
  actionButton: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, gap: 4 },
  actionPrimary: { flex: 1, backgroundColor: COLORS.primary, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, gap: 4 },
  actionText: { color: COLORS.muted, fontSize: 10, fontWeight: '700' },
  actionPrimaryText: { color: COLORS.surface, fontSize: 10, fontWeight: '700' },
});
