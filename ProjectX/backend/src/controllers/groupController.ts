import { Request, Response } from 'express';
import { dbStore } from '../db/store';

// Helper to generate a unique 6-digit alphanumeric code
function generateUniqueCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  let attempts = 0;
  
  do {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    attempts++;
  } while (dbStore.getGroup(code) !== undefined && attempts < 100);

  return code;
}

export const createGroup = (req: Request, res: Response) => {
  try {
    const { name, hostName, hostPhone, hostBloodType } = req.body;

    if (!name || !hostName) {
      return res.status(400).json({ error: 'Group name and Host name are required' });
    }

    const code = generateUniqueCode();
    // We generate a temp host ID, which will be updated when they join via Socket.io
    const tempHostId = `host-${Date.now()}`;
    const group = dbStore.createGroup(code, name, tempHostId);

    return res.status(201).json({
      message: 'Group created successfully',
      code,
      group
    });
  } catch (error) {
    console.error('Error creating group:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const getGroup = (req: Request, res: Response) => {
  try {
    const { code } = req.params;
    const group = dbStore.getGroup(code);

    if (!group) {
      return res.status(404).json({ error: 'Group not found with this code' });
    }

    // Get all online bikers in the group
    const bikers = dbStore.getBikersInGroup(code);
    const trips = dbStore.getGroupTrips(code);

    return res.status(200).json({
      group,
      bikers,
      trips
    });
  } catch (error) {
    console.error('Error fetching group:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
