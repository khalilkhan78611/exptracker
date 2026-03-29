import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithCredential,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { UserProfile } from '../types';

class AuthService {
  async signUpWithEmail(email: string, password: string, displayName: string): Promise<UserProfile> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    await updateProfile(user, { displayName });
    
    const userProfile: UserProfile = {
      id: user.uid,
      email: user.email!,
      displayName,
      photoURL: user.photoURL || undefined,
      currency: 'USD',
      language: 'en',
      theme: 'system',
      notificationsEnabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await this.saveUserProfile(userProfile);
    return userProfile;
  }
  
  async signInWithEmail(email: string, password: string): Promise<UserProfile> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    return this.getOrCreateUserProfile(user);
  }
  
  async signInWithGoogle(idToken: string): Promise<UserProfile> {
    const credential = GoogleAuthProvider.credential(idToken);
    const userCredential = await signInWithCredential(auth, credential);
    const user = userCredential.user;
    return this.getOrCreateUserProfile(user);
  }
  
  async forgotPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email);
  }
  
  async signOut(): Promise<void> {
    await signOut(auth);
  }
  
  async getOrCreateUserProfile(user: User): Promise<UserProfile> {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const data = userSnap.data();
      return {
        ...data,
        id: user.uid,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as UserProfile;
    }
    
    const userProfile: UserProfile = {
      id: user.uid,
      email: user.email!,
      displayName: user.displayName || undefined,
      photoURL: user.photoURL || undefined,
      currency: 'USD',
      language: 'en',
      theme: 'system',
      notificationsEnabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await this.saveUserProfile(userProfile);
    return userProfile;
  }
  
  async saveUserProfile(profile: UserProfile): Promise<void> {
    const userRef = doc(db, 'users', profile.id);
    await setDoc(userRef, {
      ...profile,
      createdAt: profile.createdAt,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }
  
  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }
  
  onAuthStateChange(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, callback);
  }
  
  getCurrentUser(): User | null {
    return auth.currentUser;
  }
}

export const authService = new AuthService();
