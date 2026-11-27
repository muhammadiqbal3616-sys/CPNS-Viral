const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const WebSocket = require('ws');

const PORT = 3000;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const server = http.createServer((req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);

  // Endpoint API untuk mendapatkan info IP LAN server
  if (reqPath === '/api/network-info') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({
      localIp: getLocalIp(),
      port: PORT
    }));
    return;
  }

  // Endpoint API daftar room aktif
  if (reqPath === '/api/live-rooms') {
    const activeRoomsList = [];
    rooms.forEach((r, id) => {
      activeRoomsList.push({
        id,
        hostName: r.hostName,
        spectatorCount: r.spectators.size,
        pageIndex: r.pageIndex,
        totalPages: r.totalPages,
        createdAt: r.createdAt
      });
    });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({ rooms: activeRoomsList }));
    return;
  }

  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';

  const filePath = path.join(PUBLIC_DIR, reqPath);

  // Mencegah directory traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

// ============================================================================
// Real-time Live Sharing WebSocket Engine
// ============================================================================
const wss = new WebSocket.Server({ server });

// Map: roomId -> { hostWs, hostName, activePageData, paperStyle, pageIndex, totalPages, spectators: Set, createdAt }
const rooms = new Map();

function sendJson(ws, obj) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify(obj));
    } catch (e) {
      console.error('WS send error:', e);
    }
  }
}

function broadcastToRoom(roomId, obj, excludeWs = null) {
  const room = rooms.get(roomId);
  if (!room) return;

  const msg = JSON.stringify(obj);

  // Kirim ke host jika bukan excluded
  if (room.hostWs && room.hostWs !== excludeWs && room.hostWs.readyState === WebSocket.OPEN) {
    try { room.hostWs.send(msg); } catch (e) {}
  }

  // Kirim ke semua spectators
  for (const client of room.spectators) {
    if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
      try { client.send(msg); } catch (e) {}
    }
  }
}

