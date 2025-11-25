import React, { useEffect, useState } from 
"react";
import { NavigationContainer } from 
"@react-navigation/native";
import { createNativeStackNavigator } from 
"@react-navigation/native-stack";
import LoginScreen from 
"./screens/LoginScreen"; // Nama file ini akan diubah menjadi AuthScreen
import ChatScreen from 
"./screens/ChatScreen";
// Hapus signInAnonymously. Kita hanya butuh auth dan onAuthStateChanged.
import { auth, onAuthStateChanged } from "./firebase";
import { User } from "firebase/auth";

export type RootStackParamList = {
 Login: undefined;
 Chat: { name: string };
};
const Stack = 
createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  // Tambahkan state untuk menangani proses loading/pengecekan status
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // HAPUS: signInAnonymously(auth).catch(console.error);
 
    // Dengarkan perubahan status otentikasi
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false); // Selesai memuat status
    });
 
    return () => unsub(); // Hentikan listener
  }, []);

  // Tampilkan null/loading spinner selama proses pengecekan status (Auto-login)
  if (loading) return null;
 
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {/* Navigasi Kondisional */}
        {user ? (
          // Jika user sudah login (Auto-login berhasil), langsung ke Chat
          <Stack.Screen 
            name="Chat" 
            component={ChatScreen} 
            // Kirim email sebagai 'name'
            initialParams={{ name: user.email || 'User' }} 
          />
        ) : (
          // Jika belum login, tampilkan Login Screen
          <Stack.Screen 
            name="Login" 
            component={LoginScreen} 
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}