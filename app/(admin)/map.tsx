import CustomHeader from '@/components/CustomHeader';
import ListBottomSheet from '@/components/ListBottomSheet';
import LoadingScreen from '@/components/LoadingScreen';
import { db } from '@/FirebaseConfig';
import { subscribeToEmergencyAlerts } from '@/function/firebaseService';
import { alertStatusStyles, formatAddress, timelineMessages } from '@/helpers/formats';
import { FONT } from '@/helpers/scale';
import { EmergencyAlerts } from '@/helpers/types';
import { useAuthStore } from '@/stores/authStore';
import { useColorModeStore } from '@/stores/colorModeStore';
import polyline from '@mapbox/polyline';
import axios from 'axios';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { AppleMaps, GoogleMaps } from 'expo-maps';
import { GoogleMapsMapType } from 'expo-maps/build/google/GoogleMaps.types';
import { router } from 'expo-router';
import { arrayUnion, doc, Timestamp, updateDoc } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scale } from 'react-native-size-matters';

interface LatLng {
  latitude: number;
  longitude: number;
}

export default function Map() {
  const [imageRefPending, setImageRefPending] = useState<any>(null);
  const [imageRefResponding, setImageRefResponding] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [alertsList, setAlertsList] = useState<any[]>([]);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const { mode } = useColorModeStore();
  const isNavigatingRef = useRef(false);

  // Route tracking states
  const [routeCoords, setRouteCoords] = useState<LatLng[]>([]);
  const [totalDistance, setTotalDistance] = useState<number>(0);
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [address, setAddress] = useState<any>(null)

  const mapRef = useRef<GoogleMaps.MapView>(null);
  const [mapType, setMapType] = useState(GoogleMapsMapType.NORMAL);
  const [showMapTypes, setShowMapTypes] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(12);
  const [trafficEnabled, setTrafficEnabled] = useState(false);
  const [initialPosition, setInitialPosition] = useState<LatLng | null>(null);
  const [isInitialPositionSet, setIsInitialPositionSet] = useState(false);

  // ✅ Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  };

  const getRoute = async (destinationLat: number, destinationLng: number) => {
    if (!userLocation) {
      console.error("User location not available");
      Alert.alert('Error', 'Your location is not available yet.');
      return;
    }

    setRouteLoading(true);

    try {
      const res = await axios.post(
        "https://routes.googleapis.com/directions/v2:computeRoutes",
        {
          origin: {
            location: {
              latLng: {
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              },
            },
          },
          destination: {
            location: {
              latLng: {
                latitude: destinationLat,
                longitude: destinationLng,
              },
            },
          },
          travelMode: "DRIVE",
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": "AIzaSyBz6m86m7Ngavzh9vbeMM2uIvIssd6zd7c",
            "X-Goog-FieldMask": "routes.polyline.encodedPolyline",
          },
        }
      );

      const encodedPolyline: string = res.data.routes[0].polyline.encodedPolyline;
      const points: [number, number][] = polyline.decode(encodedPolyline);

      const route: LatLng[] = points.map(([lat, lng]) => ({
        latitude: lat,
        longitude: lng,
      }));

      setRouteCoords(route);

      let distance = 0;
      // 🔹 Calculate total distance
      for (let i = 0; i < route.length - 1; i++) {
        distance += calculateDistance(
          route[i].latitude,
          route[i].longitude,
          route[i + 1].latitude,
          route[i + 1].longitude
        );
      }

      setTotalDistance(distance);
      const addressResponse = await Location.reverseGeocodeAsync({
        latitude: destinationLat,
        longitude: destinationLng,
      });

      const address = formatAddress(addressResponse[0]);  // ✅ use helper
      setAddress(address);

      // Zoom to the marker location
      if (mapRef.current && route.length > 0) {
        setTimeout(() => {
          try {
            if (mapRef.current) {
              // Zoom directly to the destination marker
              mapRef.current.setCameraPosition({
                coordinates: { latitude: destinationLat, longitude: destinationLng },
                zoom: 15,
                duration: 1000,
              });
            }
          } catch (cameraError) {
            console.log('Camera animation cancelled - map may still be animating');
          }
        }, 100);
      }
    } catch (err) {
      console.error("Error fetching route:", err);
      Alert.alert('Error', 'Failed to get route. Please try again.');
    } finally {
      setRouteLoading(false);
    }
  };

  // ✅ Clear route
  const clearRoute = () => {
    setRouteCoords([]);
    setTotalDistance(0);
    setSelectedAlert(null);
  };

  // ✅ Request permissions, load icons, and track location
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Allow location access to use this feature.');
          setLoading(false);
          return;
        }

        const isEnabled = await Location.hasServicesEnabledAsync();
        if (!isEnabled) {
          Alert.alert('Location Disabled', "Turn on your device's GPS.");
          setLoading(false);
          return;
        }

        // Track live location continuously
        const subscription = await Location.watchPositionAsync(
          { 
            accuracy: Location.Accuracy.High, 
            distanceInterval: 10  // Update every 10 meters (not too aggressive)
          },
          (location) => {
            const newLocation = {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            };
            
            setUserLocation(newLocation);
            
            // Only set initial position once for the map
            if (!isInitialPositionSet) {
              setInitialPosition(newLocation);
              setIsInitialPositionSet(true);
            }
          }
        );

        // ✅ Load marker icons
        const [pending, responding] = await Promise.all([
          Image.loadAsync(require('@/assets/markers/pending.png')),
          Image.loadAsync(require('@/assets/markers/responding.png')),
        ]);
        setImageRefPending(pending);
        setImageRefResponding(responding);

        return () => subscription.remove();
      } catch (err) {
        console.error('Init error:', err);
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToEmergencyAlerts(
      (alerts) => {
        setAlertsList(alerts);
        setFirebaseReady(true);
        setLoading(false);
      },
      (error) => {
        console.error('Error subscribing to alerts:', error);
        setFirebaseReady(true);
        setLoading(false);
      }
    );

    return () => {
      console.log('🧹 Unsubscribing from alerts');
      unsubscribe();
    };
  }, []);

  const handleMarkerClick = (alert: any) => {
    if (selectedAlert?.id === alert.id) {
      // If clicking the same alert, clear the route
      clearRoute();
    } else {
      // Show route to this alert
      setSelectedAlert(alert);
      getRoute(alert.latitude, alert.longitude);
    }
  };

  const alertMarkers = alertsList
    .filter((alert) => alert.status === 'pending' || alert.status === 'responding')
    .map((alert) => ({
      coordinates: {
        latitude: alert.latitude,
        longitude: alert.longitude,
      },
      id: alert.id,
      title: `${alert.type} Alert - ${alert.firstName} ${alert.lastName}`,
      snippet: `Status: ${alert.status}`,
      draggable: false,
      icon: alert.status === 'pending' ? imageRefPending : imageRefResponding,
      showCallout: true,
    }));

  const handleRespond = async (alertId: string, alertData: EmergencyAlerts) => {
    if (!alertId || Array.isArray(alertId)) return;
    clearRoute()
    try {
      await updateDoc(doc(db, 'emergency_alerts', alertId), {
        status: 'responding',
        timeline: arrayUnion({
          event: timelineMessages.responding,
          status: 'responding',
          timestamp: Timestamp.now(),
        })
      });
      const response = await axios.post('https://exp.host/--/api/v2/push/send', {
        "to": alertData.deviceToken,
        "title": `🚨 ${alertData.type} Response Dispatched`,
        "body": `${alertData.firstName}, emergency responders are on their way to your location for your ${alertData.type.toLowerCase()} alert. Stay safe and keep your phone accessible. Help will arrive shortly.`,
      })

      console.log(response)
      console.log(alertData)

    } catch (error) {
      console.error('Error responding alert:', error);
    }
  }

  const handleResolved = async (alertId: string, alertData: EmergencyAlerts) => {
    if (!alertId || Array.isArray(alertId)) return;
    clearRoute()
    try {
      await updateDoc(doc(db, 'emergency_alerts', alertId), {
        status: 'resolved',
        timeline: arrayUnion({
          event: timelineMessages.responding,
          status: 'resolved',
          timestamp: Timestamp.now(),
        })
      });
      await axios.post('https://exp.host/--/api/v2/push/send', {
        "to": alertData.deviceToken,
        "title": `✅ ${alertData.type} Alert Resolved`,
        "body": `Hello ${alertData.firstName}, your ${alertData.type.toLowerCase()} emergency alert has been resolved. Our team has concluded assistance. If further support is needed, please reach out at any time.`,
      });

    } catch (error) {
      console.error('Error responding alert:', error);
    }
  }

  const handleLogout = async () => {
    await useAuthStore.getState().logout();
    router.replace('/login');
  };

  if (
    loading ||
    !firebaseReady ||
    !imageRefPending ||
    !imageRefResponding
  ) {
    return <LoadingScreen visible={true} />;
  }

  if (Platform.OS === 'ios') {
    return <AppleMaps.View style={{ flex: 1 }} />;
  } else if (Platform.OS === 'android') {
    return (
      <View className='flex-1' style={{ backgroundColor: mode.background }}>
        <SafeAreaView className='flex-1 relative' style={{ backgroundColor: mode.background }}>
          <CustomHeader title='Alert & Response Map' showSettings/>
          <GoogleMaps.View
            ref={mapRef}
            style={{ flex: 1, backgroundColor: mode.background }}
            cameraPosition={
              initialPosition 
                ? {
                    coordinates: initialPosition,
                    zoom: 12,
                  }
                : {
                    coordinates: { latitude: 14.5995, longitude: 120.9842 },
                    zoom: 12,
                  }
            }
            properties={{
              mapType: mapType,
              selectionEnabled: true,
              isTrafficEnabled: trafficEnabled,
              isMyLocationEnabled: true,
            }}
            markers={alertMarkers}
            polylines={routeCoords.length > 0 ? [{
              coordinates: routeCoords,
              color: '#4285F4',
              width: 6,
              id: 'route',
            }] : []}
            uiSettings={{
              tiltGesturesEnabled: true,
              zoomControlsEnabled: false,
              myLocationButtonEnabled: true,
            }}
            onMarkerClick={(event:any) => {
              const clickedAlert = alertsList.find(
                (alert) =>
                  alert.latitude === event.coordinates.latitude &&
                  alert.longitude === event.coordinates.longitude
              );
              if (clickedAlert) {
                handleMarkerClick(clickedAlert);
              }
            }}
          />

          {/* Map Type Selector */}
          <View className='absolute top-28 left-2'>
            <View className='gap-2'>
              <TouchableOpacity className=' rounded-lg shadow-lg px-4 py-2' style={{ backgroundColor: mode.background }} onPress={() => setTrafficEnabled(!trafficEnabled)} activeOpacity={0.7} >
                <Text className='font-funnel_regular' style={{ color: mode.textPrimary, fontSize: FONT.xxs }}>
                  {trafficEnabled ? '🚦 Traffic On' : '🚦 Traffic Off'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className='rounded-lg shadow-lg px-4 py-2 mb' style={{ backgroundColor: mode.background }} onPress={() => setShowMapTypes(!showMapTypes)} activeOpacity={0.7} >
                <Text className='font-funnel_regular' style={{ color: mode.textPrimary, fontSize: FONT.xxs }}>
                  {mapType === GoogleMapsMapType.NORMAL ? '🗺️ Normal' : mapType === GoogleMapsMapType.SATELLITE ? '🛰️ Satellite' : mapType === GoogleMapsMapType.TERRAIN ? '⛰️ Terrain' : '🌍 Hybrid'}
                </Text>
              </TouchableOpacity>
              {showMapTypes && (
                <View className='rounded-lg shadow-lg overflow-hidden' style={{ backgroundColor: mode.background }}>
                  <TouchableOpacity className='px-4 py-3 border-b' onPress={() => { setMapType(GoogleMapsMapType.NORMAL); setShowMapTypes(false); }} activeOpacity={0.7}>
                    <Text className='text-sm' style={{ color: mode.textPrimary, fontSize: FONT.xxs }}>🗺️ Normal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity className='px-4 py-3 border-b' onPress={() => { setMapType(GoogleMapsMapType.SATELLITE); setShowMapTypes(false); }} activeOpacity={0.7}>
                    <Text className='text-sm' style={{ color: mode.textPrimary, fontSize: FONT.xxs }}>🛰️ Satellite</Text>
                  </TouchableOpacity>
                  <TouchableOpacity className='px-4 py-3 border-b' onPress={() => { setMapType(GoogleMapsMapType.TERRAIN); setShowMapTypes(false); }} activeOpacity={0.7}>
                    <Text className='text-sm' style={{ color: mode.textPrimary, fontSize: FONT.xxs }}>⛰️ Terrain</Text>
                  </TouchableOpacity>
                  <TouchableOpacity className='px-4 py-3' onPress={() => { setMapType(GoogleMapsMapType.HYBRID); setShowMapTypes(false); }} activeOpacity={0.7}>
                    <Text className='text-sm' style={{ color: mode.textPrimary, fontSize: FONT.xxs }}>🌍 Hybrid</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* Route Info Card */}
          {selectedAlert && (() => {
            const s = alertStatusStyles.find(x => x.status === selectedAlert.status);
            return(
              <View className='absolute left-4 right-4 rounded-xl shadow-lg p-4' style={{ backgroundColor: mode.background, bottom: scale(100) }}>
                <View className='flex-row justify-between items-start mb-2'>
                  <View className='flex-1'>
                    <Text className='font-funnel_bold mb-1' style={{ color: mode.textPrimary, fontSize: FONT.sm }}>
                      Route to {selectedAlert.firstName} {selectedAlert.lastName}
                    </Text>
                    <View className='flex-row items-center gap-2'>
                      <Text className='font-funnel_regular' style={{ color: mode.textSecondary, fontSize: FONT.xxs }}>
                        {selectedAlert.type} Alert   • 
                      </Text>
                      <View className='px-2 py' style={{borderRadius: 6, backgroundColor: s?.bgOpacity, borderWidth: 1, borderColor: s?.color + '40'}}>
                        <Text className='font-jersey' style={{color: s?.color, fontSize: FONT.xs}}>{selectedAlert.status}</Text>
                      </View>
                    
                    </View>
                  </View>
                  <TouchableOpacity onPress={clearRoute} className='ml-2 p-2'>
                    <Text style={{ color: mode.textPrimary, fontSize: FONT.md }}>✕</Text>
                  </TouchableOpacity>
                </View>
                
                {routeLoading ? (
                  <Text className='font-funnel_regular mt-2' style={{ color: mode.textSecondary, fontSize: FONT.xxs }}>
                    Calculating route...
                  </Text>
                ) : (
                  <View className=' mt-2'>
                    <View className='flex-row items-center flex-wrap'>
                      <Text className='font-funnel_bold' style={{ color: '#4285F4', fontSize: FONT.sm }}>
                        📍 {totalDistance > 0 ? (totalDistance / 1000).toFixed(2) : '0.00'} km
                      </Text>
                      {address && address !== 'Loading address...' && address !== 'Address unavailable' ? (
                        <Text className='font-funnel_regular ml-1' style={{ color: mode.textSecondary, fontSize: FONT.xxs }}>
                          • {address}
                        </Text>
                      ) : address === 'Loading address...' ? (
                        <Text className='font-funnel_regular ml-1' style={{ color: mode.textSecondary, fontSize: FONT.xxs }}>
                          • Loading address...
                        </Text>
                      ) : address === 'Address unavailable' ? (
                        <Text className='font-funnel_regular ml-1' style={{ color: mode.textSecondary, fontSize: FONT.xxs }}>
                          • Address unavailable
                        </Text>
                      ) : null}
                    </View>
                    <Text className='font-funnel_regular' style={{ color: mode.textSecondary, fontSize: FONT.xxs }}>
                      Estimated distance
                    </Text>
                  
                  </View>
                )}
                {selectedAlert.status === 'pending' ? (
                  <TouchableOpacity className='py-4 bg-blue-900 w-full items-center justify-center mt-4' style={{borderRadius: 10}} activeOpacity={0.8} onPress={() => handleRespond(selectedAlert.id, selectedAlert)}>
                    <Text className='font-jersey text-white' style={{fontSize: FONT.lg}}>RESPOND</Text>
                  </TouchableOpacity>
                ): selectedAlert.status === 'responding' ? (
                  <TouchableOpacity className='py-4 bg-green-900 w-full items-center justify-center mt-4' style={{borderRadius: 10}} activeOpacity={0.8} onPress={() => handleResolved(selectedAlert.id, selectedAlert)}>
                    <Text className='font-jersey text-white' style={{fontSize: FONT.lg}}>MARK AS RESOLVED</Text>
                  </TouchableOpacity>
                ):null}
                <Text className='font-funnel_regular mt-2 text-center' style={{fontSize: FONT.xxs, color: 'gray'}}>This will notify the user</Text>
              </View>
            )
          })()}
    
           <ListBottomSheet data={alertsList}/>
      
        </SafeAreaView>
      </View>
    );
  } else {
    return <Text>Maps are only available on Android and iOS</Text>;
  }
}