wss.on('connection', (ws) => {
  ws.roomId = null;
  ws.isHost = false;
  ws.userName = 'Peserta';

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());

      if (msg.type === 'CREATE_ROOM') {
        const roomId = (msg.roomId || `CPNS-${Math.floor(1000 + Math.random() * 9000)}`).toUpperCase();
        
        // Bersihkan room lama jika host membuat room baru
        if (ws.roomId && rooms.has(ws.roomId) && rooms.get(ws.roomId).hostWs === ws) {
          const oldRoom = rooms.get(ws.roomId);
          broadcastToRoom(ws.roomId, { type: 'ROOM_CLOSED', message: 'Host telah menutup room ini.' });
          rooms.delete(ws.roomId);
        }

        ws.roomId = roomId;
        ws.isHost = true;
        ws.userName = msg.hostName || 'Host Cakaran';

        rooms.set(roomId, {
          roomId,
          hostWs: ws,
          hostName: ws.userName,
          activePageData: msg.activePageData || '',
          paperStyle: msg.paperStyle || 'grid',
          pageIndex: msg.pageIndex || 0,
          totalPages: msg.totalPages || 1,
          spectators: new Set(),
          createdAt: Date.now()
        });

        console.log(`[LiveSharing] Room dibuat: ${roomId} oleh ${ws.userName}`);
        sendJson(ws, {
          type: 'ROOM_CREATED',
          roomId,
          hostName: ws.userName
        });
      }

      else if (msg.type === 'JOIN_ROOM') {
        const targetRoomId = (msg.roomId || '').trim().toUpperCase();
        const room = rooms.get(targetRoomId);

        if (!room) {
          sendJson(ws, {
            type: 'JOIN_ERROR',
            message: `Room "${targetRoomId}" tidak ditemukan atau siaran sudah berakhir.`
          });
          return;
        }

        ws.roomId = targetRoomId;
        ws.isHost = false;
        ws.userName = msg.userName || 'Penonton';

        room.spectators.add(ws);
        console.log(`[LiveSharing] ${ws.userName} bergabung ke room ${targetRoomId} (Total: ${room.spectators.size})`);

        // Balas ke spectator dengan data canvas & halaman host terkini
        sendJson(ws, {
          type: 'ROOM_JOINED',
          roomId: targetRoomId,
          hostName: room.hostName,
          activePageData: room.activePageData,
          paperStyle: room.paperStyle,
          pageIndex: room.pageIndex,
          totalPages: room.totalPages,
          spectatorCount: room.spectators.size
        });

        // Beritahu Host & penonton lain tentang perubahan jumlah penonton
        broadcastToRoom(targetRoomId, {
          type: 'SPECTATOR_COUNT',
          count: room.spectators.size
        });
      }

      else if (msg.type === 'HOST_CANVAS_UPDATE') {
        if (!ws.isHost || !ws.roomId) return;
        const room = rooms.get(ws.roomId);
        if (!room) return;

        room.activePageData = msg.activePageData;
        if (msg.paperStyle) room.paperStyle = msg.paperStyle;
        if (typeof msg.pageIndex === 'number') room.pageIndex = msg.pageIndex;
        if (typeof msg.totalPages === 'number') room.totalPages = msg.totalPages;

        // Siarkan update canvas ke semua spectator
        for (const client of room.spectators) {
          sendJson(client, {
            type: 'CANVAS_UPDATE',
            activePageData: msg.activePageData,
            paperStyle: room.paperStyle,
            pageIndex: room.pageIndex,
            totalPages: room.totalPages
          });
        }
      }

      else if (msg.type === 'HOST_LIVE_STROKE') {
        if (!ws.isHost || !ws.roomId) return;
        const room = rooms.get(ws.roomId);
        if (!room) return;

        // Siarkan goresan real-time ke semua spectator
        for (const client of room.spectators) {
          sendJson(client, {
            type: 'LIVE_STROKE',
            stroke: msg.stroke
          });
        }
      }

      else if (msg.type === 'HOST_CLEAR_CANVAS') {
        if (!ws.isHost || !ws.roomId) return;
        const room = rooms.get(ws.roomId);
        if (!room) return;

        room.activePageData = '';
        for (const client of room.spectators) {
          sendJson(client, { type: 'CANVAS_CLEAR' });
        }
      }

      else if (msg.type === 'LEAVE_ROOM') {
        cleanupClient(ws);
      }

    } catch (err) {
      console.error('[LiveSharing] Error handling WS message:', err);
    }
  });

  ws.on('close', () => {
    cleanupClient(ws);
  });
});

function cleanupClient(ws) {
  if (!ws.roomId) return;
  const room = rooms.get(ws.roomId);
  if (!room) return;

  if (ws.isHost) {
    console.log(`[LiveSharing] Host menutup room ${ws.roomId}`);
    broadcastToRoom(ws.roomId, {
      type: 'ROOM_CLOSED',
      message: 'Host telah mengakhiri sesi live sharing canvas.'
    }, ws);
    rooms.delete(ws.roomId);
  } else {
    room.spectators.delete(ws);
    console.log(`[LiveSharing] Spectator keluar dari ${ws.roomId} (Sisa: ${room.spectators.size})`);
    broadcastToRoom(ws.roomId, {
      type: 'SPECTATOR_COUNT',
      count: room.spectators.size
    });
  }

  ws.roomId = null;
  ws.isHost = false;
}

server.listen(PORT, '0.0.0.0', () => {
  const localIp = getLocalIp();
  console.log(`\n======================================================`);
  console.log(`🚀 Server Website Belajar CPNS + Live Sharing Aktif!`);
  console.log(`------------------------------------------------------`);
  console.log(`💻 Buka di Laptop:  http://localhost:${PORT}`);
  console.log(`📱 Buka di HP (WiFi yang sama): http://${localIp}:${PORT}`);
  console.log(`📡 WebSocket Real-time Live Canvas Ready!`);
  console.log(`======================================================\n`);
});
