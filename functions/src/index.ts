import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin
admin.initializeApp();

const db = admin.firestore();
const auth = admin.auth();

// Region configuration
const region = 'asia-northeast1';

/**
 * Trigger: Create user profile when a new user signs up
 */
export const onUserCreated = functions
  .region(region)
  .auth.user()
  .onCreate(async (user) => {
    const { uid, email, displayName } = user;

    try {
      // Create user document in Firestore
      await db.collection('users').doc(uid).set({
        id: uid,
        email: email || '',
        name: displayName || 'Unknown User',
        role: 'user', // Default role
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // Create user profile (public data)
      await db.collection('userProfiles').doc(uid).set({
        name: displayName || 'Unknown User',
        displayOrder: 999, // Default order
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`User profile created for ${uid}`);
    } catch (error) {
      console.error('Error creating user profile:', error);
    }
  });

/**
 * Trigger: Clean up when a user is deleted
 */
export const onUserDeleted = functions
  .region(region)
  .auth.user()
  .onDelete(async (user) => {
    const { uid } = user;

    try {
      // Delete user document
      await db.collection('users').doc(uid).delete();
      
      // Delete user profile
      await db.collection('userProfiles').doc(uid).delete();

      // Delete user's shifts
      const shiftsSnapshot = await db
        .collection('shifts')
        .where('userId', '==', uid)
        .get();

      const batch = db.batch();
      shiftsSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });
      await batch.commit();

      console.log(`User data cleaned up for ${uid}`);
    } catch (error) {
      console.error('Error cleaning up user data:', error);
    }
  });

/**
 * Scheduled function: Send daily shift reminders (runs at 8 AM JST)
 */
export const sendDailyReminders = functions
  .region(region)
  .pubsub
  .schedule('0 8 * * *')
  .timeZone('Asia/Tokyo')
  .onRun(async (context) => {
    const today = new Date().toISOString().split('T')[0];
    
    try {
      // Get today's approved shifts
      const shiftsSnapshot = await db
        .collection('shifts')
        .where('date', '==', today)
        .where('status', '==', 'APPROVED')
        .get();

      // Here you would implement email/notification logic
      // For now, just log the shifts
      console.log(`Found ${shiftsSnapshot.size} shifts for today (${today})`);
      
      shiftsSnapshot.docs.forEach(doc => {
        const shift = doc.data();
        console.log(`Reminder: ${shift.userName} has a shift from ${shift.startTime} to ${shift.endTime}`);
        // TODO: Send actual notifications
      });

      return null;
    } catch (error) {
      console.error('Error sending daily reminders:', error);
      return null;
    }
  });

/**
 * Callable function: Promote user to admin (admin only)
 */
export const promoteToAdmin = functions
  .region(region)
  .https
  .onCall(async (data, context) => {
    // Check if the request is authenticated
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    // Check if the requesting user is an admin
    const requestingUser = await db
      .collection('users')
      .doc(context.auth.uid)
      .get();

    if (!requestingUser.exists || requestingUser.data()?.role !== 'admin') {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Only admins can promote users'
      );
    }

    const { userId } = data;

    if (!userId) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'User ID is required'
      );
    }

    try {
      // Update user role to admin
      await db.collection('users').doc(userId).update({
        role: 'admin',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // Set custom claims for the user
      await auth.setCustomUserClaims(userId, { role: 'admin' });

      return { success: true, message: 'User promoted to admin successfully' };
    } catch (error) {
      console.error('Error promoting user:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Failed to promote user'
      );
    }
  });

/**
 * Callable function: Bulk approve shifts (admin only)
 */
export const bulkApproveShifts = functions
  .region(region)
  .https
  .onCall(async (data, context) => {
    // Check authentication
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    // Check admin role
    const requestingUser = await db
      .collection('users')
      .doc(context.auth.uid)
      .get();

    if (!requestingUser.exists || requestingUser.data()?.role !== 'admin') {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Only admins can approve shifts'
      );
    }

    const { shiftIds } = data;

    if (!shiftIds || !Array.isArray(shiftIds) || shiftIds.length === 0) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Shift IDs array is required'
      );
    }

    try {
      const batch = db.batch();
      
      for (const shiftId of shiftIds) {
        const shiftRef = db.collection('shifts').doc(shiftId);
        batch.update(shiftRef, {
          status: 'APPROVED',
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          approvedBy: context.auth.uid,
          approvedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }

      await batch.commit();

      return { 
        success: true, 
        message: `${shiftIds.length} shifts approved successfully` 
      };
    } catch (error) {
      console.error('Error approving shifts:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Failed to approve shifts'
      );
    }
  });

/**
 * HTTP function: Export shifts as CSV (admin only)
 */
export const exportShifts = functions
  .region(region)
  .https
  .onRequest(async (req, res) => {
    // Check if request has auth token
    const authToken = req.headers.authorization?.split('Bearer ')[1];
    
    if (!authToken) {
      res.status(401).send('Unauthorized');
      return;
    }

    try {
      // Verify the token
      const decodedToken = await auth.verifyIdToken(authToken);
      
      // Check if user is admin
      const user = await db.collection('users').doc(decodedToken.uid).get();
      
      if (!user.exists || user.data()?.role !== 'admin') {
        res.status(403).send('Forbidden');
        return;
      }

      // Get month from query params
      const month = req.query.month as string;
      
      if (!month) {
        res.status(400).send('Month parameter is required');
        return;
      }

      // Fetch shifts for the month
      const startDate = `${month}-01`;
      const endDate = `${month}-31`;
      
      const shiftsSnapshot = await db
        .collection('shifts')
        .where('date', '>=', startDate)
        .where('date', '<=', endDate)
        .orderBy('date')
        .orderBy('startTime')
        .get();

      // Generate CSV
      let csv = 'Date,Employee,Start Time,End Time,Status\n';
      
      shiftsSnapshot.docs.forEach(doc => {
        const shift = doc.data();
        csv += `${shift.date},${shift.userName},${shift.startTime},${shift.endTime},${shift.status}\n`;
      });

      // Send CSV response
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=shifts-${month}.csv`);
      res.status(200).send(csv);
    } catch (error) {
      console.error('Error exporting shifts:', error);
      res.status(500).send('Internal Server Error');
    }
  });