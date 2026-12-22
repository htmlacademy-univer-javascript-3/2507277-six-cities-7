import { memo, useEffect, useRef } from 'react';
import { Icon, Map as LeafletMap, Marker, TileLayer } from 'leaflet';
import { City, Offer } from '../../types/offer';
import 'leaflet/dist/leaflet.css';

type MapProps = {
  city: City;
  offers: Pick<Offer, 'id' | 'title' | 'location'>[];
  className?: string;
  activeOfferId?: Offer['id'] | null;
};

const markerIcon = new Icon({
  iconUrl: `${import.meta.env.BASE_URL}img/pin.svg`,
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

const activeMarkerIcon = new Icon({
  iconUrl: `${import.meta.env.BASE_URL}img/pin-active.svg`,
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

const Map = memo(({ city, offers, className = 'cities__map map', activeOfferId = null }: MapProps): JSX.Element => {
  const mapRef = useRef<HTMLElement | null>(null);
  const markersRef = useRef<{ id: Offer['id']; marker: Marker }[]>([]);
  const { latitude, longitude, zoom } = city.location;

  useEffect(() => {
    if (!mapRef.current) {
      return;
    }

    const map = new LeafletMap(mapRef.current, {
      center: [latitude, longitude],
      zoom,
    });

    new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    markersRef.current = offers.map((offer) => {
      const marker = new Marker([offer.location.latitude, offer.location.longitude], {
        icon: markerIcon,
        title: offer.title,
        alt: offer.title,
      }).addTo(map);
      return { id: offer.id, marker };
    });

    return () => {
      markersRef.current = [];
      map.remove();
    };
  }, [latitude, longitude, zoom, offers]);

  useEffect(() => {
    markersRef.current.forEach(({ id, marker }) => {
      const isActive = id === activeOfferId;
      marker.setIcon(isActive ? activeMarkerIcon : markerIcon);
      marker.setZIndexOffset(isActive ? 1000 : 0);
    });
  }, [activeOfferId, latitude, longitude, zoom, offers]);

  return <section className={className} ref={mapRef} aria-label={`Rental offers in ${city.name}`} />;
});

Map.displayName = 'Map';
export default Map;
