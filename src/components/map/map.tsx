import { memo, useEffect, useRef } from 'react';
import { Icon, Map as LeafletMap, Marker, PointTuple, TileLayer } from 'leaflet';
import { City, Offer } from '../../types/offer';
import 'leaflet/dist/leaflet.css';

type MapProps = {
  city: City;
  offers: Pick<Offer, 'id' | 'title' | 'location'>[];
  className?: string;
  activeOfferId?: Offer['id'] | null;
};

const PIN_SIZE: PointTuple = [27, 39];
const PIN_ANCHOR: PointTuple = [13.5, 39];
const MAX_ZOOM = 19;
const ACTIVE_MARKER_OFFSET = 1000;
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

const MARKER_ICON = new Icon({
  iconUrl: `${import.meta.env.BASE_URL}img/pin.svg`,
  iconSize: PIN_SIZE,
  iconAnchor: PIN_ANCHOR,
});

const ACTIVE_MARKER_ICON = new Icon({
  iconUrl: `${import.meta.env.BASE_URL}img/pin-active.svg`,
  iconSize: PIN_SIZE,
  iconAnchor: PIN_ANCHOR,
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

    new TileLayer(TILE_URL, {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: MAX_ZOOM,
    }).addTo(map);

    markersRef.current = offers.map((offer) => {
      const marker = new Marker([offer.location.latitude, offer.location.longitude], {
        icon: MARKER_ICON,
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
      marker.setIcon(isActive ? ACTIVE_MARKER_ICON : MARKER_ICON);
      marker.setZIndexOffset(isActive ? ACTIVE_MARKER_OFFSET : 0);
    });
  }, [activeOfferId, latitude, longitude, zoom, offers]);

  return <section className={className} ref={mapRef} aria-label={`Rental offers in ${city.name}`} />;
});

Map.displayName = 'Map';
export default Map;
