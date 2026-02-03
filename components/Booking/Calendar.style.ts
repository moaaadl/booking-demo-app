import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
// Calculate roughly 1/7th of the screen width for calendar cells
const CELL_WIDTH = (width - 32) / 7; // 32 is roughly padding horizontal (16 * 2)

export const COLORS = {
  primary: "#9d28e6",
  secondary: "#8CC63F",
  backgroundLight: "#f7f6f8",
  backgroundDark: "#1b1121",
  surfaceLight: "#ffffff",
  surfaceDark: "#2d1f33",
  textDark: "#151118",
  textLight: "#ffffff",
  gray50: "#f9fafb",
  gray100: "#f3f4f6",
  gray200: "#e5e7eb",
  gray400: "#9ca3af",
  gray500: "#6b7280",
  gray700: "#374151",
  gray800: "#1f2937",
};

export const getStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? COLORS.backgroundDark : COLORS.backgroundLight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: isDark ? COLORS.backgroundDark : COLORS.surfaceLight,
    // Sticky behavior is handled by placement in view hierarchy, but visual style is here
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? COLORS.textLight : COLORS.textDark,
    textAlign: 'center',
    flex: 1,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    // Hover effects not applicable in same way on mobile touch, relying on TouchableOpacity activeOpacity
    backgroundColor: 'transparent',
  },
  iconButtonBg: {
    backgroundColor: isDark ? COLORS.gray800 : COLORS.gray100,
  },
  contentContainer: {
    flex: 1,
    paddingBottom: 128, // Space for bottom CTA
  },
  calendarSection: {
    backgroundColor: isDark ? COLORS.surfaceDark : COLORS.surfaceLight,
    borderBottomLeftRadius: 24, // simplified xl
    borderBottomRightRadius: 24,
    marginBottom: 16,
    paddingBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  monthText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? COLORS.textLight : COLORS.textDark,
  },
  weekRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  weekDayText: {
    width: CELL_WIDTH,
    textAlign: 'center',
    color: COLORS.gray400,
    fontSize: 12,
    fontWeight: 'bold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  dayCell: {
    width: CELL_WIDTH,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
    color: isDark ? COLORS.textLight : COLORS.textDark,
  },
  dayTextDisabled: {
    opacity: 0.4,
  },
  dayTextSelected: {
    color: '#fff',
  },
  selectedDayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  availableDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.secondary,
    marginTop: 2,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '500',
    color: isDark ? COLORS.gray400 : COLORS.gray500,
  },
  timeSection: {
    backgroundColor: isDark ? COLORS.surfaceDark : COLORS.surfaceLight,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
    minHeight: 400,
  },
  handle: {
    width: 48,
    height: 6,
    borderRadius: 3,
    backgroundColor: isDark ? COLORS.gray700 : COLORS.gray200,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: isDark ? COLORS.textLight : COLORS.textDark,
    marginBottom: 24,
  },
  timeGroupTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  timeGroupTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: isDark ? COLORS.gray400 : COLORS.gray500,
    letterSpacing: 0.5,
  },
  timeChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  timeChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: isDark ? COLORS.gray700 : COLORS.gray200,
  },
  timeChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  timeChipText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: isDark ? COLORS.textLight : COLORS.textDark,
  },
  timeChipTextSelected: {
    color: '#fff',
  },
  timeChipDisabled: {
    backgroundColor: isDark ? COLORS.gray800 : COLORS.gray50,
    borderColor: 'transparent',
  },
  timeChipTextDisabled: {
    color: COLORS.gray400,
    textDecorationLine: 'line-through',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: isDark ? COLORS.surfaceDark : COLORS.surfaceLight,
    borderTopWidth: 1,
    borderTopColor: isDark ? COLORS.gray800 : COLORS.gray100,
    padding: 16,
    paddingBottom: 32, // Safe area
  },
  bottomBarInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.gray500,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: isDark ? COLORS.textLight : COLORS.textDark,
  },
  confirmButton: {
    height: 56,
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
