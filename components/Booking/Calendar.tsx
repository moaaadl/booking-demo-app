import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Modal, Animated, PanResponder, Dimensions, StyleSheet, TextInput, Platform, KeyboardAvoidingView, } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Calendar as RNCalendar, LocaleConfig } from 'react-native-calendars';
import { CheckCircle2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from 'env';
import { getStyles, COLORS } from './Calendar.style';
import { Toast } from '../ui/Toast';
import { BackgroundOrbs } from 'components/BackgroundOrbs';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';

// ─── Configuration Locale ──────────────────────────────────────────
LocaleConfig.locales['fr'] = {
  monthNames: [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre',
  ],
  monthNamesShort: [
    'Jan.',
    'Fév.',
    'Mar.',
    'Avr.',
    'Mai',
    'Juin',
    'Juil.',
    'Août',
    'Sep.',
    'Oct.',
    'Nov.',
    'Déc.',
  ],
  dayNames: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  dayNamesShort: ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'],
  today: "Aujourd'hui",
};
LocaleConfig.locales['en'] = {
  monthNames: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  monthNamesShort: [
    'Jan.',
    'Feb.',
    'Mar.',
    'Apr.',
    'May',
    'Jun.',
    'Jul.',
    'Aug.',
    'Sep.',
    'Oct.',
    'Nov.',
    'Dec.',
  ],
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
  today: 'Today',
};
LocaleConfig.defaultLocale = 'fr';

// ─── Traductions ───────────────────────────────────────────────────
const translations = {
  Français: {
    bookSession: 'Réserver une séance',
    confirmed: 'Confirmé',
    pending: 'En attente',
    unavailable: 'Indisponible',
    instruction: "Le formulaire de réservation apparaît après la sélection d'une date",
    availableHours: 'Les heures disponibles',
    today: "aujourd'hui",
    tomorrow: 'demain',
    on: 'le',
    morning: 'Matin',
    swipeHours: 'Pivoter la liste pour voir plus des heures disponibles',
    afternoon: 'Après-midi',
    services: 'Services',
    swipeServices: 'Pivoter la liste pour voir plus des services disponibles',
    contactDetails: 'Coordonnées',
    lastName: 'Nom',
    lastNamePlaceholder: 'Votre nom',
    firstName: 'Prénom',
    firstNamePlaceholder: 'Votre prénom',
    phone: 'Téléphone',
    dateTime: 'Date et Heure',
    time: 'Heure',
    service: 'Service',
    confirmBooking: 'Confirmer la réservation',
    fillAllFields: 'Veuillez remplir tous les champs',
    bookingSuccess: 'Votre demande de réservation a été envoyée avec succès.',
    bookingError: 'Une erreur est survenue lors de la réservation.',
    phonePlaceholder: '6 00 00 00 00',
    pageSubtitle: 'Nouvelle',
    pageTitle: 'Réservation',
    userNotConnected: 'Erreur: Utilisateur non connecté ou informations client manquantes',
    invalidSlot: 'Créneau invalide',
  },
  English: {
    bookSession: 'Book a session',
    confirmed: 'Confirmed',
    pending: 'Pending',
    unavailable: 'Unavailable',
    instruction: 'The booking form appears after selecting a date',
    availableHours: 'Available hours',
    today: 'today',
    tomorrow: 'tomorrow',
    on: 'on',
    morning: 'Morning',
    swipeHours: 'Swipe to see more available hours',
    afternoon: 'Afternoon',
    services: 'Services',
    swipeServices: 'Swipe to see more available services',
    contactDetails: 'Contact Details',
    lastName: 'Last Name',
    lastNamePlaceholder: 'Your last name',
    firstName: 'First Name',
    firstNamePlaceholder: 'Your first name',
    phone: 'Phone',
    dateTime: 'Date & Time',
    time: 'Time',
    service: 'Service',
    confirmBooking: 'Confirm Booking',
    fillAllFields: 'Please fill in all fields',
    bookingSuccess: 'Your booking request has been sent successfully.',
    bookingError: 'An error occurred during booking.',
    phonePlaceholder: '6 00 00 00 00',
    pageSubtitle: 'New',
    pageTitle: 'Booking',
    userNotConnected: 'Error: User not connected or missing client information',
    invalidSlot: 'Invalid time slot',
  },
};

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Composant Calendar ────────────────────────────────────────────
export default function Calendar() {
  const { isDark, colors } = useTheme();
  const styles = getStyles(isDark);
  const { language } = useLanguage();
  const t = translations[language];

  useEffect(() => {
    LocaleConfig.defaultLocale = language === 'Français' ? 'fr' : 'en';
  }, [language]);

  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  // États
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<any | null>(null);
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [bookings, setBookings] = useState<{ date: string; status: number }[]>([]);

  // Créneaux
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [morningSlots, setMorningSlots] = useState<any[]>([]);
  const [afternoonSlots, setAfternoonSlots] = useState<any[]>([]);

  // Toast
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  // ─── Chargement Données ──────────────────────────────────────────
  useEffect(() => {
    const fetchInitData = async () => {
      try {
        const servicesResponse = await axios.get(`${BASE_URL}/api/services`);
        if (servicesResponse.data) setServices(servicesResponse.data);

        const token = await AsyncStorage.getItem('userToken');
        if (token) {
          const userResponse = await axios.get(`${BASE_URL}/api/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const user = userResponse.data?.data;
          if (user) {
            setUserInfo(user);
            setNom(user.last_name || '');
            setPrenom(user.first_name || '');
            setTelephone(user.telephone ? user.telephone.replace(/^0/, '') : '');
          }
        }
      } catch (_) {}
    };
    fetchInitData();
  }, []);

  const fetchMyBookings = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return;
      const response = await axios.get(`${BASE_URL}/api/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data) setBookings(response.data);
    } catch (_) {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchMyBookings();
    }, [fetchMyBookings])
  );
  useEffect(() => {
    if (!modalVisible) fetchMyBookings();
  }, [modalVisible, fetchMyBookings]);

  // ─── Gestion Calendrier ──────────────────────────────────────────
  const handleDayPress = async (day: any) => {
    const dateString = day.dateString;
    setSelectedDay(dateString);
    setAvailableSlots([]);
    setMorningSlots([]);
    setAfternoonSlots([]);

    try {
      const response = await axios.post(`${BASE_URL}/api/recuperation-horaire-disponible`, {
        date: dateString,
      });
      if (response.data && response.data.liste_horaire) {
        setToastVisible(false);
        const slots = response.data.liste_horaire.map((slot: any) => ({
          id: slot.heure_debut,
          time: `${formatTime(slot.heure_debut)} - ${formatTime(slot.heure_fin)}`,
          startTime: slot.heure_debut,
          endTime: slot.heure_fin,
          disabled: slot.disabled,
        }));
        setAvailableSlots(slots);
        setMorningSlots(slots.filter((s: any) => s.startTime < 720));
        setAfternoonSlots(slots.filter((s: any) => s.startTime >= 720));
        openModal();
      } else if (response.data.jour_non_programme) {
        showToast(t.unavailable, 'error');
        setSelectedDay('');
      }
    } catch (_) {
      showToast(t.unavailable, 'error');
    }
  };

  // ─── Modal Animation ─────────────────────────────────────────────
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const openModal = () => {
    setModalVisible(true);
    panY.setValue(SCREEN_HEIGHT);
    Animated.timing(panY, { toValue: 0, duration: 500, useNativeDriver: true }).start();
  };
  const closeModal = () => {
    Animated.timing(panY, { toValue: SCREEN_HEIGHT, duration: 300, useNativeDriver: true }).start(
      () => {
        setModalVisible(false);
        setSelectedDay('');
        setSelectedTime(null);
        setSelectedService(null);
        setAvailableSlots([]);
        setMorningSlots([]);
        setAfternoonSlots([]);
      }
    );
  };
  const handlePanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) panY.setValue(gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 150) closeModal();
        else Animated.spring(panY, { toValue: 0, useNativeDriver: true }).start();
      },
    })
  ).current;

  // ─── Marqueurs Calendrier ────────────────────────────────────────
  const getMarkedDates = () => {
    const marks: any = {};
    const confirmedDot = { key: 'confirmed', color: '#57d53b' };
    const pendingDot = { key: 'pending', color: '#FFA500' };
    const bookingsByDate: Record<string, number[]> = {};

    bookings.forEach((b) => {
      const date = b.date.split('T')[0];
      if (!bookingsByDate[date]) bookingsByDate[date] = [];
      bookingsByDate[date].push(b.status);
    });

    Object.keys(bookingsByDate).forEach((date) => {
      if (date < today) return;
      const statuses = bookingsByDate[date];
      const dots = [];
      if (statuses.includes(2)) dots.push(confirmedDot);
      if (statuses.includes(1)) dots.push(pendingDot);
      marks[date] = { dots };
    });

    if (selectedDay) {
      marks[selectedDay] = {
        ...(marks[selectedDay] || {}),
        selected: true,
        selectedColor: COLORS.primary,
        selectedTextColor: '#ffffff',
      };
    }
    return marks;
  };

  // ─── Auto Scroll Logique ─────────────────────────────────────────
  const morningScrollViewRef = useRef<ScrollView>(null);
  const afternoonScrollViewRef = useRef<ScrollView>(null);
  useEffect(() => {
    if (modalVisible) {
      setTimeout(() => {
        const ITEM_WIDTH = 190;
        const scrollList = (slots: any[], ref: React.RefObject<ScrollView | null>) => {
          const firstEnabledIndex = slots.findIndex((s) => !s.disabled);
          if (firstEnabledIndex === -1) ref.current?.scrollToEnd({ animated: true });
          else if (firstEnabledIndex > 0)
            ref.current?.scrollTo({ x: firstEnabledIndex * ITEM_WIDTH, animated: true });
          else ref.current?.scrollTo({ x: 0, animated: true });
        };
        scrollList(morningSlots, morningScrollViewRef);
        scrollList(afternoonSlots, afternoonScrollViewRef);
      }, 100);
    }
  }, [modalVisible]);

  // ─── Confirmation Réservation ────────────────────────────────────
  const handleConfirmBooking = async () => {
    if (!selectedDay || !selectedTime || !selectedService || !nom || !prenom || !telephone) {
      showToast(t.fillAllFields, 'error');
      return;
    }
    if (!userInfo || !userInfo.client) {
      showToast(t.userNotConnected, 'error');
      return;
    }

    try {
      const selectedSlot = availableSlots.find((s) => s.time === selectedTime);
      if (!selectedSlot) {
        showToast(t.invalidSlot, 'error');
        return;
      }

      const payload = {
        nomClient: nom,
        prenomClient: prenom,
        telephoneClient: `0${telephone}`,
        dateReservation: selectedDay,
        heureDebutEnMinute: selectedSlot.startTime,
        heureFinEnMinute: selectedSlot.endTime,
        service: selectedService.id_service,
        idClient: userInfo?.client?.id_client,
      };

      const token = await AsyncStorage.getItem('userToken');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const response = await axios.post(
        `${BASE_URL}/api/demander-reservation-user`,
        payload,
        config
      );

      if (response.status === 201) {
        showToast(t.bookingSuccess, 'success');
        setTimeout(() => closeModal(), 1000);
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || t.bookingError;
      showToast(errorMessage, 'error');
    }
  };

  // ─── Rendu ───────────────────────────────────────────────────────
  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: 56 }]}>
      <BackgroundOrbs />
      <Toast
        visible={toastVisible && !modalVisible}
        message={toastMessage}
        type={toastType}
        onHide={() => setToastVisible(false)}
      />
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 24,
          paddingVertical: 16,
          paddingTop: 16,
        }}>
        <View>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              color: colors.muted,
            }}>
            {t.pageSubtitle}
          </Text>
          <Text style={{ fontSize: 36, fontWeight: '900', color: colors.text }}>{t.pageTitle}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}>
        <View
          style={[
            styles.calendarSection,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}>
          <RNCalendar
            current={today}
            minDate={today}
            firstDay={1}
            key={`${isDark ? 'dark' : 'light'}-${language}`}
            onDayPress={handleDayPress}
            markingType={'multi-dot'}
            markedDates={getMarkedDates()}
            theme={{
              backgroundColor: colors.card,
              calendarBackground: colors.card,
              textSectionTitleColor: colors.muted,
              selectedDayBackgroundColor: colors.accent,
              selectedDayTextColor: '#ffffff',
              todayTextColor: colors.accent,
              dayTextColor: colors.text,
              textDisabledColor: colors.border,
              dotColor: COLORS.secondary,
              selectedDotColor: '#ffffff',
              arrowColor: colors.text,
              monthTextColor: colors.text,
              indicatorColor: colors.accent,
              textDayFontWeight: '500',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: 'bold',
              textDayFontSize: 14,
              textMonthFontSize: 18,
              textDayHeaderFontSize: 12,
            }}
          />
          <View style={[styles.legendContainer, { borderTopColor: colors.border }]}>
            <LegendItem color="#57d53b" text={t.confirmed} colors={colors} />
            <LegendItem color="#FFA500" text={t.pending} colors={colors} />
            <LegendItem color={colors.border} text={t.unavailable} colors={colors} />
          </View>
        </View>
        <Text style={[styles.helperText, { color: colors.muted }]}>{t.instruction}</Text>
      </ScrollView>

      {/* ─── Modal Créneaux ────────────────────────────────────────── */}
      <Modal
        animationType="none"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <View style={localStyles.overlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={closeModal}
            activeOpacity={1}
          />
          <Toast
            visible={toastVisible && modalVisible}
            message={toastMessage}
            type={toastType}
            onHide={() => setToastVisible(false)}
          />

          <Animated.View
            style={[
              styles.timeSection,
              localStyles.bottomSheet,
              { transform: [{ translateY: panY }], backgroundColor: colors.card },
            ]}>
            <View
              style={{ width: '100%', alignItems: 'center', paddingVertical: 10 }}
              {...handlePanResponder.panHandlers}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </View>

            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ flex: 1 }}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}>
              <ScrollView
                style={{ flex: 1 }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 24 }}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t.availableHours}{' '}
                  {selectedDay === today
                    ? t.today
                    : selectedDay === tomorrow
                      ? t.tomorrow
                      : `${t.on} ${selectedDay}`}
                </Text>

                <SectionGroup
                  title={t.morning}
                  icon="wb-sunny"
                  slots={morningSlots}
                  selectedTime={selectedTime}
                  setSelectedTime={setSelectedTime}
                  styles={styles}
                  isDark={isDark}
                  colors={colors}
                  helperText={t.swipeHours}
                  ref={morningScrollViewRef}
                />
                <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />
                <SectionGroup
                  title={t.afternoon}
                  icon="cloud-queue"
                  slots={afternoonSlots}
                  selectedTime={selectedTime}
                  setSelectedTime={setSelectedTime}
                  styles={styles}
                  isDark={isDark}
                  colors={colors}
                  helperText={t.swipeHours}
                  ref={afternoonScrollViewRef}
                />
                <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

                {/* Services */}
                <View
                  style={[
                    styles.sectionCard,
                    {
                      marginBottom: 16,
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}>
                  <View style={styles.timeGroupTitleContainer}>
                    <MaterialIcons name="spa" size={20} color={colors.muted} />
                    <Text style={[styles.timeGroupTitle, { color: colors.subtext }]}>
                      {t.services}
                    </Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.timeChipsContainer}>
                    {services.map((service) => (
                      <ServiceChip
                        key={service.id_service}
                        service={service}
                        selected={selectedService?.id_service === service.id_service}
                        onPress={() => setSelectedService(service)}
                        styles={styles}
                        isDark={isDark}
                      />
                    ))}
                  </ScrollView>
                  <Text style={[styles.scrollHelperText, { color: colors.muted }]}>
                    {t.swipeServices}
                  </Text>
                </View>

                <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

                {/* Coordonnées */}
                <View
                  style={[
                    styles.sectionCard,
                    {
                      marginBottom: 16,
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}>
                  <View style={styles.timeGroupTitleContainer}>
                    <MaterialIcons name="person" size={20} color={colors.muted} />
                    <Text style={[styles.timeGroupTitle, { color: colors.subtext }]}>
                      {t.contactDetails}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <InputGroup
                      label={t.lastName}
                      placeholder={t.lastNamePlaceholder}
                      value={nom}
                      onChange={setNom}
                      styles={styles}
                      colors={colors}
                    />
                    <InputGroup
                      label={t.firstName}
                      placeholder={t.firstNamePlaceholder}
                      value={prenom}
                      onChange={setPrenom}
                      styles={styles}
                      colors={colors}
                    />
                  </View>
                  <View style={[styles.sectionDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.inputContainer}>
                    <Text style={[styles.inputLabel, { color: colors.subtext }]}>{t.phone}</Text>
                    <View
                      style={[
                        styles.phoneInputContainer,
                        { backgroundColor: colors.background, borderColor: colors.border },
                        /^[67]\d{8}$/.test(telephone) && { borderColor: '#8CC63F' },
                      ]}>
                      <View
                        style={[styles.countryCodeContainer, { borderRightColor: colors.border }]}>
                        <Text style={[styles.countryCodeText, { color: colors.subtext }]}>
                          +212
                        </Text>
                      </View>
                      <TextInput
                        style={[styles.phoneTextInput, { color: colors.text }]}
                        placeholder={t.phonePlaceholder}
                        placeholderTextColor={colors.muted}
                        value={telephone}
                        onChangeText={setTelephone}
                        keyboardType="phone-pad"
                        maxLength={9}
                      />
                      {/^[67]\d{8}$/.test(telephone) && (
                        <View style={{ paddingRight: 12 }}>
                          <CheckCircle2 size={18} color="#8CC63F" />
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </ScrollView>

              {/* Barre du bas */}
              <View style={{ paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
                <View style={styles.bottomBarInfo}>
                  <View>
                    <Text style={[styles.infoLabel, { color: colors.muted }]}>{t.dateTime}</Text>
                    <Text style={[styles.infoValue, { color: colors.text }]}>
                      {selectedDay}, {selectedTime}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.infoLabel, { color: colors.muted }]}>{t.service}</Text>
                    <Text style={[styles.infoValue, { color: colors.text }]}>
                      {selectedService?.libelle_service || '-'}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.confirmButton, { backgroundColor: colors.accent }]}
                  onPress={handleConfirmBooking}>
                  <Text style={styles.confirmButtonText}>{t.confirmBooking}</Text>
                  <MaterialIcons name="arrow-forward" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Composants d'aide et Styles Locaux ────────────────────────────
const LegendItem = ({ color, text, colors }: any) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
    <Text style={{ fontSize: 12, fontWeight: '500', color: colors.subtext }}>{text}</Text>
  </View>
);

const SectionGroup = React.forwardRef(
  (
    { title, icon, slots, selectedTime, setSelectedTime, styles, isDark, colors, helperText }: any,
    ref: any
  ) => (
    <View
      style={[
        styles.sectionCard,
        { marginBottom: 16, backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <View style={styles.timeGroupTitleContainer}>
        <MaterialIcons name={icon} size={20} color={colors.muted} />
        <Text style={[styles.timeGroupTitle, { color: colors.subtext }]}>{title}</Text>
      </View>
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.timeChipsContainer}>
        {slots.map((slot: any) => (
          <TimeChip
            key={slot.time}
            time={slot.time}
            disabled={slot.disabled}
            selected={selectedTime === slot.time}
            onPress={() => !slot.disabled && setSelectedTime(slot.time)}
            styles={styles}
            isDark={isDark}
          />
        ))}
      </ScrollView>
      <Text style={[styles.scrollHelperText, { color: colors.muted }]}>{helperText}</Text>
    </View>
  )
);

const InputGroup = ({ label, placeholder, value, onChange, styles, colors }: any) => (
  <View style={[styles.inputContainer, { flex: 1 }]}>
    <Text style={[styles.inputLabel, { color: colors.subtext }]}>{label}</Text>
    <TextInput
      style={[
        styles.textInput,
        { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
        value.trim() && styles.inputSuccess,
      ]}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      value={value}
      onChangeText={onChange}
    />
  </View>
);

const TimeChip = ({ time, selected, disabled, onPress, styles, isDark }: any) => {
  if (disabled)
    return (
      <View style={[styles.timeChip, styles.timeChipDisabled]}>
        <Text style={[styles.timeChipText, styles.timeChipTextDisabled]}>{time}</Text>
      </View>
    );
  return (
    <TouchableOpacity
      style={[styles.timeChip, selected && styles.timeChipSelected]}
      onPress={onPress}>
      <Text style={[styles.timeChipText, selected && styles.timeChipTextSelected]}>{time}</Text>
    </TouchableOpacity>
  );
};

const ServiceChip = ({ service, selected, onPress, styles, isDark }: any) => (
  <TouchableOpacity
    style={[
      styles.timeChip,
      selected && styles.timeChipSelected,
      { height: 'auto', paddingVertical: 8 },
    ]}
    onPress={onPress}>
    <View>
      <Text
        style={[
          styles.timeChipText,
          selected && styles.timeChipTextSelected,
          { fontWeight: 'bold' },
        ]}>
        {service.libelle_service}
      </Text>
      <Text
        style={[
          styles.timeChipText,
          selected && styles.timeChipTextSelected,
          { fontSize: 11, opacity: 0.8 },
        ]}>
        {service.prix_service} MAD
      </Text>
    </View>
  </TouchableOpacity>
);

const localStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  bottomSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '87%',
    paddingBottom: 40,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
});
