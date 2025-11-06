import { Timestamp } from 'firebase/firestore';

export const formatDate = (value?: Timestamp | string): string => {
  if (!value) return '';

  const date = value instanceof Timestamp ? value.toDate() : new Date(value);
  return date.toLocaleString('en-US', {
    month: 'short', 
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};


export const formatAddress = (place: any) =>
  place
    ? [place.streetNumber, place.street, place.city, place.subregion, place.country]
        .filter(Boolean)
        .join(', ')
    : '';

export const alertTypeImages = [
  { icon: require('@/assets/images/alert-types/emergency.png'), type: 'Urgent', color: '#F00058', bgOpacity: 'rgba(240, 0, 88, 0.15)' },
  { icon: require('@/assets/images/alert-types/flood.png'), type: 'Flood', color: '#007CF0', bgOpacity: 'rgba(0, 124, 240, 0.15)' },
  { icon: require('@/assets/images/alert-types/accident.png'), type: 'Accident', color: '#E3AF0E', bgOpacity: 'rgba(227, 175, 14, 0.15)' },
  { icon: require('@/assets/images/alert-types/fire.png'), type: 'Fire', color: '#F05400', bgOpacity: 'rgba(240, 84, 0, 0.15)' },
  { icon: require('@/assets/images/alert-types/police.png'), type: 'Police', color: '#0020F0', bgOpacity: 'rgba(0, 32, 240, 0.15)' },
  { icon: require('@/assets/images/alert-types/medical.png'), type: 'Medical', color: '#F00058', bgOpacity: 'rgba(240, 0, 88, 0.15)' },
]

export const timelineMessages = {
  received: "Emergency alert received and being assessed",
  responding: "Emergency responders have been dispatched",
  resolved: "Incident resolved and closed",
  cancelled: "Emergency alert cancelled - false alarm"
};

export const alertStatusStyles = [
  { status: 'pending', label: 'Pending', color: '#E3AF0E', bgOpacity: 'rgba(227, 175, 14, 0.15)', icon: 'time-fill' },
  { status: 'responding', label: 'Responding', color: '#007CF0', bgOpacity: 'rgba(0, 124, 240, 0.15)', icon: 'service-fill' },
  { status: 'resolved', label: 'Resolved', color: '#16A34A', bgOpacity: 'rgba(22, 163, 74, 0.15)', icon: 'check-double-fill' },
  { status: 'cancelled', label: 'Cancelled', color: '#F00058', bgOpacity: 'rgba(240, 0, 88, 0.15)', icon: 'close-circle-fill' },
] as const;

export const alertStatusMessages = [
  {
    status: "pending",
    user: "We’ve received your emergency request and it is currently being reviewed by our responders. Please remain calm and stay in a safe, visible area. Keep your phone close and accessible — we may contact you for additional details while help is being arranged.",
    admin: "A new emergency alert has been reported and is awaiting your response. Review the incident details and verify the location. If necessary, contact the user for clarification and prepare to initiate response operations."
  },
  {
    status: "responding",
    user: "Responders have been dispatched to your location and are currently on the way. Please remain calm, stay in a safe and visible area, and be prepared to guide responders if needed. Keep your phone within reach so we can maintain communication until assistance arrives.",
    admin: "You are currently responding to this emergency alert. Proceed to the user’s location and provide necessary assistance. Maintain communication with the user and update the system once the situation is under control."
  },
  {
    status: "resolved",
    user: "Your emergency alert has been marked as resolved. We're relieved that the situation has stabilized. If you need any further assistance or feel unsafe again, do not hesitate to contact emergency services immediately.",
    admin: "This emergency alert has been successfully resolved. Confirm that all actions are documented and ensure that the user is safe. If needed, follow up for further support or incident reporting."
  },
  {
    status: "cancelled",
    user: "Your emergency request has been cancelled. If this was done by mistake or the situation changes, you can submit a new alert at any time. Stay safe and don’t hesitate to reach out again if help is needed.",
    admin: "This alert has been cancelled. Verify the reason for cancellation and ensure that no further action is required. If appropriate, follow up with the user to confirm their safety."
  }
] as const;