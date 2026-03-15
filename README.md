# Room Twin

A lightweight IoT digital twin for indoor environment monitoring. Room Twin reads real-time sensor data from a physical room and exposes it via MQTT and HTTP, ready to be consumed by any digital twin platform or visualization tool (e.g. Grasshopper/Rhino).

## Features

- Temperature and humidity monitoring (DHT22)
- Light level monitoring (LDR)
- Presence detection (HC-SR501 PIR)
- Local OLED display with rotating pages
- HTTP web server with auto-refresh dashboard
- MQTT publishing for IoT integration
- Resilient: works without MQTT broker, reconnects automatically
- Node.js dashboard that subscribes to MQTT and streams data to the browser via Socket.IO

---

## Hardware Requirements

| Component | Model | Notes |
|-----------|-------|-------|
| Microcontroller | ESP32 NodeMCU (e.g. AZDelivery, CP2102) | WiFi and enough GPIO |
| Temp/Humidity sensor | DHT22 (AM2302) | 3-pin module |
| Light sensor | LDR photoresistor | With 10k Ohm pull-down resistor |
| Presence sensor | HC-SR501 PIR | Powered at 5V |
| Display | OLED 0.96" I2C SSD1306 | 128x64 px |
| Resistor | 10k Ohm | For LDR voltage divider |
| Breadboard | 830 tie-points | Or perfboard for a stable build |
| Jumper wires | Male-to-male and male-to-female | |
| Power supply | 5V USB charger (min 1A) | Micro-USB |

---

## Wiring

| Component | Pin | ESP32 GPIO |
|-----------|-----|------------|
| DHT22 | + | 3.3V |
| DHT22 | - | GND |
| DHT22 | OUT | GPIO 4 |
| OLED | VCC | 3.3V |
| OLED | GND | GND |
| OLED | SCL | GPIO 22 |
| OLED | SDA | GPIO 21 |
| LDR | leg A | 3.3V |
| LDR | leg B | GPIO 34 and 10k Ohm to GND |
| HC-SR501 | VCC | 5V |
| HC-SR501 | GND | GND |
| HC-SR501 | OUT | GPIO 32 |

---

## Software Requirements

**For the Node.js dashboard**

- Node.js 18+
- MQTT broker on your network (e.g. Mosquitto)

**For the ESP32 firmware**

- Arduino IDE 2.x
- ESP32 board package by Espressif (via Board Manager)
- Libraries:
  - DHT sensor library (Adafruit)
  - Adafruit Unified Sensor
  - PubSubClient (Nick O'Leary)
  - Adafruit SSD1306
  - Adafruit GFX Library

---

## MQTT Broker (optional)

The device works without a broker; MQTT is optional and used when available.

Install Mosquitto on Linux:

```bash
sudo apt install mosquitto mosquitto-clients
sudo systemctl enable mosquitto
sudo systemctl start mosquitto
```

Add to `/etc/mosquitto/mosquitto.conf`:

```
listener 1883
allow_anonymous true
```

---

## MQTT Topics

| Topic | Type | Example |
|-------|------|---------|
| stanza/temperatura | float | 24.3 |
| stanza/umidita | float | 61.5 |
| stanza/luce | int | 1823 |
| stanza/presenza | bool | 1 |

---

## HTTP Endpoints (ESP32)

When running the full firmware on the ESP32:

| Endpoint | Description |
|----------|-------------|
| `http://<ESP32_IP>/` | Dashboard with auto-refresh |
| `http://<ESP32_IP>/json` | JSON data for integrations |

---

## Quick start (Node.js dashboard)

```bash
npm install
npm start
```

Open **http://localhost:3000** in your browser. Data updates in real time when the broker receives messages on `stanza/#`.

---

## Configuration

**Node.js dashboard**

Environment variables:

- **MQTT_BROKER** — MQTT broker URL (default: `mqtt://192.168.0.196:1883`)
- **PORT** — Web server port (default: `3000`)

Example:

```bash
MQTT_BROKER=mqtt://192.168.0.196:1883 PORT=3000 npm start
```

**ESP32 / ESP8266 sketch**

Do not put WiFi or MQTT credentials in the sketch. Use a separate header that is not committed:

1. Copy the example: `cp secrets.example.h secrets.h`
2. Edit `secrets.h` and set your WiFi SSID, password, and MQTT broker IP.
3. Do not commit `secrets.h`; it is listed in `.gitignore`.

The sketch includes `secrets.h` and uses `WIFI_SSID` and `WIFI_PASSWORD` (and optionally broker address if defined there).

---

## Access from mobile (outside your LAN)

To open the dashboard from your phone when you are not at home:

**Option 1: Tailscale (recommended)**

1. On the machine running `npm start`: install [Tailscale](https://tailscale.com) and run `tailscale up` (log in with the link it prints).
2. On your phone: install the Tailscale app and sign in with the same account.
3. In Tailscale, find the machine IP (e.g. `100.x.x.x`), then in the phone browser open `http://100.x.x.x:3000`.

No router port forwarding needed.

**Option 2: ngrok**

For a quick public URL:

```bash
ngrok http 3000
```

Use the generated URL (e.g. `https://xxxx.ngrok.io`) in your phone browser. On the free tier the URL changes each time you start ngrok.

---

## Check MQTT data

To confirm messages are reaching the broker:

```bash
mosquitto_sub -h 192.168.0.196 -t "stanza/#" -v
```

---

## Next steps

- PCB design with KiCad
- 3D-printed enclosure
- Grasshopper/Rhino digital twin visualization
- InfluxDB and Grafana time-series dashboard
- CO2 / air quality sensor (e.g. SGP30)

---

## License

Use and adapt as you like. If you reuse it, a link back or credit is appreciated.
