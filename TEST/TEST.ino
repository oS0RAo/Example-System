#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <PubSubClient.h>
#include "DHT.h"
// ตั้งค่าพินเซนเซอร์
#define DHTPIN 5      // D1
#define DHTTYPE DHT11
#define MQ2PIN A0

DHT dht(DHTPIN, DHTTYPE);
WiFiClient espClient;
PubSubClient client(espClient);

const char* ssid = "";
const char* password = "";

const char* mqtt_server = "";
const char* mqtt_Client_ID = "";
const char* mqtt_username = "";
const char* mqtt_password = "";

const char* topicName = "@msg/sensorData";

void setup() {
  Serial.begin(115200);
  dht.begin();

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500); Serial.print(".");
  }
  Serial.println("\nWiFi Connected!");

  client.setServer(mqtt_server, 1883);
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Attempting NETPIE connection...");
    if (client.connect(mqtt_Client_ID, mqtt_username, mqtt_password)) {
      Serial.println("connected to NETPIE");
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      delay(5000);
    }
  }
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop(); 

  float h = dht.readHumidity();
  float t = dht.readTemperature();
  int mq2 = analogRead(MQ2PIN);

  if (isnan(h) || isnan(t)) {
    h = 50.0; t = 25.0; 
  }

  // สร้าง JSON
  String jsonPayload = "{\"temperature\":" + String(t) + ", \"humidity\":" + String(h) + ", \"gasLevel\":" + String(mq2) + "}";

  Serial.print("Publish to NETPIE: ");
  Serial.println(jsonPayload);
  
  // เช็คว่าส่งสำเร็จไหม
  if (client.publish(topicName, jsonPayload.c_str())) {
    Serial.println("ส่งข้อมูลสำเร็จ!");
  } else {
    Serial.println("ส่งข้อมูลล้มเหลว! (เช็คเน็ต หรือ Token)");
  }

  delay(5000);
}