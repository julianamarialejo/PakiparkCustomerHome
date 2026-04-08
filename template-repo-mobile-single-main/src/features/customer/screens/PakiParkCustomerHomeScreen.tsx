import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutChangeEvent, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  availableLocations,
  COLORS,
  defaultCars,
  initialBookings,
  mascotMyBookings,
  mascotParkNow,
  mascotRateReview,
  recentBookings,
  STORAGE_KEYS,
  tutorialSteps,
} from '@features/customer/data';
import { CustomerSettings } from '@features/customer/components/CustomerSettings';
import { CustomerHeader, QuickActionCard, RecentBookings, VehicleManagement } from '@features/customer/components/HeaderSections';
import { LocationModal, RateAndReviewModal, TutorialModal, VehicleModal } from '@features/customer/components/CustomerModals';
import { MyBookings } from '@features/customer/components/MyBookings';
import type { AppTab, Booking, NotificationItem, TutorialTargetKey, Vehicle, VehicleFormData } from '@features/customer/types';
import { formatNowTime, getStoredJson, saveStoredJson, showMessage } from '@features/customer/utils';

export function PakiParkCustomerHomeScreen() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [showTutorial, setShowTutorial] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [editingCarIndex, setEditingCarIndex] = useState<number | null>(null);
  const [selectedCarIndex, setSelectedCarIndex] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [profile, setProfile] = useState({ name: 'Guest User', profilePic: null as string | null });
  const [cars, setCars] = useState<Vehicle[]>(defaultCars);
  const [bookings, setBookingsState] = useState<Booking[]>(initialBookings);
  const [carFormData, setCarFormData] = useState<VehicleFormData>({
    brand: '',
    model: '',
    color: '',
    plateNumber: '',
    type: 'sedan',
    orDoc: null,
    crDoc: null,
  });
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  const [spotlightLayouts, setSpotlightLayouts] = useState<Partial<Record<TutorialTargetKey, { x: number; y: number; width: number; height: number }>>>({});

  const unreadCount = notifications.filter((item) => !item.read).length;
  const activeTutorialTarget = tutorialSteps[tutorialStepIndex]?.targetKey ?? 'none';
  const spotlightRect = useMemo(
    () => (showTutorial && activeTutorialTarget !== 'none' ? spotlightLayouts[activeTutorialTarget] ?? null : null),
    [activeTutorialTarget, showTutorial, spotlightLayouts],
  );

  const captureLayout = useCallback(
    (key: TutorialTargetKey) => (event: LayoutChangeEvent) => {
      const { x, y, width, height } = event.nativeEvent.layout;
      setSpotlightLayouts((current) => ({ ...current, [key]: { x, y, width, height } }));
    },
    [],
  );

  useEffect(() => {
    void (async () => {
      const [tutorialValue, storedNotifications, profileName, profilePicture, storedCars] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.tutorial),
        getStoredJson<NotificationItem[]>(STORAGE_KEYS.notifications, []),
        AsyncStorage.getItem(STORAGE_KEYS.profileName),
        AsyncStorage.getItem(STORAGE_KEYS.profilePicture),
        getStoredJson<Vehicle[]>(STORAGE_KEYS.cars, defaultCars),
      ]);

      setShowTutorial(!tutorialValue);
      setNotifications(storedNotifications);
      setProfile({ name: profileName || 'Guest User', profilePic: profilePicture || null });
      setCars(storedCars.length > 0 ? storedCars : defaultCars);
    })();
  }, []);

  useEffect(() => {
    void saveStoredJson(STORAGE_KEYS.notifications, notifications);
  }, [notifications]);

  useEffect(() => {
    void saveStoredJson(STORAGE_KEYS.cars, cars);
  }, [cars]);

  const setBookings = useCallback((updater: (current: Booking[]) => Booking[]) => {
    setBookingsState((current) => updater(current));
  }, []);

  const pushNotification = useCallback((input: Omit<NotificationItem, 'id' | 'time' | 'read'>) => {
    setNotifications((current) => [{ ...input, id: Date.now().toString(), read: false, time: formatNowTime() }, ...current]);
  }, []);

  const finishTutorial = useCallback(() => {
    setShowTutorial(false);
    void AsyncStorage.setItem(STORAGE_KEYS.tutorial, 'true');
  }, []);

  const updateProfilePicture = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showMessage('Permission Required', 'Photo library permission is needed to update your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
    });

    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    const uri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
    setProfile((current) => ({ ...current, profilePic: uri }));
    await AsyncStorage.setItem(STORAGE_KEYS.profilePicture, uri);
    showMessage('Profile Updated', 'Profile picture updated successfully.');
  }, []);

  const saveCar = useCallback(() => {
    const cleanPlate = carFormData.plateNumber.trim().toUpperCase();
    const plateRegex = /^[A-Z0-9]{2,4}[ ]?[0-9]{3,4}$|^[A-Z0-9]{1,8}$/;
    if (!cleanPlate || cleanPlate.length < 4 || cleanPlate.length > 8 || !plateRegex.test(cleanPlate)) {
      return showMessage('Invalid Plate Number', 'Please enter a valid plate number.');
    }

    const payload = { ...carFormData, plateNumber: cleanPlate };
    setCars((current) => {
      if (editingCarIndex !== null) {
        return current.map((car, index) => (index === editingCarIndex ? payload : car));
      }
      return [...current, payload];
    });

    setShowVehicleModal(false);
    setEditingCarIndex(null);
    setCarFormData({ brand: '', model: '', color: '', plateNumber: '', type: 'sedan', orDoc: null, crDoc: null });
    showMessage('Vehicle Saved', 'Vehicle saved successfully.');
  }, [carFormData, editingCarIndex]);

  const deleteCar = useCallback((index: number) => {
    if (cars.length <= 1) {
      return showMessage('Cannot Delete', 'You must have at least one vehicle.');
    }

    setCars((current) => current.filter((_, carIndex) => carIndex !== index));
    setSelectedCarIndex((current) => (current >= cars.length - 1 ? 0 : current));
    showMessage('Vehicle Deleted', 'Vehicle deleted successfully.');
  }, [cars.length]);

  const selectLocation = useCallback((locationName: string) => {
    setSelectedLocation(locationName);
    setShowLocationModal(false);
    const activeCar = cars[selectedCarIndex] ?? cars[0] ?? defaultCars[0]!;
    pushNotification({
      type: 'confirmed',
      title: 'Booking Confirmed',
      message: `Your fixed booking at ${locationName} for ${activeCar.brand} ${activeCar.model} (${activeCar.plateNumber}) is confirmed.`,
    });

    const newBooking: Booking = {
      id: Date.now().toString(),
      reference: `PKP-${Date.now().toString().slice(-8)}`,
      location: locationName,
      address: availableLocations.find((item) => item.name === locationName)?.address ?? 'Selected location',
      spot: `A-${Math.floor(Math.random() * 20) + 1}`,
      date: 'April 8, 2026',
      time: '1:00 PM - 4:00 PM',
      vehicle: `${activeCar.brand} ${activeCar.model} (${activeCar.plateNumber})`,
      status: 'active',
      type: 'Fixed',
      price: 'P200',
      amount: 200,
    };

    setBookingsState((current) => [newBooking, ...current]);
    setActiveTab('bookings');
    showMessage('Booking Confirmed', `Your booking at ${locationName} has been created.`);
  }, [cars, pushNotification, selectedCarIndex]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((current) => current.map((item) => (item.id === id ? { ...item, read: true } : item)));
  }, []);

  const submitReview = useCallback((data: { rating: number; comment: string; selectedTags: string[] }) => {
    pushNotification({
      type: 'completed',
      title: 'Review Submitted',
      message: `Thanks for rating your parking experience ${data.rating} out of 5.`,
    });
    showMessage('Thank You', 'Your feedback has been submitted.');
  }, [pushNotification]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          {activeTab === 'home' ? (
            <>
              <View onLayout={captureLayout('guide')}>
                <CustomerHeader
                  userName={profile.name}
                  profilePicture={profile.profilePic}
                  unreadCount={unreadCount}
                  notifications={notifications}
                  onGuidePress={() => setShowTutorial(true)}
                  onReservePress={() => setShowLocationModal(true)}
                  onProfilePress={() => void updateProfilePicture()}
                  onNotificationPress={markNotificationRead}
                />
              </View>

              <View>
                <Text style={styles.heading}>Quick Actions</Text>
                <View style={styles.quickRow}>
                  <View onLayout={captureLayout('reserve')} style={styles.quickItem}>
                    <QuickActionCard title="Park Now" subtitle="Find a spot" mascot={mascotParkNow} onPress={() => setShowLocationModal(true)} variant="primary" />
                  </View>
                  <View onLayout={captureLayout('bookings')} style={styles.quickItem}>
                    <QuickActionCard title="Bookings" subtitle="View history" mascot={mascotMyBookings} onPress={() => setActiveTab('bookings')} variant="dark" />
                  </View>
                  <View onLayout={captureLayout('review')} style={styles.quickItem}>
                    <QuickActionCard title="Reviews" subtitle="Rate us" mascot={mascotRateReview} onPress={() => setShowReviewModal(true)} variant="light" />
                  </View>
                </View>
              </View>

              <View onLayout={captureLayout('vehicles')}>
                <VehicleManagement
                  cars={cars}
                  selectedCarIndex={selectedCarIndex}
                  onSelect={setSelectedCarIndex}
                  onAdd={() => {
                    setEditingCarIndex(null);
                    setCarFormData({ brand: '', model: '', color: '', plateNumber: '', type: 'sedan', orDoc: null, crDoc: null });
                    setShowVehicleModal(true);
                  }}
                  onEdit={(index) => {
                    const car = cars[index];
                    if (!car) {
                      return;
                    }
                    setEditingCarIndex(index);
                    setCarFormData(car);
                    setShowVehicleModal(true);
                  }}
                  onDelete={deleteCar}
                />
              </View>

              <RecentBookings items={recentBookings} onViewAll={() => setActiveTab('bookings')} />

              {selectedLocation ? (
                <View style={styles.locationBanner}>
                  <Text style={styles.locationBannerLabel}>Last Selected Location</Text>
                  <Text style={styles.locationBannerValue}>{selectedLocation}</Text>
                </View>
              ) : null}
            </>
          ) : null}

          {activeTab === 'bookings' ? <MyBookings bookings={bookings} setBookings={setBookings} /> : null}
          {activeTab === 'settings' ? <CustomerSettings /> : null}
        </ScrollView>

        <View style={styles.bottomNav}>
          {[
            { id: 'home' as const, label: 'Home', icon: 'home-outline' as const },
            { id: 'bookings' as const, label: 'Bookings', icon: 'calendar-outline' as const },
            { id: 'settings' as const, label: 'Settings', icon: 'settings-outline' as const },
          ].map((item) => {
            const active = activeTab === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setActiveTab(item.id)}
                style={styles.navItem}
                onLayout={item.id === 'settings' ? captureLayout('settings') : undefined}
              >
                <View style={[styles.navIconWrap, active ? styles.navIconWrapActive : null]}>
                  <Ionicons name={item.icon} size={active ? 20 : 18} color={active ? COLORS.primary : COLORS.subtle} />
                </View>
                <Text style={[styles.navLabel, active ? styles.navLabelActive : null]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <TutorialModal
        visible={showTutorial}
        steps={tutorialSteps}
        onClose={finishTutorial}
        onStepChange={setTutorialStepIndex}
        spotlightRect={spotlightRect}
      />
      <LocationModal visible={showLocationModal} locations={availableLocations} onClose={() => setShowLocationModal(false)} onSelect={selectLocation} />
      <VehicleModal visible={showVehicleModal} formData={carFormData} setFormData={setCarFormData} isEditing={editingCarIndex !== null} onClose={() => setShowVehicleModal(false)} onSave={saveCar} />
      <RateAndReviewModal visible={showReviewModal} onClose={() => setShowReviewModal(false)} onSubmit={submitReview} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 88, gap: 16 },
  heading: { fontSize: 13, fontWeight: '800', color: COLORS.text, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 30 },
  quickRow: { flexDirection: 'row', gap: 12 },
  quickItem: { flex: 1 },
  locationBanner: { backgroundColor: '#FFF3EA', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#FDE0CC' },
  locationBannerLabel: { fontSize: 11, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  locationBannerValue: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 4 },
  bottomNav: { position: 'absolute', bottom: -33, backgroundColor: 'rgba(255,255,255,0.96)', borderWidth: 1, borderColor: COLORS.border, borderRadius: 1, flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 20, paddingHorizontal: 8 },
  navItem: { flex: 1, alignItems: 'center', gap: 4 },
  navIconWrap: { width: 38, height: 32, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  navIconWrapActive: { backgroundColor: '#FFF3EA' },
  navLabel: { fontSize: 10, color: COLORS.subtle, fontWeight: '700' },
  navLabelActive: { color: COLORS.primary },
});
