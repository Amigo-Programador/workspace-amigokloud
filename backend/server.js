const express = require('express');
const WebSocket = require('ws');
const pty = require('node-pty');
const os = require('os');

const app = express();
app.use(express.static('../frontend')); // Aquí vivirá nuestro HTML

// Iniciamos el servidor en el puerto 3000
const server = app.listen(3000, () => {
    console.log('🚀 KubeAmigo corriendo en http://localhost:3000');
});

const wss = new WebSocket.Server({ server });

// Detectamos si usas Windows (powershell) o Mac/Linux (bash)
const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';

wss.on('connection', ws => {
    // Abrimos una terminal real oculta en el servidor
    const ptyProcess = pty.spawn(shell, [], { cols: 80, rows: 24 });
    
    // Lo que sale de la terminal, lo mandamos al navegador
    ptyProcess.onData(data => ws.send(data));
    
    // Lo que el usuario teclea en el navegador, lo metemos a la terminal
    ws.on('message', msg => ptyProcess.write(msg.toString()));
});