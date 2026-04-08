import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, Image } from 'react-native';

import { COLORS, quickTags } from '@features/customer/data';
import type { LocationItem, TutorialStep, VehicleFormData, VehicleType } from '@features/customer/types';
import { showMessage } from '@features/customer/utils';

export function TutorialModal({
  visible,
  steps,
  onClose,
  onStepChange,
  spotlightRect,
}: {
  visible: boolean;
  steps: TutorialStep[];
  onClose: () => void;
  onStepChange?: (index: number) => void;
  spotlightRect?: { x: number; y: number; width: number; height: number } | null;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (visible) setIndex(0);
  }, [visible]);

  useEffect(() => {
    if (visible) {
      onStepChange?.(index);
    }
  }, [index, onStepChange, visible]);

  if (!visible) return null;
  const step = steps[index]!;
  const last = index === steps.length - 1;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        {spotlightRect ? (
          <>
            <View style={[styles.scrimBlock, { top: 0, left: 0, right: 0, height: Math.max(0, spotlightRect.y - 12) }]} />
            <View style={[styles.scrimBlock, { top: Math.max(0, spotlightRect.y - 12), left: 0, width: Math.max(0, spotlightRect.x - 12), height: spotlightRect.height + 24 }]} />
            <View
              style={[
                styles.scrimBlock,
                {
                  top: Math.max(0, spotlightRect.y - 12),
                  left: spotlightRect.x + spotlightRect.width + 12,
                  right: 0,
                  height: spotlightRect.height + 24,
                },
              ]}
            />
            <View
              style={[
                styles.scrimBlock,
                {
                  top: spotlightRect.y + spotlightRect.height + 12,
                  left: 0,
                  right: 0,
                  bottom: 0,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.spotlightGlow,
                {
                  left: spotlightRect.x - 16,
                  top: spotlightRect.y - 16,
                  width: spotlightRect.width + 32,
                  height: spotlightRect.height + 32,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.spotlightBorder,
                {
                  left: spotlightRect.x - 12,
                  top: spotlightRect.y - 12,
                  width: spotlightRect.width + 24,
                  height: spotlightRect.height + 24,
                },
              ]}
            />
          </>
        ) : null}
        <View style={[styles.tutorialShell, spotlightRect ? styles.tutorialShellLower : null]}>
          <View style={styles.mascotWrap}>
            <Image source={{ uri: step.mascot }} style={styles.tutorialImage} resizeMode="contain" />
          </View>
          <View style={styles.card}>
            <View style={styles.tutorialTopRow}>
              <View style={styles.badge}><Text style={styles.badgeText}>Step {index + 1} / {steps.length}</Text></View>
              <Pressable onPress={onClose} style={styles.close}><Ionicons name="close" size={18} color={COLORS.subtle} /></Pressable>
            </View>
            <View style={styles.dotRow}>
              {steps.map((_, i) => <View key={i} style={[styles.dot, i === index ? styles.dotActive : null]} />)}
            </View>
            <Text style={styles.title}>{step.title}</Text>
            <Text style={styles.description}>{step.description}</Text>
            <View style={styles.footer}>
              <Pressable onPress={() => setIndex((current) => Math.max(0, current - 1))} disabled={index === 0}>
                <Text style={[styles.back, index === 0 ? styles.backDisabled : null]}>Back</Text>
              </Pressable>
              <Pressable onPress={last ? onClose : () => setIndex((current) => current + 1)} style={styles.primaryButton}>
                <Text style={styles.primaryText}>{last ? 'Got it' : 'Next'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function LocationModal({
  visible,
  locations,
  onClose,
  onSelect,
}: {
  visible: boolean;
  locations: LocationItem[];
  onClose: () => void;
  onSelect: (location: string) => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetTitle}>Select Location</Text>
              <Text style={styles.sheetSubtitle}>Choose a parking facility near you</Text>
            </View>
            <Pressable onPress={onClose} style={styles.close}><Ionicons name="close" size={22} color={COLORS.subtle} /></Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.sheetContent}>
            {locations.map((location) => (
              <Pressable key={location.id} onPress={() => onSelect(location.name)} style={styles.locationCard}>
                <View style={styles.locationIcon}><Ionicons name="location" size={18} color={COLORS.primary} /></View>
                <View style={styles.flexOne}>
                  <Text style={styles.locationTitle}>{location.name}</Text>
                  <Text style={styles.locationAddress}>{location.address}</Text>
                  <Text style={styles.locationDistance}>{location.distance}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function VehicleModal({
  visible,
  formData,
  setFormData,
  isEditing,
  onClose,
  onSave,
}: {
  visible: boolean;
  formData: VehicleFormData;
  setFormData: (value: VehicleFormData) => void;
  isEditing: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  const vehicleTypes: { value: VehicleType; label: string; emoji: string }[] = [
    { value: 'sedan', label: 'Sedan', emoji: '🚗' },
    { value: 'suv', label: 'SUV', emoji: '🚙' },
    { value: 'truck', label: 'Truck', emoji: '🛻' },
    { value: 'motorcycle', label: 'Motorcycle', emoji: '🏍️' },
  ];

  const uploadDocument = async (field: 'orDoc' | 'crDoc') => {
    const result = await DocumentPicker.getDocumentAsync({ multiple: false, type: ['application/pdf', 'image/*'], copyToCacheDirectory: false });
    if (result.canceled || !result.assets[0]) return;
    setFormData({ ...formData, [field]: result.assets[0].name });
    showMessage('Document Selected', `${field === 'orDoc' ? 'OR' : 'CR'} selected successfully.`);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.sheetOverlay}>
        <View style={styles.vehicleSheet}>
          <View style={styles.dragHandle} />
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.vehicleSheetTitle}>{isEditing ? 'Edit Vehicle' : 'Add Vehicle'}</Text>
              <Text style={styles.vehicleSheetSubtitle}>{isEditing ? 'Update your vehicle details' : 'Register a new vehicle to your account'}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.close}><Ionicons name="close" size={22} color={COLORS.subtle} /></Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.sheetContent}>
            <View style={styles.row}>
              <View style={styles.flexOne}>
                <Text style={styles.label}>Brand</Text>
                <TextInput value={formData.brand} onChangeText={(value) => setFormData({ ...formData, brand: value })} style={styles.vehicleInput} placeholder="Toyota" placeholderTextColor="#C4CAD4" />
              </View>
              <View style={styles.flexOne}>
                <Text style={styles.label}>Model</Text>
                <TextInput value={formData.model} onChangeText={(value) => setFormData({ ...formData, model: value })} style={styles.vehicleInput} placeholder="Vios" placeholderTextColor="#C4CAD4" />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.flexOne}>
                <Text style={styles.label}>Color</Text>
                <TextInput value={formData.color} onChangeText={(value) => setFormData({ ...formData, color: value })} style={styles.vehicleInput} placeholder="Silver" placeholderTextColor="#C4CAD4" />
              </View>
              <View style={styles.flexOne}>
                <Text style={styles.label}>Plate No.</Text>
                <TextInput value={formData.plateNumber} onChangeText={(value) => setFormData({ ...formData, plateNumber: value.toUpperCase() })} style={styles.vehicleInput} placeholder="ABC 1234" placeholderTextColor="#C4CAD4" />
              </View>
            </View>
            <View>
              <Text style={styles.label}>Vehicle Type</Text>
              <View style={styles.typeGrid}>
                {vehicleTypes.map((item) => (
                  <Pressable key={item.value} onPress={() => setFormData({ ...formData, type: item.value })} style={[styles.typeChip, formData.type === item.value ? styles.typeChipActive : null]}>
                    <Text style={styles.typeEmoji}>{item.emoji}</Text>
                    <Text style={[styles.typeText, formData.type === item.value ? styles.typeTextActive : null]}>{item.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.row}>
              <Pressable onPress={() => void uploadDocument('orDoc')} style={styles.uploadCard}>
                <MaterialCommunityIcons name={formData.orDoc ? 'check-circle' : 'upload'} size={20} color={formData.orDoc ? COLORS.success : '#94A3B8'} />
                <Text style={styles.uploadTitle}>{formData.orDoc ? 'OR Uploaded' : 'Upload OR'}</Text>
                {formData.orDoc ? <Text style={styles.uploadFile}>{formData.orDoc}</Text> : null}
              </Pressable>
              <Pressable onPress={() => void uploadDocument('crDoc')} style={styles.uploadCard}>
                <MaterialCommunityIcons name={formData.crDoc ? 'check-circle' : 'upload'} size={20} color={formData.crDoc ? COLORS.success : '#94A3B8'} />
                <Text style={styles.uploadTitle}>{formData.crDoc ? 'CR Uploaded' : 'Upload CR'}</Text>
                {formData.crDoc ? <Text style={styles.uploadFile}>{formData.crDoc}</Text> : null}
              </Pressable>
            </View>
          </ScrollView>
          <View style={styles.vehicleFooter}>
            <Pressable onPress={onClose} style={styles.vehicleCancelButton}><Text style={styles.vehicleCancelText}>Cancel</Text></Pressable>
            <Pressable onPress={onSave} style={styles.vehicleSaveButton}><Text style={styles.primaryText}>{isEditing ? 'Save Changes' : 'Add Vehicle'}</Text></Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function RateAndReviewModal({
  visible,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { rating: number; comment: string; selectedTags: string[] }) => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    if (!visible) {
      setRating(0);
      setComment('');
      setSelectedTags([]);
    }
  }, [visible]);

  const toggleTag = (tag: string) => {
    setSelectedTags((current) => (current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]));
  };

  const submit = () => {
    if (rating === 0) {
      showMessage('Rating Required', 'Please select a star rating to continue.');
      return;
    }
    onSubmit({ rating, comment, selectedTags });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.fullscreen}>
        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.sheetTitle}>Rate & Review</Text>
            <Text style={styles.sheetSubtitle}>Share your parking experience</Text>
          </View>
          <Pressable onPress={onClose} style={styles.close}><Ionicons name="close" size={22} color={COLORS.subtle} /></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.sheetContent}>
          <View style={styles.cardBody}>
            <Text style={styles.sheetTitle}>How was your stay?</Text>
            <Text style={styles.sheetSubtitle}>Your review helps the community find the best spots.</Text>
            <View style={styles.ratingBox}>
              <View style={styles.starRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable key={star} onPress={() => setRating(star)}>
                    <Ionicons name={star <= rating ? 'star' : 'star-outline'} size={34} color={star <= rating ? COLORS.primary : '#CBD5E1'} />
                  </Pressable>
                ))}
              </View>
              <Text style={styles.ratingLabel}>{rating === 0 ? 'Tap to Rate' : ['Awful', 'Average', 'Good', 'Great', 'Exceptional'][rating - 1]}</Text>
            </View>
            <Text style={styles.label}>What stood out?</Text>
            <View style={styles.tagsWrap}>
              {quickTags.map((tag) => (
                <Pressable key={tag} onPress={() => toggleTag(tag)} style={[styles.tagChip, selectedTags.includes(tag) ? styles.tagChipActive : null]}>
                  <Text style={[styles.tagText, selectedTags.includes(tag) ? styles.tagTextActive : null]}>{tag}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.label}>Written Feedback</Text>
            <TextInput value={comment} onChangeText={setComment} multiline style={styles.textArea} placeholder="Tell us about the parking conditions..." placeholderTextColor={COLORS.subtle} />
            <View style={styles.footer}>
              <Pressable onPress={onClose} style={styles.secondaryButton}><Text style={styles.secondaryText}>Cancel</Text></Pressable>
              <Pressable onPress={submit} style={styles.primaryButtonFlex}><Text style={styles.primaryText}>Submit Review</Text></Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(15,25,40,0.46)', justifyContent: 'center', padding: 16 },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,25,40,0.46)',
    justifyContent: 'flex-end',
  },
  scrimBlock: { position: 'absolute', backgroundColor: 'rgba(15,25,40,0.46)' },
  spotlightGlow: {
    position: 'absolute',
    borderRadius: 26,
    backgroundColor: 'rgba(238,107,32,0.16)',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.42,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  spotlightBorder: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: COLORS.primary,
    borderRadius: 22,
    backgroundColor: 'transparent',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  tutorialShell: { width: '100%', alignItems: 'center' },
  tutorialShellLower: { justifyContent: 'flex-end', paddingTop: 170 },
  mascotWrap: { position: 'absolute', top: -44, zIndex: 2, width: 108, height: 108, alignItems: 'center', justifyContent: 'center' },
  card: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 34,
    paddingBottom: 20,
    gap: 16,
    overflow: 'visible',
    shadowColor: '#0F172A',
    shadowOpacity: 0.18,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  tutorialTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  close: { padding: 4 },
  tutorialImage: { width: 108, height: 108 },
  badge: { alignSelf: 'center', backgroundColor: '#FFF3EA', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  badgeText: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  title: { fontSize: 17, fontWeight: '800', color: COLORS.text, lineHeight: 24 },
  description: { fontSize: 14, color: COLORS.muted, lineHeight: 24 },
  dotRow: { flexDirection: 'row', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#D1D5DB' },
  dotActive: { width: 24, backgroundColor: COLORS.primary },
  footer: { flexDirection: 'row', gap: 12, justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 14, marginTop: 2 },
  back: { color: '#9CA3AF', fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  backDisabled: { color: '#D1D5DB' },
  primaryButton: { backgroundColor: COLORS.primary, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12, shadowColor: COLORS.primary, shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  primaryButtonFlex: { flex: 1, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  primaryText: { color: COLORS.surface, fontSize: 14, fontWeight: '800' },
  secondaryButton: { flex: 1, borderWidth: 2, borderColor: COLORS.border, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  secondaryText: { color: COLORS.muted, fontSize: 14, fontWeight: '800' },
  sheet: { backgroundColor: COLORS.surface, borderRadius: 28, maxHeight: '88%', overflow: 'hidden' },
  vehicleSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    maxHeight: '72%',
    overflow: 'hidden',
    paddingTop: 8,
    shadowColor: '#0F172A',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
    borderTopWidth: 2,
    borderTopColor: COLORS.primary,
  },
  dragHandle: {
    alignSelf: 'center',
    width: 46,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
    marginTop: 2,
    marginBottom: 2,
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 20, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  sheetTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  sheetSubtitle: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  vehicleSheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text, lineHeight: 22 },
  vehicleSheetSubtitle: { fontSize: 13, color: '#7B8794', marginTop: 2, fontWeight: '600' },
  sheetContent: { padding: 20, gap: 12 },
  locationCard: { flexDirection: 'row', gap: 12, backgroundColor: '#F9FAFB', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#F3F4F6' },
  locationIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#FFF3EA', alignItems: 'center', justifyContent: 'center' },
  locationTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  locationAddress: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  locationDistance: { fontSize: 12, color: COLORS.primary, fontWeight: '700', marginTop: 6 },
  row: { flexDirection: 'row', gap: 12 },
  label: { fontSize: 12, color: '#98A2B3', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, color: COLORS.text, fontWeight: '600' },
  vehicleInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#D9DEE7',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: {
    width: '23%',
    minWidth: 72,
    borderWidth: 1,
    borderColor: '#E5EAF1',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    alignItems: 'center',
    paddingVertical: 12,
    gap: 4,
  },
  typeChipActive: { borderColor: COLORS.primary, backgroundColor: '#FFF7F2' },
  typeEmoji: { fontSize: 20 },
  typeText: { fontSize: 10, fontWeight: '700', color: '#7B8794' },
  typeTextActive: { color: COLORS.primary },
  uploadCard: {
    flex: 1,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#D9DEE7',
    borderRadius: 16,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 18,
    gap: 6,
    backgroundColor: '#FBFCFD',
  },
  uploadTitle: { fontSize: 11, fontWeight: '700', color: '#7B8794' },
  uploadFile: { fontSize: 10, color: COLORS.success, textAlign: 'center' },
  fullscreen: { flex: 1, backgroundColor: '#F8FAFC' },
  cardBody: { backgroundColor: COLORS.surface, borderRadius: 24, borderWidth: 1, borderColor: COLORS.border, padding: 18, gap: 14 },
  ratingBox: { backgroundColor: '#F8FAFC', borderRadius: 20, padding: 16, alignItems: 'center', gap: 10 },
  starRow: { flexDirection: 'row', gap: 10 },
  ratingLabel: { fontSize: 11, fontWeight: '800', color: COLORS.text, textTransform: 'uppercase' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: COLORS.surface },
  tagChipActive: { borderColor: COLORS.navy, backgroundColor: COLORS.navy },
  tagText: { color: COLORS.muted, fontSize: 11, fontWeight: '700' },
  tagTextActive: { color: COLORS.surface },
  textArea: { minHeight: 110, textAlignVertical: 'top', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 14, color: COLORS.text, fontSize: 14 },
  vehicleFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
    backgroundColor: COLORS.surface,
  },
  vehicleCancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D9DEE7',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  vehicleCancelText: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
  vehicleSaveButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
});
