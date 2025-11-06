import { Timestamp } from "firebase/firestore";

export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  deviceToken?: string;
}

export interface EmergencyAlerts {
  id?: string;
  user_id: string;
  username: string;
  lastName: string;
  firstName: string;
  phone: string;
  status: 'pending' | 'responding' | 'resolved' | 'cancelled';
  type: string;
  role: string;
  latitude: number;
  longitude: number;
  timeline?: Array<{ event: string; status: string, timestamp: Timestamp }>; 
  deviceToken: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}