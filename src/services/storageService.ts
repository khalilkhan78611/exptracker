import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase';
import * as ImagePicker from 'expo-image-picker';

class StorageService {
  async uploadReceipt(userId: string, transactionId: string, uri: string): Promise<string> {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      
      const filename = uri.substring(uri.lastIndexOf('/') + 1);
      const storageRef = ref(storage, `receipts/${userId}/${transactionId}/${filename}`);
      
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading receipt:', error);
      throw new Error('Failed to upload receipt');
    }
  }
  
  async deleteReceipt(receiptUrl: string): Promise<void> {
    try {
      const storageRef = ref(storage, receiptUrl);
      await deleteObject(storageRef);
    } catch (error) {
      console.error('Error deleting receipt:', error);
      throw new Error('Failed to delete receipt');
    }
  }
  
  async pickImage(): Promise<string | null> {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      throw new Error('Permission to access media library was denied');
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets.length > 0) {
      return result.assets[0].uri;
    }
    
    return null;
  }
  
  async takePhoto(): Promise<string | null> {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      throw new Error('Permission to access camera was denied');
    }
    
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets.length > 0) {
      return result.assets[0].uri;
    }
    
    return null;
  }
}

export const storageService = new StorageService();
