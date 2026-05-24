import fs from 'fs';
import path from 'path';

export interface Biker {
  id: string; // Socket ID or unique ID
  name: string;
  phone: string;
  bloodType: string;
  lat: number;
  lng: number;
  lastUpdated: number;
  isHost: boolean;
  groupCode?: string;
  tripId?: string;
  online: boolean;
}

export interface Group {
  code: string;
  name: string;
  hostId: string;
  createdTime: number;
}

export interface Trip {
  id: string;
  groupCode: string;
  name: string;
  status: 'active' | 'completed' | 'cancelled';
  startTime?: number;
  endTime?: number;
}

export interface ChatMessage {
  id: string;
  groupCode: string;
  tripId?: string;
  senderName: string;
  senderId: string;
  message: string;
  timestamp: number;
}

interface Schema {
  groups: Record<string, Group>;
  trips: Record<string, Trip>;
  bikers: Record<string, Biker>;
  messages: ChatMessage[];
}

const DB_PATH = path.join(__dirname, '../../ridesync-db.json');

class Store {
  private data: Schema = {
    groups: {},
    trips: {},
    bikers: {},
    messages: []
  };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        this.data = JSON.parse(raw);
        // Reset all biker online statuses to offline on boot to avoid stale connections
        for (const id in this.data.bikers) {
          this.data.bikers[id].online = false;
        }
      } else {
        this.save();
      }
    } catch (err) {
      console.error('Error loading database, initializing empty store', err);
      this.data = { groups: {}, trips: {}, bikers: {}, messages: [] };
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving database', err);
    }
  }

  // Group Operations
  public getGroup(code: string): Group | undefined {
    return this.data.groups[code.toUpperCase()];
  }

  public createGroup(code: string, name: string, hostId: string): Group {
    const formattedCode = code.toUpperCase();
    const newGroup: Group = {
      code: formattedCode,
      name,
      hostId,
      createdTime: Date.now()
    };
    this.data.groups[formattedCode] = newGroup;
    this.save();
    return newGroup;
  }

  // Trip Operations
  public getTrip(id: string): Trip | undefined {
    return this.data.trips[id];
  }

  public getGroupTrips(groupCode: string): Trip[] {
    const formattedCode = groupCode.toUpperCase();
    return Object.values(this.data.trips).filter(t => t.groupCode === formattedCode);
  }

  public createTrip(id: string, groupCode: string, name: string): Trip {
    const formattedCode = groupCode.toUpperCase();
    const newTrip: Trip = {
      id,
      groupCode: formattedCode,
      name,
      status: 'active',
      startTime: Date.now()
    };
    this.data.trips[id] = newTrip;
    this.save();
    return newTrip;
  }

  public updateTripStatus(id: string, status: 'completed' | 'cancelled'): Trip | undefined {
    const trip = this.data.trips[id];
    if (trip) {
      trip.status = status;
      trip.endTime = Date.now();
      this.save();
    }
    return trip;
  }

  // Biker Operations
  public getBiker(id: string): Biker | undefined {
    return this.data.bikers[id];
  }

  public updateBiker(
    id: string,
    updates: Partial<Biker> & { name: string; phone: string; bloodType: string }
  ): Biker {
    const existing = this.data.bikers[id];
    const biker: Biker = {
      id,
      name: updates.name,
      phone: updates.phone,
      bloodType: updates.bloodType,
      lat: updates.lat ?? (existing ? existing.lat : 0),
      lng: updates.lng ?? (existing ? existing.lng : 0),
      lastUpdated: Date.now(),
      isHost: updates.isHost ?? (existing ? existing.isHost : false),
      groupCode: updates.groupCode ?? (existing ? existing.groupCode : undefined),
      tripId: updates.tripId ?? (existing ? existing.tripId : undefined),
      online: updates.online ?? true
    };
    this.data.bikers[id] = biker;
    this.save();
    return biker;
  }

  public updateBikerLocation(id: string, lat: number, lng: number): Biker | undefined {
    const biker = this.data.bikers[id];
    if (biker) {
      biker.lat = lat;
      biker.lng = lng;
      biker.lastUpdated = Date.now();
      this.save();
    }
    return biker;
  }

  public setBikerOffline(id: string): Biker | undefined {
    const biker = this.data.bikers[id];
    if (biker) {
      biker.online = false;
      this.save();
    }
    return biker;
  }

  public getBikersInGroup(groupCode: string): Biker[] {
    const formattedCode = groupCode.toUpperCase();
    return Object.values(this.data.bikers).filter(b => b.groupCode === formattedCode && b.online);
  }

  public getBikersInTrip(tripId: string): Biker[] {
    return Object.values(this.data.bikers).filter(b => b.tripId === tripId && b.online);
  }

  // Chat Operations
  public getGroupMessages(groupCode: string): ChatMessage[] {
    const formattedCode = groupCode.toUpperCase();
    return this.data.messages.filter(m => m.groupCode === formattedCode);
  }

  public saveMessage(message: ChatMessage): ChatMessage {
    this.data.messages.push(message);
    this.save();
    return message;
  }
}

export const dbStore = new Store();
