import { db } from '@/FirebaseConfig';
import * as Crypto from 'expo-crypto';
import { collection, deleteDoc, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';

async function hashPassword(password: string): Promise<string> {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
  return hash;
}

export async function changePassword(
  userId: string,
  oldPassword: string,
  newPassword: string
) {
  try {
    // Get user document
    const userDoc = await getDocs(
      query(collection(db, 'users'), where('__name__', '==', userId))
    );

    if (userDoc.empty) {
      return { success: false, error: 'User not found' };
    }

    const userData = userDoc.docs[0].data();

    // Verify old password
    const hashedOldPassword = await hashPassword(oldPassword);
    if (hashedOldPassword !== userData.password) {
      return { success: false, error: 'Current password is incorrect' };
    }

    // Hash new password
    const hashedNewPassword = await hashPassword(newPassword);

    // Update password
    await updateDoc(doc(db, 'users', userId), {
      password: hashedNewPassword,
      updatedAt: new Date().toISOString(),
    });

    console.log('✅ Password changed successfully');
    return { success: true };

  } catch (error: any) {
    console.error('❌ Error changing password:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteAccount(
  userId: string,
  password: string,
) {
  try {
    // Get user document
    const userDoc = await getDocs(
      query(collection(db, 'users'), where('__name__', '==', userId))
    );

    if (userDoc.empty) {
      return { success: false, error: 'User not found' };
    }

    const userData = userDoc.docs[0].data();

    // Verify old password
    const hashedPassword = await hashPassword(password);
    if (hashedPassword !== userData.password) {
      return { success: false, error: 'Password is incorrect' };
    }

    await deleteDoc(doc(db, 'users', userId));

    console.log('✅ Delete account successfully');
    return { success: true };

  } catch (error: any) {
    console.error('❌ Error deleting account:', error);
    return { success: false, error: error.message };
  }
}