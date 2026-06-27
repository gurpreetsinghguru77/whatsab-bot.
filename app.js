import express from 'express';
import pkg from 'whatsapp-web.js';
import dotenv from 'dotenv';
import { generateReply } from './gemini.js';
import { clearHistory } from './history.js';

const { Client, LocalAuth } = pkg;

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

let whatsappStatus = 'initializing';
let latestQrCode = '';

// Initialize Express status dashboard
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>WhatsApp AI Assistant Status</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #f0f2f5; margin: 0; padding: 40px; display: flex; align-items: center; justify-content: center; min-height: 80vh; }
          .card { background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); max-width: 480px; width: 100%; text-align: center; }
          h1 { color: #075e54; margin-top: 0; margin-bottom: 20px; font-size: 24px; }
          .status-container { margin: 15px 0; }
          .status { display: inline-block; padding: 8px 18px; border-radius: 20px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
          .initializing { background-color: #ffeeba; color: #856404; }
          .qr-ready { background-color: #cce5ff; color: #004085; }
          .ready { background-color: #d4edda; color: #155724; }
          .disconnected { background-color: #f8d7da; color: #721c24; }
          .qr-container { display: flex; justify-content: center; align-items: center; margin: 30px 0; background: #fafafa; padding: 20px; border-radius: 8px; border: 1px dashed #ddd; min-height: 256px; }
          .instructions { color: #666; font-size: 14px; line-height: 1.5; }
          hr { border: 0; border-top: 1px solid #eee; margin: 25px 0; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>WhatsApp AI Assistant</h1>
          <div class="status-container">
            <span class="status ${whatsappStatus}">${whatsappStatus}</span>
          </div>
          
          <hr/>

          ${whatsappStatus === 'qr-ready' && latestQrCode ? `
            <p>Scan this QR code with your WhatsApp app (Linked Devices) to login:</p>
            <div class="qr-container">
              <div id="qrcode"></div>
            </div>
          ` : whatsappStatus === 'ready' ? `
            <div style="padding: 20px; color: #155724; font-weight: 500;">
              🎉 Bot is successfully linked and active!
            </div>
          ` : `
            <div class="qr-container">
              <p style="color: #888;">Waiting for WhatsApp connection...</p>
            </div>
          `}
          
          <hr/>
          <p class="instructions">Send <strong>!reset</strong> in any chat to reset AI conversational memory.</p>
        </div>

        <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
        <script>
          const qrText = "${latestQrCode}";
          if (qrText && document.getElementById("qrcode")) {
            new QRCode(document.getElementById("qrcode"), {
              text: qrText,
              width: 256,
              height: 256,
              colorDark : "#000000",
              colorLight : "#ffffff",
              correctLevel : QRCode.CorrectLevel.H
            });
          }

          // Auto refresh page on status change
          let currentStatus = "${whatsappStatus}";
          setInterval(async () => {
            try {
              const res = await fetch('/status');
              const data = await res.json();
              if (data.status !== currentStatus) {
                window.location.reload();
              }
            } catch (e) {}
          }, 2000);
        </script>
      </body>
    </html>
  `);
});

app.get('/status', (req, res) => {
  res.json({
    status: whatsappStatus,
    latestQrCode: whatsappStatus === 'qr-ready' ? latestQrCode : '',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`[EXPRESS] Status server running on http://localhost:${PORT}`);
});

// Initialize WhatsApp Web Client
console.log('[WHATSAPP] Initializing client...');
const client = new Client({
  authStrategy: new LocalAuth({
    dataPath: './.wwebjs_auth' // Stores session file locally to survive restarts
  }),
  puppeteer: {
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu'
    ]
  }
});

// Event: QR Code received (required for authentication)
client.on('qr', (qr) => {
  whatsappStatus = 'qr-ready';
  latestQrCode = qr;
  console.log('\n[WHATSAPP] QR Code generated! Please open http://localhost:3000 in your web browser to scan it.');
});

// Event: Client successfully authenticated and ready
client.on('ready', () => {
  whatsappStatus = 'ready';
  latestQrCode = '';
  console.log('\n=============================================');
  console.log('  [SUCCESS] WhatsApp AI Assistant is READY!  ');
  console.log('=============================================\n');
});

// Event: Message received
client.on('message', async (msg) => {
  try {
    // 1. Ignore group chats (reply only to direct personal chats)
    if (!msg.from.endsWith('@c.us')) {
      return;
    }

    // 2. Ignore messages sent by system or broadcast
    if (msg.isStatus || msg.from === 'status@broadcast') {
      return;
    }

    const messageText = msg.body ? msg.body.trim() : '';

    if (!messageText) return;

    console.log(`[INCOMING] From: ${msg.from} | Msg: "${messageText}"`);

    // 3. Admin command to clear chat memory
    if (messageText.toLowerCase() === '!reset') {
      clearHistory(msg.from);
      await msg.reply('✨ *Your chat history has been reset.* How can I help you today?');
      console.log(`[SYSTEM] Reset chat history for ${msg.from}`);
      return;
    }

    // 4. Generate AI response using Gemini
    const reply = await generateReply(msg.from, messageText);

    // 5. Send reply to user
    await msg.reply(reply);
    console.log(`[OUTGOING] To: ${msg.from} | Reply: "${reply.replace(/\n/g, ' ')}"`);

  } catch (error) {
    console.error('[ERROR] Error processing message:', error);
  }
});

// Event: Authentication failure
client.on('auth_failure', (msg) => {
  whatsappStatus = 'disconnected';
  console.error('[WHATSAPP] Authentication failure:', msg);
});

// Event: Client disconnected
client.on('disconnected', (reason) => {
  whatsappStatus = 'disconnected';
  console.log('[WHATSAPP] Client was disconnected:', reason);
});

client.initialize();
