const express = require('express');
const http = require('http');
const mqtt = require('mqtt');
const { Server } = require('socket.io');
const path = require('path');

const MQTT_BROKER = process.env.MQTT_BROKER || 'mqtt://192.168.0.196:1883';
const PORT = process.env.PORT || 3000;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const roomState = {
  temperatura: null,
  umidita: null,
  luce: null,
  presenza: null,
  lastUpdate: null
};

const client = mqtt.connect(MQTT_BROKER);

client.on('connect', () => {
  console.log('Connesso al broker MQTT', MQTT_BROKER);
  client.subscribe('stanza/#', (err) => {
    if (err) console.error('Errore subscribe:', err);
  });
});

client.on('message', (topic, payload) => {
  const key = topic.replace('stanza/', '');
  const value = parseFloat(payload.toString()) || payload.toString();
  if (key in roomState) {
    roomState[key] = value;
    roomState.lastUpdate = new Date().toISOString();
    io.emit('stanza', { ...roomState });
  }
});

client.on('error', (err) => console.error('MQTT error:', err));

io.on('connection', (socket) => {
  socket.emit('stanza', { ...roomState });
});

server.listen(PORT, () => {
  console.log(`Digital Twin in ascolto su http://localhost:${PORT}`);
});
