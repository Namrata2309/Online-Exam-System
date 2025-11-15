// src/websocket/handlers.js
module.exports = function setupWebSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Heartbeat handler
    socket.on('heartbeat', (data) => {
      console.log(`Heartbeat from attempt ${data.attempt_id}`);
      // Check for tab visibility or suspicious activity
      socket.emit('heartbeat_ack', { timestamp: Date.now() });
    });

    // Flag attempt
    socket.on('flag_attempt', (data) => {
      console.log(`Flagging attempt ${data.attempt_id}: ${data.reason}`);
      socket.broadcast.emit('attempt_flagged', {
        attempt_id: data.attempt_id,
        reason: data.reason,
        timestamp: Date.now()
      });
    });

    // Visibility change detection
    socket.on('visibility_change', (data) => {
      if (!data.visible) {
        console.log(`Tab hidden for attempt ${data.attempt_id}`);
        socket.emit('flag', { reason: 'Tab visibility changed' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};
