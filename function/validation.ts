import { db } from '@/FirebaseConfig';
import { collection, getDocs, query, where } from 'firebase/firestore';

export async function checkUsernameExists(username: string): Promise<boolean> {
  try {
    const q = query(
      collection(db, 'users'),
      where('username', '==', username)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking username:', error);
    throw error;
  }
}

export async function checkPhoneExists(phone: string): Promise<boolean> {
  try {
    const q = query(
      collection(db, 'users'),
      where('phone', '==', phone)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking phone:', error);
    throw error;
  }
}