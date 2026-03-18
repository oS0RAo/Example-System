import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue } from 'firebase/database';

// ค่า Config จาก Firebase Console
const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
  measurementId: ""
};

// เริ่มต้นการเชื่อมต่อ Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export default function IndexScreen() {
  // สร้าง State สำหรับเก็บค่าเซนเซอร์ (กำหนด type เป็น any ไว้ก่อนเพื่อความง่าย)
  const [sensorData, setSensorData] = useState<any>(null);

  useEffect(() => {
    // อ้างอิงไปยัง Path 'sensors/latest' ที่ Node.js ของเราส่งข้อมูลไป
    const sensorRef = ref(db, 'sensors/latest');

    // สั่งให้แอปดักฟังการเปลี่ยนแปลงข้อมูลแบบ Real-time
    const unsubscribe = onValue(sensorRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSensorData(data); // นำข้อมูลใหม่ไปอัปเดตบนหน้าจอ
      }
    });

    // คืนค่าฟังก์ชันเพื่อหยุดดักฟังเมื่อผู้ใช้ปิดหน้านี้
    return () => unsubscribe();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>IoT Smart Monitor</Text>

      {/* ถ้ามีข้อมูลให้แสดงข้อมูล ถ้ายังไม่มี (กำลังโหลด) ให้หมุนๆ */}
      {sensorData ? (
        <View style={styles.card}>
          <Text style={styles.label}>
            🌡️ อุณหภูมิ: <Text style={styles.value}>{sensorData.temperature} °C</Text>
          </Text>
          <Text style={styles.label}>
            💧 ความชื้น: <Text style={styles.value}>{sensorData.humidity} %</Text>
          </Text>
          <Text style={styles.label}>
            💨 ระดับแก๊ส: <Text style={styles.value}>{sensorData.gasLevel}</Text>
          </Text>
        </View>
      ) : (
        <ActivityIndicator size="large" color="#0000ff" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 25,
    borderRadius: 15,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  label: {
    fontSize: 20,
    color: '#666',
    marginVertical: 10,
  },
  value: {
    fontWeight: 'bold',
    color: '#2C3E50',
  }
});