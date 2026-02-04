import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, useColorScheme, StatusBar, Modal, Animated, PanResponder, Dimensions, StyleSheet, TextInput, Platform, KeyboardAvoidingView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Calendar as RNCalendar, LocaleConfig } from 'react-native-calendars';
import { CheckCircle2 } from 'lucide-react-native';
import { getStyles, COLORS } from './Calendar.style';

// Configure locale
LocaleConfig.locales['fr'] = {
  monthNames: [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ],
  monthNamesShort: ['Jan.', 'Fév.', 'Mar.', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sep.', 'Oct.', 'Nov.', 'Déc.'],
  dayNames: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  dayNamesShort: ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'],
  today: "Aujourd'hui"
};
LocaleConfig.defaultLocale = 'fr';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function Calendar() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = getStyles(isDark);
  
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  const [selectedDay, setSelectedDay] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  
  const openModal = (day: string) => {
    setSelectedDay(day);
    setModalVisible(true);
    panY.setValue(SCREEN_HEIGHT);
    Animated.timing(panY, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(panY, {
      toValue: SCREEN_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedDay('');
    });
  };

  const handlePanResponderMove = (_: any, gestureState: any) => {
    if (gestureState.dy > 0) {
      panY.setValue(gestureState.dy);
    }
  };

  const handlePanResponderRelease = (_: any, gestureState: any) => {
    if (gestureState.dy > 150) {
      closeModal();
    } else {
      Animated.spring(panY, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
    }
  };

  // panResponder removed


  const handlePanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: handlePanResponderMove,
      onPanResponderRelease: handlePanResponderRelease,
    })
  ).current;

  // Mock availability
  const getMockAvailableDates = () => {
    const dates = [];
    const date = new Date();
    for (let i = 0; i < 15; i++) {
        if (i === 2 || i === 8) continue; 
        const nextDate = new Date(date);
        nextDate.setDate(date.getDate() + i);
        dates.push(nextDate.toISOString().split('T')[0]);
    }
    return dates;
  };
  const availableDates = getMockAvailableDates();

  const getMarkedDates = () => {
    const marks: any = {};
    availableDates.forEach(date => {
      marks[date] = { marked: true, dotColor: COLORS.secondary };
    });
    
    if (selectedDay) {
        marks[selectedDay] = {
        selected: true,
        selectedColor: COLORS.primary,
        selectedTextColor: '#ffffff',
        };
    }
    return marks;
  };

  const morningScrollViewRef = useRef<ScrollView>(null);
  const afternoonScrollViewRef = useRef<ScrollView>(null);

  const morningSlots = [
    { time: '08:00 AM - 09:00 AM', disabled: true },
    { time: '09:00 AM - 10:00 AM', disabled: true },
    { time: '10:00 AM - 11:00 AM', disabled: false },
    { time: '11:00 AM - 12:00 PM', disabled: false },
  ];

  const afternoonSlots = [
    { time: '12:00 PM - 01:00 PM', disabled: false },
    { time: '01:00 PM - 02:00 PM', disabled: false },
    { time: '02:00 PM - 03:00 PM', disabled: false },
    { time: '03:00 PM - 04:00 PM', disabled: false },
    { time: '04:00 PM - 05:00 PM', disabled: false },
    { time: '05:00 PM - 06:00 PM', disabled: false },
    { time: '06:00 PM - 07:00 PM', disabled: false },
    { time: '07:00 PM - 08:00 PM', disabled: false },
    { time: '08:00 PM - 09:00 PM', disabled: false },
  ];

  // Auto-scroll logic
  React.useEffect(() => {
    if (modalVisible) {
        // Delay slightly to allow layout to settle
        setTimeout(() => {
            const ITEM_WIDTH = 190; // Approx width (178px) + gap (12px)

            const scrollList = (slots: any[], ref: React.RefObject<ScrollView | null>) => {
                const firstEnabledIndex = slots.findIndex(s => !s.disabled);
                if (firstEnabledIndex === -1) {
                    // All disabled, scroll to end
                    ref.current?.scrollToEnd({ animated: true });
                } else if (firstEnabledIndex > 0) {
                    // Scroll to first enabled
                    ref.current?.scrollTo({ x: firstEnabledIndex * ITEM_WIDTH, animated: true });
                } else {
                    // Already at start
                    ref.current?.scrollTo({ x: 0, animated: true });
                }
            };

            scrollList(morningSlots, morningScrollViewRef);
            scrollList(afternoonSlots, afternoonScrollViewRef);
        }, 100);
    }
  }, [modalVisible]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Réserver une séance</Text>
      </View>

      <ScrollView 
        style={styles.contentContainer} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <View style={styles.calendarSection}>
            <RNCalendar
                current={today}
                minDate={today}
                key={isDark ? 'dark' : 'light'}
                onDayPress={day => openModal(day.dateString)}
                markedDates={getMarkedDates()}
                theme={{
                    backgroundColor: isDark ? COLORS.surfaceDark : COLORS.surfaceLight,
                    calendarBackground: isDark ? COLORS.surfaceDark : COLORS.surfaceLight,
                    textSectionTitleColor: COLORS.gray400,
                    selectedDayBackgroundColor: COLORS.primary,
                    selectedDayTextColor: '#ffffff',
                    todayTextColor: isDark ? COLORS.textLight : COLORS.textDark,
                    dayTextColor: isDark ? COLORS.textLight : COLORS.textDark,
                    textDisabledColor: isDark ? COLORS.gray700 : COLORS.gray200,
                    dotColor: COLORS.secondary,
                    selectedDotColor: '#ffffff',
                    arrowColor: isDark ? COLORS.textLight : COLORS.textDark,
                    monthTextColor: isDark ? COLORS.textLight : COLORS.textDark,
                    indicatorColor: COLORS.primary,
                    textDayFontWeight: '500',
                    textMonthFontWeight: 'bold',
                    textDayHeaderFontWeight: 'bold',
                    textDayFontSize: 14,
                    textMonthFontSize: 18,
                    textDayHeaderFontSize: 12,
                }}
            />
            
            <View style={styles.legend}>
                <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: COLORS.secondary }]} />
                    <Text style={styles.legendText}>Disponible</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
                    <Text style={styles.legendText}>Sélectionné</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: isDark ? COLORS.gray700 : COLORS.gray200 }]} />
                    <Text style={styles.legendText}>Indisponible</Text>
                </View>
            </View>
        </View>

        <Text style={styles.helperText}>
          Le formulaire de réservation apparaît après la sélection d'une date
        </Text>
      </ScrollView>

      {/* Bottom Sheet Modal */}
      <Modal
        animationType="none"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={localStyles.overlay}>
            <TouchableOpacity style={StyleSheet.absoluteFill} onPress={closeModal} activeOpacity={1} />
            
            <Animated.View 
                style={[
                    styles.timeSection, 
                    localStyles.bottomSheet, 
                    { transform: [{ translateY: panY }] } 
                ]}
            >
                {/* Drag Handle */}
                <View 
                    style={{ width: '100%', alignItems: 'center', paddingVertical: 10 }}
                    {...handlePanResponder.panHandlers}
                >
                    <View style={styles.handle} />
                </View>
                
                <KeyboardAvoidingView 
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={{ flex: 1 }}
                    keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
                >
                <ScrollView 
                    style={{ flex: 1 }} 
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 24 }}
                >
                    <Text style={styles.sectionTitle}>Les heures disponibles {selectedDay === today ? "aujourd'hui" : selectedDay === tomorrow ? "demain" : `le ${selectedDay}`}</Text>

                    {/* Morning */}
                    <View style={{ marginBottom: 24 }}>
                        <View style={styles.timeGroupTitleContainer}>
                            <MaterialIcons name="wb-sunny" size={20} color={COLORS.gray500} />
                            <Text style={styles.timeGroupTitle}>Matin</Text>
                        </View>
                        <ScrollView 
                            ref={morningScrollViewRef}
                            horizontal 
                            showsHorizontalScrollIndicator={false} 
                            contentContainerStyle={styles.timeChipsContainer}
                        >
                            {morningSlots.map((slot) => (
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
                        <Text style={styles.scrollHelperText}>Pivoter la liste pour voir plus des heures disponibles</Text>
                    </View>
                    
                    {/* Afternoon */}
                    <View style={{ marginBottom: 24 }}>
                        <View style={styles.timeGroupTitleContainer}>
                            <MaterialIcons name="cloud-queue" size={20} color={COLORS.gray500} />
                            <Text style={styles.timeGroupTitle}>Après-midi</Text>
                        </View>
                        <ScrollView 
                            ref={afternoonScrollViewRef}
                            horizontal 
                            showsHorizontalScrollIndicator={false} 
                            contentContainerStyle={styles.timeChipsContainer}
                        >
                             {afternoonSlots.map((slot) => (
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
                        <Text style={styles.scrollHelperText}>Pivoter la liste pour voir plus des heures disponibles</Text>
                    </View>

                    {/* Services */}
                    <View style={{ marginBottom: 24 }}>
                        <View style={styles.timeGroupTitleContainer}>
                            <MaterialIcons name="spa" size={20} color={COLORS.gray500} />
                            <Text style={styles.timeGroupTitle}>Services</Text>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.timeChipsContainer}>
                            {['Coupe Homme', 'Barbe', 'Soins Visage', 'Coloration'].map((service) => (
                                <TimeChip 
                                    key={service}
                                    time={service} 
                                    selected={selectedService === service} 
                                    onPress={() => setSelectedService(service)} 
                                    styles={styles} 
                                    isDark={isDark} 
                                />
                            ))}
                        </ScrollView>
                        <Text style={styles.scrollHelperText}>Pivoter la liste pour voir plus des services disponibles</Text>
                    </View>

                    {/* Coordinates Inputs */}
                    <View style={{ marginBottom: 24 }}>
                         <View style={styles.timeGroupTitleContainer}>
                            <MaterialIcons name="person" size={20} color={COLORS.gray500} />
                            <Text style={styles.timeGroupTitle}>Coordonnées</Text>
                        </View>
                        
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <View style={[styles.inputContainer, { flex: 1 }]}>
                                <Text style={styles.inputLabel}>Nom</Text>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Votre nom"
                                    placeholderTextColor={COLORS.gray400}
                                    value={nom}
                                    onChangeText={setNom}
                                />
                            </View>

                            <View style={[styles.inputContainer, { flex: 1 }]}>
                                <Text style={styles.inputLabel}>Prénom</Text>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Votre prénom"
                                    placeholderTextColor={COLORS.gray400}
                                    value={prenom}
                                    onChangeText={setPrenom}
                                />
                            </View>
                        </View>

                         <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Téléphone</Text>
                            <View style={[
                                styles.phoneInputContainer,
                                /^[67]\d{8}$/.test(telephone) && { borderColor: '#8CC63F' }
                            ]}>
                                <View style={styles.countryCodeContainer}>
                                    <Text style={styles.countryCodeText}>+212</Text>
                                </View>
                                <TextInput
                                    style={styles.phoneTextInput}
                                    placeholder="6 00 00 00 00"
                                    placeholderTextColor={COLORS.gray400}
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

                {/* Confirm Button (Sticky inside modal) */}
                <View style={{ paddingTop: 16, borderTopWidth: 1, borderTopColor: isDark ? COLORS.gray800 : COLORS.gray100 }}>
                    <View style={styles.bottomBarInfo}>
                        <View>
                            <Text style={styles.infoLabel}>Date & Time</Text>
                            <Text style={styles.infoValue}>{selectedDay}, {selectedTime}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={styles.infoLabel}>Service</Text>
                            <Text style={styles.infoValue}>{selectedService}</Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.confirmButton}>
                        <Text style={styles.confirmButtonText}>Confirm Booking</Text>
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

const localStyles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    bottomSheet: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '87%',
        paddingBottom: 40,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
    }
});

interface TimeChipProps {
    time: string;
    selected?: boolean;
    disabled?: boolean;
    onPress?: () => void;
    styles: any;
    isDark: boolean;
}

const TimeChip = ({ time, selected, disabled, onPress, styles, isDark }: TimeChipProps) => {
    if (disabled) {
        return (
            <View style={[styles.timeChip, styles.timeChipDisabled]}>
                <Text style={[styles.timeChipText, styles.timeChipTextDisabled]}>{time}</Text>
            </View>
        );
    }
    return (
        <TouchableOpacity 
            style={[styles.timeChip, selected && styles.timeChipSelected]} 
            onPress={onPress}
        >
            <Text style={[styles.timeChipText, selected && styles.timeChipTextSelected]}>{time}</Text>
        </TouchableOpacity>
    );
};
