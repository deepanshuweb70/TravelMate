import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function FitMap({ items, selected }) {
  const map = useMap();
  useEffect(() => {
    if (selected) map.flyTo(selected.coordinates, 8, { duration: 0.7 });
    else if (items.length === 1) map.setView(items[0].coordinates, 7);
    else if (items.length) map.fitBounds(items.map(d => d.coordinates), { padding: [35,35], maxZoom: 5 });
  }, [map, items, selected]);
  return null;
}

export default function DestinationMap({ items, selected, onSelect }) {
  return <MapContainer className="destination-map" center={[40, 15]} zoom={3} scrollWheelZoom={false}>
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    {items.map(d => <Marker key={d.id} position={d.coordinates} title={d.name} alt={d.name} icon={L.divIcon({ className: 'map-marker', html: '<span>●</span>', iconSize: [30,30], iconAnchor: [15,15] })} eventHandlers={{ click: () => onSelect(d) }}>
      <Tooltip direction="top" offset={[0, -12]}>{d.name} · {d.country}</Tooltip>
      <Popup><strong>{d.name}</strong><br/>{d.country}</Popup>
    </Marker>)}
    <FitMap items={items} selected={selected}/>
  </MapContainer>;
}
