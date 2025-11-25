import React, { useState } from 
"react";
import { 
  View, 
  Text, 
  TextInput, 
  Button, 
  StyleSheet,
  Alert // Tambahkan Alert untuk menampilkan pesan sukses/error
} from 
"react-native";
import { 
  NativeStackScreenProps 
} from "@react-navigation/native-stack";
import { RootStackParamList } 
  from "../App";

// Import fungsi autentikasi dari firebase.ts Anda
import { 
  auth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from "../firebase";

type Props = 
 NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  // Ganti state 'name' dengan 'email' dan tambahkan 'password'
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  // State untuk berpindah antara mode Login dan Register
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false); // Untuk mencegah double-tap

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Gagal", "Email dan Password tidak boleh kosong.");
      return;
    }
    
    setLoading(true);
    try {
      if (isRegister) {
        // --- PROSES REGISTER ---
        await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert("Sukses", "Registrasi berhasil! Anda telah login.");
      } else {
        // --- PROSES LOGIN ---
        await signInWithEmailAndPassword(auth, email, password);
        Alert.alert("Sukses", "Login berhasil!");
      }
      
      // Setelah sukses, App.tsx akan otomatis mendeteksi status login baru 
      // melalui onAuthStateChanged dan mengarahkan ke ChatScreen.
      
    } catch (error: any) {
      // Tampilkan pesan error spesifik dari Firebase
      Alert.alert("Error Autentikasi", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isRegister ? 'Registrasi Akun' : 'Login Akun'}</Text>
      
      {/* Input Email */}
      <TextInput
        style={styles.input}
        placeholder="Masukkan Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {/* Input Password */}
      <TextInput
        style={styles.input}
        placeholder="Masukkan Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry // Menyembunyikan input password
      />
      
      {/* Tombol Login atau Register */}
      <Button 
        title={loading ? 'Memproses...' : (isRegister ? 'Daftar' : 'Login')} 
        onPress={handleAuth} 
        disabled={loading}
      />
      
      {/* Tombol Switch Mode */}
      <View style={{ marginTop: 20 }}>
        <Button
          title={isRegister ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar'}
          onPress={() => setIsRegister(!isRegister)}
          color="#3498db" // Warna berbeda untuk pemisah
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 
  "center", padding: 20 },
  title: { fontSize: 26, textAlign: 
  "center", marginBottom: 30, fontWeight: 'bold' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
});