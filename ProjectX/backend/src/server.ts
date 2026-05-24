import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import apiRouter from './routes/api';
import { registerSocketHandlers } from './socket/handler';

const app = express();
const server = http.createServer(app);

// Enable CORS for frontend Vite development server (usually port 5173 or 3000)
app.use(cors({
  origin: '*', // Allow all in local development for easier multi-device testing
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true
}));

app.use(express.json());

// API Routes
app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', time: new Date() });
});

// Root welcome endpoint
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>RideSync Backend Server</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0b0f19; color: #f3f4f6; text-align: center; padding: 4rem 2rem; margin: 0; }
          .card { background: #131b2e; padding: 2.5rem; border-radius: 16px; display: inline-block; border: 1px solid rgba(255,255,255,0.08); box-shadow: 0 10px 30px rgba(0,0,0,0.4); max-width: 500px; text-align: left; }
          h1 { color: #00f2fe; margin-top: 0; font-size: 1.8rem; display: flex; align-items: center; gap: 10px; }
          p { color: #9ca3af; line-height: 1.5; font-size: 0.95rem; }
          a { color: #00f2fe; text-decoration: none; font-weight: 600; border-bottom: 1px dashed rgba(0, 242, 254, 0.4); transition: all 0.2s; }
          a:hover { color: #4facfe; border-bottom-style: solid; }
          .btn { display: block; text-align: center; background: linear-gradient(135deg, #4facfe, #00f2fe); color: #000; padding: 0.8rem 1.5rem; border-radius: 8px; font-weight: bold; border-bottom: none; margin: 1.5rem 0; box-shadow: 0 0 15px rgba(0, 242, 254, 0.25); }
          .btn:hover { transform: translateY(-1px); box-shadow: 0 0 20px rgba(0, 242, 254, 0.4); color: #000; }
          .endpoints { font-family: monospace; font-size: 0.8rem; background: rgba(0,0,0,0.2); padding: 10px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.04); color: #c1c7d0; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>🚴 RideSync Backend API</h1>
          <p>The backend Node/Express server and WebSockets are active and healthy.</p>
          <a class="btn" href="http://localhost:5173" target="_blank">Access the Web Dashboard</a>
          <div class="endpoints">
            <strong>Endpoints:</strong><br/>
            🟢 GET /health<br/>
            🔵 GET /api/groups/:code<br/>
            🟡 POST /api/groups<br/>
            🟠 POST /api/trips
          </div>
        </div>
      </body>
    </html>
  `);
});


// Configure Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Register Sockets
registerSocketHandlers(io);

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`========================================`);
  console.log(` RideSync Backend Server is running!`);
  console.log(` Port: ${PORT}`);
  console.log(` API Endpoint: http://localhost:${PORT}/api`);
  console.log(` WebSocket server listening...`);
  console.log(`========================================`);
});
