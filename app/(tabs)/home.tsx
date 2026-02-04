import { View, Text, Image, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Search, Calendar, User, Clock, CalendarClock } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../env';
import { useRouter } from 'expo-router';
import NotificationsModal from '../../components/Notifications/NotificationsModal';

export default function HomeScreen() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('Invité');
  const [isNotificationsVisible, setIsNotificationsVisible] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // D'abord charger depuis le cache pour un affichage immédiat
        const cachedName = await AsyncStorage.getItem('userName');
        if (cachedName) {
          setFirstName(cachedName);
        }

        // Ensuite, récupérer les données fraîches depuis la base de données
        const token = await AsyncStorage.getItem('userToken');
        if (token) {
          const response = await axios.get(`${BASE_URL}/api/user`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (response.data && response.data.first_name) {
            setFirstName(response.data.first_name);
            await AsyncStorage.setItem('userName', response.data.first_name);
          }
        }
      } catch (error) {
        console.error('Erreur lors du chargement de l\'utilisateur:', error);
      }
    };

    fetchUserData();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <StatusBar barStyle="dark-content" />
      
      {/* Top App Bar */}
      <View className="px-6 py-4 flex-row items-center justify-between bg-background-light/90 dark:bg-background-dark/90 sticky top-0 z-50">
        

        {/* Notification Bell */}
        <TouchableOpacity 
          onPress={() => setIsNotificationsVisible(true)}
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-card-dark shadow-sm">
          <Bell size={24} className="text-text-main-light dark:text-text-main-dark" color="#160e1b" />
          <View className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-secondary ring-2 ring-white dark:ring-card-dark" />
        </TouchableOpacity>
      </View>
      
      <NotificationsModal 
        visible={isNotificationsVisible} 
        onClose={() => setIsNotificationsVisible(false)} 
      />
      
      <ScrollView className="flex-1 px-6 pb-24" showsVerticalScrollIndicator={false}>
        {/* Greeting Section */}
        <View className="mt-4 mb-8">
          <Text className="text-text-main-light dark:text-text-main-dark text-3xl font-extrabold leading-tight tracking-tight">
            Welcome, {firstName}!
          </Text>
          <Text className="text-text-sub-light dark:text-text-sub-dark text-base font-medium mt-1">
            Ready for your self-care journey?
          </Text>
        </View>

        {/* Vertical Cards Stack */}
        <View className="flex-col gap-6 pb-24">
          {/* Card 1: Book a Session */}
          <View className="overflow-hidden rounded-xl bg-card-light dark:bg-card-dark shadow-sm">
            <View className="relative h-48 w-full">
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.4)']}
                style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '0%', zIndex: 10 }}
              />
              <Image
                source={require('../../assets/1-Dungrw_R.png')}
                className="h-full w-full"
                resizeMode="cover"
              />
              <View className="absolute top-4 right-4 z-20 bg-white/90 dark:bg-black/60 px-3 py-1 rounded-full">
                <Text className="text-xs font-bold text-primary">
                  Popular
                </Text>
              </View>
            </View>

             <View className="p-5">
              <View className="flex-row items-start justify-between">
                <View>
                  <Text className="text-xl font-bold text-text-main-light dark:text-text-main-dark">Book a Session</Text>
                  <Text className="mt-1 text-sm text-text-sub-light dark:text-text-sub-dark">Votre bien-être, planifié en toute simplicité</Text>
                </View>
              </View>

              <View className="mt-6 flex-row items-center justify-between gap-4">
                {/* Quick tags */}
                 <View className="flex-row -space-x-2 overflow-hidden">
                   <Image 
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBAHr149Ed6pdlHI2L7g3g3GlGNJO10LpOmHVFFA7r7VVLkRKN54VZK0NwX5Vq2wgyLpB2SoZqgwch8ABCegzo94eWUOEqH5I4nKORQnQz-_arRycOxeu2CCKlCXU6IM6BvYN02zAnxjmCRk4sisP3PRusm9wM91WevvT-_lhD7IhgjlBRbbPZ1iTfTd7Tm-OLEXTTrUbeBM15JIad4H7wldgyvVTOv_xxOHwE2XRwi9ykHD7unmjrkqpdMKXU91tT430sz5llYNPYm' }}
                    className="h-8 w-8 rounded-full border-2 border-white dark:border-card-dark bg-gray-100"
                   />
                    <Image 
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFdVUSajCIh6mmklNtiC8js8semyuBLuEIZnd5HMsLaNsaNcgroiaP6vBo6S4PWeZPHj-MCvpMrfRARd1XZWT7VKC0vCvpTjIZkMwLDUDwhp8aqCVzyM7AzJHDc0xqo2VE9Ke-LH5CjC_qZqGOELGOs71EvCw0tDL1xOgmHQEznzWwNs0wjfty9AjT-nwKv-XPvr4gPhWFWQeJ_dQn7OeNO2t9N2cQUHuU5mZBIC8B-sChYOmgFDKGbsRZ4YzL99jF0vh7-dgUiy1r' }}
                    className="h-8 w-8 rounded-full border-2 border-white dark:border-card-dark bg-gray-100"
                   />
                   <View className="h-8 w-8 rounded-full border-2 border-white dark:border-card-dark bg-gray-100 items-center justify-center">
                     <Text className="text-[10px] font-bold text-text-sub-light dark:text-text-sub-dark">+5</Text>
                   </View>
                 </View>

                 <TouchableOpacity 
                   onPress={() => router.push('/(tabs)/reserver')}
                   className="flex-1 max-w-[160px] h-10 items-center justify-center rounded-full bg-primary shadow-lg shadow-primary/30">
                   <Text className="text-sm font-bold text-white">Réserver maintenant</Text>
                 </TouchableOpacity>

              </View>
             </View>
          </View>

          {/* Card 2: Next Reservation */}
          <View className="relative overflow-hidden rounded-xl bg-card-light dark:bg-card-dark shadow-sm">
             <View className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary" />
             <View className="p-5 pl-7">
               <View className="flex-row items-center justify-between mb-4">
                 <View className="flex-row items-center gap-2">
                   <CalendarClock size={24} color="#9d28e6" />
                   <Text className="text-xs font-bold uppercase tracking-wider text-primary">Upcoming</Text>
                 </View>
                 <View className="flex-row items-center gap-1 rounded-full bg-[#8CC63F]/10 px-2.5 py-0.5">
                   <View className="h-1.5 w-1.5 rounded-full bg-[#8CC63F]" />
                   <Text className="text-xs font-bold text-[#8CC63F]">Confirmed</Text>
                 </View>
               </View>

               <View className="flex-row gap-4">
                 <Image 
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAqxR2R5GFhrBa4DHPrqin9WYwPsqsWk4H3SkTmDF_clyn5D3guDxKdkRZ35ecBlPgPDmJp9cRr2mfL6EQIR10RBNwXCEDs4aiRM9VwfN1oXH1UBjavGDdFkBFUZ-2kmL4GbEmXFWSX7cDJK68w6pGwpVp25PkpelKvpItLOaCvb39MKK8-mDOel194If7X8Mfl4T8DqcdReLKrW7cZtJt3GvRs-u2fCYkA40_pO0Qt3qefYeq6TcW-ubKmQI_fd4TMv5-70QIyWuAV' }}
                    className="h-20 w-20 rounded-lg bg-gray-100"
                 />
                 <View className="justify-center">
                   <Text className="text-lg font-bold text-text-main-light dark:text-text-main-dark">Swedish Massage</Text>
                   <View className="mt-1 flex-col gap-0.5">
                     <View className="flex-row items-center gap-1.5">
                       <Calendar size={16} color="#7b4e97" />
                       <Text className="text-sm font-medium text-text-sub-light dark:text-text-sub-dark">Tomorrow</Text>
                     </View>
                      <View className="flex-row items-center gap-1.5">
                       <Clock size={16} color="#7b4e97" />
                       <Text className="text-sm font-medium text-text-sub-light dark:text-text-sub-dark">10:00 AM - 11:00 AM</Text>
                     </View>
                   </View>
                 </View>
               </View>

               <View className="mt-5 border-t border-gray-100 dark:border-gray-800 pt-4 flex-row justify-end">
                  <TouchableOpacity 
                    onPress={() => router.push('/(tabs)/demande')}
                    className="h-9 items-center justify-center rounded-full border border-primary/20 bg-primary/5 dark:bg-primary/10 px-5">
                    <Text className="text-sm font-bold text-primary">Voir détails</Text>
                  </TouchableOpacity>
               </View>
             </View>
          </View>
        </View>
      </ScrollView>

    </SafeAreaView>
  );
}

