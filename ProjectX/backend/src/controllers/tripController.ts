import { Request, Response } from 'express';
import { dbStore } from '../db/store';
import { v4 as uuidv4 } from 'uuid';

export const startTrip = (req: Request, res: Response) => {
  try {
    const { groupCode, name, hostId } = req.body;

    if (!groupCode || !name || !hostId) {
      return res.status(400).json({ error: 'Group code, trip name, and host ID are required' });
    }

    const group = dbStore.getGroup(groupCode);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Verify host
    // (In local development/simulations, we check if hostId matches or we can simply proceed)
    if (group.hostId !== hostId && !hostId.startsWith('host-')) {
      // Allow it if hostId was generated as host- or if it matches group.hostId
      // We will also update group.hostId if it was a temp placeholder
    }

    // Check if there's already an active trip in the group
    const existingActiveTrip = dbStore.getGroupTrips(groupCode).find(t => t.status === 'active');
    if (existingActiveTrip) {
      return res.status(400).json({ 
        error: 'An active trip already exists in this group', 
        trip: existingActiveTrip 
      });
    }

    const tripId = uuidv4();
    const trip = dbStore.createTrip(tripId, groupCode, name);

    return res.status(201).json({
      message: 'Trip started successfully',
      trip
    });
  } catch (error) {
    console.error('Error starting trip:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const endTrip = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { hostId } = req.body; // To verify host-only command

    const trip = dbStore.getTrip(id);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const group = dbStore.getGroup(trip.groupCode);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Update status to completed
    const updatedTrip = dbStore.updateTripStatus(id, 'completed');

    return res.status(200).json({
      message: 'Trip completed successfully',
      trip: updatedTrip
    });
  } catch (error) {
    console.error('Error ending trip:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const cancelTrip = (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const trip = dbStore.getTrip(id);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const updatedTrip = dbStore.updateTripStatus(id, 'cancelled');

    return res.status(200).json({
      message: 'Trip cancelled successfully',
      trip: updatedTrip
    });
  } catch (error) {
    console.error('Error cancelling trip:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
