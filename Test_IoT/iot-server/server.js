const express = require('express');
const { Pool } = require('pg');
const admin = require('firebase-admin');
const mqtt = require('mqtt');

const app = express();
app.use(express.json());

// ตั้งค่าเชื่อมต่อ PostgreSQL
const pool = new Pool({
    user: '',
    host: '',
    database: '',
    password: '',
    port: 5432,
});

// ตั้งค่าเชื่อมต่อ Firebase
const serviceAccount = require('./firebase-service-account.json');
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: ""
});
const db = admin.database();

// ตั้งค่าเชื่อมต่อ NETPIE
console.log('กำลังเริ่มต้นเซิร์ฟเวอร์ และพยายามเชื่อมต่อไปยัง NETPIE...');
const mqttOptions = {
    clientId: '',
    username: '',
    password: ''
};

const mqttClient = mqtt.connect('mqtt://broker.netpie.io', mqttOptions);
const topicName = '@msg/sensorData';

// เมื่อเชื่อมต่อ NETPIE สำเร็จ
mqttClient.on('connect', () => {
    console.log('เชื่อมต่อ NETPIE สำเร็จ!');
    
    // ดักฟัง Topic
    mqttClient.subscribe('@msg/sensorData', (err) => {
        if (!err) {
            console.log(`รอรับข้อมูลจาก @msg/sensorData บน NETPIE...`);
        }
    });
});

// เมื่อมีข้อมูลส่งมาจาก ESP8266 ผ่าน NETPIE
mqttClient.on('message', async (topic, message) => {
    console.log(`\n📥 มีข้อมูลเข้าจาก NETPIE [${topic}]:`);
    const dataStr = message.toString();
    console.log(dataStr);

    try {
        // แปลงข้อความให้เป็น JSON
        const sensorData = JSON.parse(dataStr);
        const { temperature, humidity, gasLevel } = sensorData;

        // บันทึกข้อมูลลง PostgreSQL
        const sql = `INSERT INTO sensor_logs (temperature, humidity, gas_level) VALUES ($1, $2, $3)`;
        await pool.query(sql, [temperature, humidity, gasLevel]);
        console.log('บันทึกลง PostgreSQL สำเร็จ!');

        // อัปเดตข้อมูลล่าสุดไปยัง Firebase
        const latestRef = db.ref('sensors/latest');
        await latestRef.set({
            temperature: temperature,
            humidity: humidity,
            gasLevel: gasLevel,
            timestamp: admin.database.ServerValue.TIMESTAMP
        });
        console.log('อัปเดตขึ้น Firebase สำเร็จ! (ดูที่มือถือได้เลย)');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดตอนจัดการข้อมูล:', error);
    }
});

// เปิดรัน API เซิร์ฟเวอร์ (เผื่อไว้ใช้ในอนาคต)
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});