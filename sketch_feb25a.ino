#include <ESP8266WiFi.h>
#include <DHT.h>
#include "secrets.h"

#define DHTPIN 2
#define DHTTYPE DHT11

DHT dht(DHTPIN, DHTTYPE);
WiFiServer server(80);

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  server.begin();
  Serial.println(WiFi.localIP());
}

void loop() {
  WiFiClient client = server.available();
  if (!client) return;

  float h = dht.readHumidity();
  float t = dht.readTemperature();

  String html = "HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n";
  html += "<html><body>";
  html += "<h2>Sensore DHT11</h2>";
  html += "<p>Temperatura: " + String(t) + " &deg;C</p>";
  html += "<p>Umidita: " + String(h) + " %</p>";
  html += "</body></html>";

  client.print(html);
  client.stop();
}