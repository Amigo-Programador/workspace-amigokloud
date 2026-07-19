const express = require('express'); // conectara con el frontend
const WebSocket = require('ws'); // permite la comunicacion con mi PC
const pty = require('node-pty'); // abre una consola 
const os = require('os'); // obtiene datos sobre mi SO

const app = express();
app.use(express.static('../frontend')); // cuando se invoque app, ira a esta carpeta y automaticamente lee el archivo index.html


const server = app.listen(3000, () => { // abre el puerto 3000 y nunca lo apagues
    console.log('🚀 KubeAmigo corriendo en http://localhost:3000');
}); // cuando alguien haga una peticion al puerto 3000 → invoca el express.static → index.html

const webSocket = new WebSocket.Server({ server }); // abre una conexion websocket en el puerto 3000 y se queda esperando

webSocket.on('connection', ws => { //se ejecuta cuando alguien se conecta
    console.log('✨ Nuevo estudiante en AmigoKloud conectado');
    // subproceso dentro del programa node.js
    const ptyProcess = pty.spawn('docker', ['run', '-it', '--rm', 'amigokloud'], // --rm Se borra al cerrar para no dejar basura, El nombre que le pusimos en el paso 1
        { cols: 80, rows: 24 }); // crea un terminal y solo escucha lo que node.js le diga
    
    // informacion que llega a traves del websocket
    ptyProcess.onData(data => ws.send(data)); // [output] backend → frontend   
    ws.on('message', msg => ptyProcess.write(msg.toString())); // [input] frontend → backend

    ws.on('close', () => {
        console.log('--- AmigoKloud - Close connection... ---');
        ptyProcess.kill();
        console.log('🛑 Contenedor destruido');
    });

    ws.on('error', (err) => {
        console.error('Error en WebSocket:', err);
        ptyProcess.kill();
    });
});
