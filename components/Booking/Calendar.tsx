import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, useColorScheme, StatusBar } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Calendar as RNCalendar, LocaleConfig } from 'react-native-calendars';
import { getStyles, COLORS } from './Calendar.style';

// Optional: Configure locale if needed (e.g. starting day Monday)
LocaleConfig.locales['en'] = {
  monthNames: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ],
  monthNamesShort: ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'],
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  today: "Today"
};
LocaleConfig.defaultLocale = 'en';

export default function Calendar() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const styles = getStyles(isDark);

  const today = new Date().toISOString().split('T')[0];

  // State for interactivity
  const [selectedDay, setSelectedDay] = useState(today);
  const [selectedTime, setSelectedTime] = useState('10:00 AM');

  // Generate mock available dates relative to today
  // In a real app, this would come from an API
  const getMockAvailableDates = () => {
    const dates = [];
    const date = new Date();
    // Generate dates for the next 7 days, skipping some
    for (let i = 0; i < 7; i++) {
        if (i === 2) continue; // Skip 2 days from now
        const nextDate = new Date(date);
        nextDate.setDate(date.getDate() + i);
        dates.push(nextDate.toISOString().split('T')[0]);
    }
    return dates;
  };

  const availableDates = getMockAvailableDates();

  // Construct markedDates object
  const getMarkedDates = () => {
    const marks: any = {};
    
    // Add available dates
    availableDates.forEach(date => {
      marks[date] = { 
        marked: true, 
        dotColor: COLORS.secondary 
      };
    });

    // Add selected date (overrides availability style if needed)
    marks[selectedDay] = {
      selected: true,
      selectedColor: COLORS.primary,
      selectedTextColor: '#ffffff',
      // If the selected day was also available, we might want to hide the dot or change its color
      // react-native-calendars hides the dot by default on selection unless 'marked' is true
    };

    return marks;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      {/* Top Navigation Bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton}>
          <MaterialIcons name="arrow-back-ios" size={24} color={isDark ? COLORS.textLight : COLORS.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Appointment</Text>
        <TouchableOpacity style={[styles.iconButton, styles.iconButtonBg]}>
          <MaterialIcons name="person" size={24} color={isDark ? COLORS.textLight : COLORS.textDark} />
        </TouchableOpacity>
      </View>

      {/* Main Scrollable Content */}
      <ScrollView 
        style={styles.contentContainer} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        
        {/* Calendar Section */}
        <View style={styles.calendarSection}>
            <RNCalendar
                current={today}
                key={isDark ? 'dark' : 'light'} // Force re-render on theme change
                onDayPress={day => {
                    setSelectedDay(day.dateString);
                }}
                markedDates={getMarkedDates()}
                // Custom Theme to match Bellacure design
                theme={{
                    backgroundColor: isDark ? COLORS.surfaceDark : COLORS.surfaceLight,
                    calendarBackground: isDark ? COLORS.surfaceDark : COLORS.surfaceLight,
                    textSectionTitleColor: COLORS.gray400,
                    selectedDayBackgroundColor: COLORS.primary,
                    selectedDayTextColor: '#ffffff',
                    todayTextColor: COLORS.primary,
                    dayTextColor: isDark ? COLORS.textLight : COLORS.textDark,
                    textDisabledColor: isDark ? COLORS.gray700 : COLORS.gray200, // Make disabled days look faint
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
                // Custom arrow rendering if needed, but default is close enough
                // renderArrow={(direction) => <MaterialIcons name={direction === 'left' ? 'chevron-left' : 'chevron-right'} ... />}
            />

          {/* Availability Legend */}
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.secondary }]} />
              <Text style={styles.legendText}>Available</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
              <Text style={styles.legendText}>Selected</Text>
            </View>
          </View>

        </View>

        {/* Time Selector Section */}
        <View style={styles.timeSection}>
            <View style={styles.handle} />
            <Text style={styles.sectionTitle}>Available times for {selectedDay}</Text>

            {/* Morning */}
            <View style={{ marginBottom: 24 }}>
                <View style={styles.timeGroupTitleContainer}>
                    <MaterialIcons name="wb-sunny" size={20} color={COLORS.gray500} />
                    <Text style={styles.timeGroupTitle}>Morning</Text>
                </View>
                <View style={styles.timeChipsContainer}>
                    <TimeChip time="09:00 AM" selected={selectedTime === '09:00 AM'} onPress={() => setSelectedTime('09:00 AM')} styles={styles} isDark={isDark} />
                    <TimeChip time="10:00 AM" selected={selectedTime === '10:00 AM'} onPress={() => setSelectedTime('10:00 AM')} styles={styles} isDark={isDark} />
                    <TimeChip time="11:30 AM" disabled styles={styles} isDark={isDark} />
                </View>
            </View>
            
            {/* Afternoon */}
            <View>
                <View style={styles.timeGroupTitleContainer}>
                    <MaterialIcons name="cloud-queue" size={20} color={COLORS.gray500} />
                    <Text style={styles.timeGroupTitle}>Afternoon</Text>
                </View>
                <View style={styles.timeChipsContainer}>
                    <TimeChip time="01:00 PM" selected={selectedTime === '01:00 PM'} onPress={() => setSelectedTime('01:00 PM')} styles={styles} isDark={isDark} />
                    <TimeChip time="02:30 PM" selected={selectedTime === '02:30 PM'} onPress={() => setSelectedTime('02:30 PM')} styles={styles} isDark={isDark} />
                    <TimeChip time="04:00 PM" selected={selectedTime === '04:00 PM'} onPress={() => setSelectedTime('04:00 PM')} styles={styles} isDark={isDark} />
                    <TimeChip time="05:30 PM" disabled styles={styles} isDark={isDark} />
                </View>
            </View>
        </View>

      </ScrollView>

      {/* Sticky Bottom CTA */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomBarInfo}>
            <View>
                <Text style={styles.infoLabel}>Date & Time</Text>
                <Text style={styles.infoValue}>{selectedDay}, {selectedTime}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.infoLabel}>Service</Text>
                <Text style={styles.infoValue}>Full Body Massage</Text>
            </View>
        </View>
        <TouchableOpacity style={styles.confirmButton}>
            <Text style={styles.confirmButtonText}>Confirm Booking</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Helper component for time chips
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
