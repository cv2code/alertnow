import { db } from '@/FirebaseConfig';
import { timelineMessages } from '@/helpers/formats';
import { SignupFormData } from '@/helpers/schema/signUpSchema';
import { EmergencyAlerts } from '@/helpers/types';
import * as Crypto from 'expo-crypto';
import { addDoc, collection, doc, getDocs, onSnapshot, query, Timestamp, updateDoc, where } from 'firebase/firestore';
import { emergencyStatusStore } from './../stores/emergencyStatusStore';

// Hash password using expo-crypto
async function hashPassword(password: string): Promise<string> {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
  return hash;
}


export async function loginUser(identifier: string, password: string) {
  try {
    // Check if identifier is a phone number (starts with 9 and is 10 digits)
    const isPhone = /^9\d{9}$/.test(identifier);
    
    let q;
    if (isPhone) {
      q = query(collection(db, 'users'), where('phone', '==', identifier));
    } else {
      // Search by username only
      q = query(collection(db, 'users'), where('username', '==', identifier));
    }
    
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { success: false, error: 'User not found' };
    }

    const userDoc = querySnapshot.docs[0];
    const userData = userDoc.data();

    const hashedPassword = await hashPassword(password);
    if (hashedPassword !== userData.password) {
      return { success: false, error: 'Incorrect password' };
    }

    return { success: true, user: { id: userDoc.id, ...userData } };

  } catch (error: any) {
    console.error('❌ Login error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateUserDeviceToken(userId: string, deviceToken: string) {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      deviceToken: deviceToken,
    });
    console.log('✅ Device token updated');
    return { success: true };
  } catch (error: any) {
    console.error('❌ Failed to update device token:', error);
    return { success: false, error: error.message };
  }
}


export async function saveSignupData(data: Omit<SignupFormData, 'confirmPassword'>) {
  try {
    console.log('📝 Data received:', JSON.stringify(data, null, 2));
    
    // Validate password exists and is a string
    if (!data.password || typeof data.password !== 'string') {
      throw new Error('Password is missing or invalid');
    }
    
    // Hash the password before saving
    const hashedPassword = await hashPassword(data.password);
    
    const docRef = await addDoc(collection(db, 'users'), {
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone || '',
      password: hashedPassword,
      role: data.role,
      deviceToken: data.deviceToken,
      createdAt: new Date().toISOString(),
    });

    console.log('✅ User saved with ID:', docRef.id);
    return { success: true, id: docRef.id };
    
  } catch (error: any) {
    console.error('❌ Error saving to Firestore:', error);
    return { success: false, error: error.message };
  }
}

// Function to verify password during login
export async function verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
  const hashToCompare = await hashPassword(plainPassword);
  return hashToCompare === hashedPassword;
}

//////////////////////////////

export async function saveEmergencyAlertData(data: EmergencyAlerts) {
  try{
    const docRef = await addDoc(collection(db, 'emergency_alerts'), {
      user_id: data.user_id,
      username: data.username,
      lastName: data.lastName,
      firstName: data.firstName,
      phone: data.phone,
      status: data.status,
      type: data.type,
      role: data.role,
      latitude: data.latitude,
      longitude: data.longitude,
      timeline: [{ event: timelineMessages.received, status: data.status, timestamp: Timestamp.now() }], 
      deviceToken: data.deviceToken,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()

    })

    console.log('✅ Emergency alert saved with ID:', docRef.id);

    await emergencyStatusStore.setActiveAlert(docRef.id);
    return { success: true, id: docRef.id };
  }
  catch(error : any){
    console.error('❌ Error saving to Firestore:', error);
    return { success: false, error: error.message };
  }

}

export function subscribeToEmergencyAlerts(
  callback: (alerts: any[]) => void,
  onError?: (error: Error) => void
) {
  const q = query(collection(db, 'emergency_alerts'));
  
  // Real-time listener
  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const alertList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
     
      callback(alertList);
    },
    (error) => {
      console.error('❌ Error listening to alerts:', error);
      if (onError) onError(error);
    }
  );

  // Return unsubscribe function to clean up
  return unsubscribe;
}

export async function fetchAllUsers() {
  try {
    const querySnapshot = await getDocs(collection(db, 'users'));
    
    const users = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    console.log('✅ Fetched users:', users.length);
    return { success: true, users };
    
  } catch (error: any) {
    console.error('❌ Error fetching users:', error);
    return { success: false, error: error.message };
  }
}

export async function fetchAllAdmins() {
  try {
    const q = await query(collection(db, 'users'), where('role', '==', 'admin'));
    const querySnapshot = await getDocs(q)
    
    const users = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    console.log('✅ Fetched admins:', users.length);
    return { success: true, users };
    
  } catch (error: any) {
    console.error('❌ Error fetching admins:', error);
    return { success: false, error: error.message };
  }
}