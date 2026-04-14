import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import polyline from '@mapbox/polyline';

const mapTilerApiKey = import.meta.env.VITE_MAPTILER_API_KEY;
const mapTilerUrl = `https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${mapTilerApiKey}`;
const defaultPosition = [12.9716, 77.5946]; // Bengaluru

const MapEffect = ({ pickup, destination, routePolyline }) => {
  const map = useMap();

  useEffect(() => {
    if (routePolyline) {
      const decodedRoute = polyline.decode(routePolyline);
      map.fitBounds(decodedRoute);
    } else if (destination) {
      map.setView([destination.lat, destination.lng], 15);
    } else if (pickup) {
      map.setView([pickup.lat, pickup.lng], 15);
    }
  }, [map, pickup, destination, routePolyline]);

  return null;
};

const Map = ({ pickup, destination, routePolyline }) => {
  let decodedRoute = null;
  if (routePolyline) {
    decodedRoute = polyline.decode(routePolyline);
  }

  return (
    // This style prop is critical
    <MapContainer center={defaultPosition} zoom={13} style={{ height: '100%', width: '100%' }}>
      
      <TileLayer
        attribution='<a href="https://www.maptiler.com/copyright/" target="_blank">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">&copy; OpenStreetMap contributors</a>'
        url={mapTilerUrl}
      />
      
      <MapEffect pickup={pickup} destination={destination} routePolyline={routePolyline} />

      {pickup && (
        <Marker position={[pickup.lat, pickup.lng]}>
          <Popup>Pickup Location</Popup>
        </Marker>
      )}
      {destination && (
        <Marker position={[destination.lat, destination.lng]}>
          <Popup>Destination</Popup>
        </Marker>
      )}
      {decodedRoute && (
        <Polyline positions={decodedRoute} color="blue" />
      )}
    </MapContainer>
  );
};

export default Map;