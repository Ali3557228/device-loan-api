const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);
  
  // Handle API mock endpoints
  if (req.url.startsWith('/api/')) {
    handleMockAPI(req, res);
    return;
  }
  
  // Serve static files
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, 'src/frontend', filePath);
  
  const extname = path.extname(filePath);
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';
  
  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // File not found
        res.writeHead(404);
        res.end('File not found');
      } else {
        // Server error
        res.writeHead(500);
        res.end('Server error: ' + err.code);
      }
    } else {
      // Success
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

function handleMockAPI(req, res) {
  res.writeHead(200, { 
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  
  // Mock API responses
  const mockData = {
    '/api/devices': {
      devices: [
        {
          id: 'device-1',
          name: 'Dell Latitude Laptop',
          type: 'laptop',
          status: 'available',
          available: 3,
          location: 'Library Tech Desk'
        }
      ]
    },
    '/api/loans': {
      success: true,
      message: 'Device reserved successfully'
    }
  };
  
  const response = mockData[req.url] || { error: 'Endpoint not found' };
  res.end(JSON.stringify(response));
}

server.listen(PORT, () => {
  console.log(`Frontend server running at http://localhost:${PORT}/`);
  console.log(`Open in browser: http://localhost:${PORT}/`);
});
