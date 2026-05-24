import { Server, Socket } from 'socket.io';
import { dbStore, ChatMessage, Biker } from '../db/store';
import { v4 as uuidv4 } from 'uuid';

export const registerSocketHandlers = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log(`Biker connected: ${socket.id}`);

    // Join Group Room
    socket.on('join-group', (data: {
      name: string;
      phone: string;
      bloodType: string;
      isHost: boolean;
      groupCode: string;
      lat?: number;
      lng?: number;
    }) => {
      const { name, phone, bloodType, isHost, groupCode, lat, lng } = data;
      const formattedCode = groupCode.toUpperCase();

      const group = dbStore.getGroup(formattedCode);
      if (!group) {
        socket.emit('error-msg', { message: 'Group not found' });
        return;
      }

      // If the joining user claims they are host, or if this group has no active hostId yet, 
      // or if it was the temp placeholder, associate this socket.id as hostId
      if (isHost || group.hostId.startsWith('host-')) {
        group.hostId = socket.id;
      }

      // Join Socket.io room
      socket.join(`group:${formattedCode}`);

      // Register or update biker in DB
      const biker = dbStore.updateBiker(socket.id, {
        name,
        phone,
        bloodType,
        isHost: group.hostId === socket.id,
        groupCode: formattedCode,
        lat: lat ?? 0,
        lng: lng ?? 0,
        online: true
      });

      console.log(`Biker ${name} joined group ${formattedCode} (Host: ${biker.isHost})`);

      // Broadcast list of all bikers in the group to all participants
      const bikers = dbStore.getBikersInGroup(formattedCode);
      io.to(`group:${formattedCode}`).emit('group-bikers-updated', bikers);

      // Send chat history for this group
      const messages = dbStore.getGroupMessages(formattedCode);
      socket.emit('chat-history', messages);

      // Broadcast user-joined event
      socket.to(`group:${formattedCode}`).emit('notification', {
        type: 'user-joined',
        message: `${name} joined the group`,
        biker
      });
    });

    // Join Trip Room
    socket.on('join-trip', (data: { tripId: string; groupCode: string }) => {
      const { tripId, groupCode } = data;
      const formattedCode = groupCode.toUpperCase();

      const trip = dbStore.getTrip(tripId);
      if (!trip) {
        socket.emit('error-msg', { message: 'Trip not found' });
        return;
      }

      socket.join(`trip:${tripId}`);

      // Update biker's active trip in DB
      const biker = dbStore.getBiker(socket.id);
      if (biker) {
        dbStore.updateBiker(socket.id, {
          name: biker.name,
          phone: biker.phone,
          bloodType: biker.bloodType,
          tripId,
          groupCode: formattedCode
        });

        // Broadcast to group and trip
        const tripBikers = dbStore.getBikersInTrip(tripId);
        io.to(`trip:${tripId}`).emit('trip-bikers-updated', tripBikers);
        
        io.to(`group:${formattedCode}`).emit('group-bikers-updated', dbStore.getBikersInGroup(formattedCode));

        console.log(`Biker ${biker.name} joined active trip: ${trip.name}`);
      }
    });

    // Update location
    socket.on('update-location', (data: { lat: number; lng: number; groupCode: string; tripId?: string }) => {
      const { lat, lng, groupCode, tripId } = data;
      const formattedCode = groupCode.toUpperCase();

      const biker = dbStore.updateBikerLocation(socket.id, lat, lng);

      if (biker) {
        // Broadcast location update to room
        if (tripId) {
          io.to(`trip:${tripId}`).emit('location-updated', {
            bikerId: socket.id,
            name: biker.name,
            lat,
            lng,
            lastUpdated: biker.lastUpdated
          });
        }
        
        // Also update group tracker
        io.to(`group:${formattedCode}`).emit('location-updated', {
          bikerId: socket.id,
          name: biker.name,
          lat,
          lng,
          lastUpdated: biker.lastUpdated
        });
      }
    });

    // Send chat message
    socket.on('send-message', (data: { message: string; groupCode: string; tripId?: string }) => {
      const { message, groupCode, tripId } = data;
      const formattedCode = groupCode.toUpperCase();

      const biker = dbStore.getBiker(socket.id);
      if (!biker) return;

      const chatMsg: ChatMessage = {
        id: uuidv4(),
        groupCode: formattedCode,
        tripId,
        senderName: biker.name,
        senderId: socket.id,
        message,
        timestamp: Date.now()
      };

      dbStore.saveMessage(chatMsg);

      // Send to trip room if within a trip, or group room
      if (tripId) {
        io.to(`trip:${tripId}`).emit('message-received', chatMsg);
      } else {
        io.to(`group:${formattedCode}`).emit('message-received', chatMsg);
      }
    });

    // Start Trip (socket fallback in addition to API)
    socket.on('start-trip', (data: { groupCode: string; tripId: string; name: string }) => {
      const formattedCode = data.groupCode.toUpperCase();
      io.to(`group:${formattedCode}`).emit('trip-started', {
        tripId: data.tripId,
        name: data.name,
        groupCode: formattedCode
      });
    });

    // End Trip (socket fallback in addition to API)
    socket.on('end-trip', (data: { groupCode: string; tripId: string }) => {
      const formattedCode = data.groupCode.toUpperCase();
      io.to(`group:${formattedCode}`).emit('trip-ended', { tripId: data.tripId });
      io.to(`trip:${data.tripId}`).emit('trip-ended', { tripId: data.tripId });
    });

    // Exit group/trip explicitly
    socket.on('leave-trip', (data: { tripId: string; groupCode: string }) => {
      const { tripId, groupCode } = data;
      const biker = dbStore.getBiker(socket.id);
      if (biker) {
        // Clear active trip
        dbStore.updateBiker(socket.id, {
          name: biker.name,
          phone: biker.phone,
          bloodType: biker.bloodType,
          tripId: undefined,
          groupCode: groupCode.toUpperCase()
        });

        socket.leave(`trip:${tripId}`);
        
        io.to(`trip:${tripId}`).emit('trip-bikers-updated', dbStore.getBikersInTrip(tripId));
        io.to(`group:${groupCode.toUpperCase()}`).emit('group-bikers-updated', dbStore.getBikersInGroup(groupCode));
        
        socket.to(`trip:${tripId}`).emit('notification', {
          type: 'user-left',
          message: `${biker.name} left the trip`
        });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      const biker = dbStore.getBiker(socket.id);
      if (biker) {
        dbStore.setBikerOffline(socket.id);
        const groupCode = biker.groupCode;
        const tripId = biker.tripId;

        if (groupCode) {
          io.to(`group:${groupCode}`).emit('group-bikers-updated', dbStore.getBikersInGroup(groupCode));
          io.to(`group:${groupCode}`).emit('notification', {
            type: 'user-offline',
            message: `${biker.name} went offline`
          });
        }

        if (tripId) {
          io.to(`trip:${tripId}`).emit('trip-bikers-updated', dbStore.getBikersInTrip(tripId));
        }

        console.log(`Biker went offline: ${biker.name} (${socket.id})`);
      }
    });
  });
};
