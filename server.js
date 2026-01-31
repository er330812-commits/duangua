const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" } 
});

let totalTaps = 0;
const GOAL = 2500;

// Phục vụ file giao diện (nếu bạn để chung một folder)
app.use(express.static(__dirname));

io.on('connection', (socket) => {
    // Gửi dữ liệu hiện tại khi có máy mới kết nối
    socket.emit('updateData', totalTaps);

    // Khi nhận tín hiệu tap từ bất kỳ ai
    socket.on('sendTap', () => {
        if (totalTaps < GOAL) {
            totalTaps += 1;
            // Phát tín hiệu cho tất cả mọi người (bao gồm cả màn hình chính)
            io.emit('updateData', totalTaps);
        }
    });

    // Reset game cho sự kiện tiếp theo (gửi từ máy Admin nếu cần)
    socket.on('resetGame', () => {
        totalTaps = 0;
        io.emit('updateData', totalTaps);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});