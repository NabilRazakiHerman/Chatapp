import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Image, // Untuk menampilkan gambar
  Alert, // Untuk notifikasi error
} from "react-native";
// Import untuk Local Storage
import AsyncStorage from '@react-native-async-storage/async-storage'; 
// Import untuk Image Picker dan Firebase Storage
import { launchImageLibrary } from 'react-native-image-picker'; 
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; 

import {
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  messagesCollection,
  storage, // Import layanan Storage dari firebase.ts
} from "../firebase";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";

// Definisi Kunci Local Storage
const ASYNC_KEY = "chat_messages_history";

// Definisi Tipe Pesan - TAMBAH imageUrl
type MessageType = {
  id: string;
  text: string;
  user: string;
  createdAt: { seconds: number; nanoseconds: number } | null;
  imageUrl?: string; // Opsional untuk gambar
};

// Definisi Tipe Props Layar (Wajib ada)
type Props = NativeStackScreenProps<RootStackParamList, 
"Chat">;


export default function ChatScreen({ route }: Props) {
  const { name } = route.params;

  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = 
    useState<MessageType[]>([]);
  const [isUploading, setIsUploading] = useState(false); // State untuk loading upload

  // === Fungsi untuk mengambil pesan secara Real-Time (TERMASUK OFFLINE MODE) ===
  useEffect(() => {
    // 1. Muat Pesan dari Local Storage (Untuk Offline/Tampilan Awal Cepat)
    const loadLocalMessages = async () => {
        const stored = await AsyncStorage.getItem(ASYNC_KEY);
        if (stored) {
            setMessages(JSON.parse(stored));
        }
    };
    loadLocalMessages();

    // 2. Set up listener real-time Firestore
    const q = query(messagesCollection, orderBy("createdAt", "asc"));
    
    const unsub = onSnapshot(q, (snapshot) => {
      const list: MessageType[] = [];
      snapshot.forEach((doc) => {
        list.push({
          id: doc.id,
          ...(doc.data() as Omit<MessageType, "id">),
        });
      });
      setMessages(list);
      
      // 3. Simpan ke Local Storage setiap kali ada pembaruan dari Firestore
      AsyncStorage.setItem(ASYNC_KEY, JSON.stringify(list)).catch(console.error);

    });
    
    return () => unsub(); // Cleanup function
  }, []);

  // === Fungsi untuk mengirim pesan Teks ===
  const sendMessage = async () => {
    if (!message.trim()) return;

    await addDoc(messagesCollection, {
      text: message,
      user: name,
      createdAt: serverTimestamp(),
    });
    setMessage("");
  };

  // === Fungsi untuk Upload Gambar (SUDAH DIPERBAIKI) ===
  const handleImageUpload = async () => {
    launchImageLibrary({ mediaType: 'photo' }, async (response) => {
        if (response.didCancel || response.errorCode) return;

        const asset = response.assets?.[0];
        if (!asset || !asset.uri) return;

        setIsUploading(true);
        try {
            // 1. Fetch file dari URI lokal dan konversi ke Blob
            const blob = await new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.onload = function() { resolve(xhr.response); };
                xhr.onerror = function() { reject(new TypeError('Network request failed')); };
                xhr.responseType = 'blob';
                
                // PERBAIKAN: Menggunakan operator '!' untuk mengatasi error TypeScript
                xhr.open('GET', asset.uri!, true); 
                
                xhr.send(null);
            });

            // 2. Upload ke Firebase Storage
            const storageRef = ref(storage, `chat_images/${Date.now()}_${asset.fileName}`);
            await uploadBytes(storageRef, blob as Blob);
            
            // 3. Dapatkan URL dan kirim sebagai pesan ke Firestore
            const imageUrl = await getDownloadURL(storageRef);
            
            await addDoc(messagesCollection, {
                text: '', // Tidak ada teks
                imageUrl: imageUrl, // URL gambar
                user: name,
                createdAt: serverTimestamp(),
            });
            Alert.alert("Sukses", "Gambar berhasil dikirim!");
        } catch (error) {
            console.error("Upload error:", error);
            Alert.alert("Gagal Upload", "Gagal mengupload gambar ke Firebase.");
        } finally {
            setIsUploading(false);
        }
    });
  };

  // === Fungsi untuk merender setiap item pesan (TERMASUK GAMBAR) ===
  const renderItem = ({ item }: { item: MessageType }) => (
    <View
      style={[
        styles.msgBox,
        item.user === name ? styles.myMsg : styles.otherMsg,
      ]}
    >
      <Text style={styles.sender}>{item.user}</Text>
      
      {item.text && <Text>{item.text}</Text>} {/* Tampilkan teks jika ada */}

      {item.imageUrl && ( // TAMPILKAN GAMBAR JIKA ADA URL
        <Image 
            source={{ uri: item.imageUrl }} 
            style={styles.imageMessage} 
            resizeMode="cover"
        />
      )}
    </View>
  );

  // === Tampilan Utama (Return JSX) ===
  return (
    <View style={{ flex: 1 }}>
      
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
      />
      
      <View style={styles.inputRow}>
        {/* TOMBOL UNTUK UPLOAD GAMBAR */}
        <Button 
            title={isUploading ? '⬆️' : '🖼️'} 
            onPress={handleImageUpload} 
            disabled={isUploading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
          editable={!isUploading}
        />
        <Button title="Kirim" onPress={sendMessage} disabled={isUploading} />
      </View>
    </View>
  );
}

// === Stylesheet (TAMBAH STYLE IMAGE) ===
const styles = StyleSheet.create({
  msgBox: {
    padding: 10,
    marginVertical: 6,
    borderRadius: 6,
    maxWidth: "80%",
  },
  myMsg: {
    backgroundColor: "#d1f0ff",
    alignSelf: "flex-end",
  },
  otherMsg: {
    backgroundColor: "#eee",
    alignSelf: "flex-start",
  },
  sender: {
    fontWeight: "bold",
    marginBottom: 2,
    fontSize: 12,
  },
  imageMessage: { // STYLE BARU UNTUK GAMBAR
    width: 200, 
    height: 200,
    marginTop: 5,
    borderRadius: 4,
  },
  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    marginRight: 10,
    padding: 8,
    borderRadius: 6,
  },
});