import { useState, useCallback } from 'react';

export const useGeolocation = (defaultCoords = { lat: 19.076, lng: 72.8777 }) => {
  const [coords, setCoords] = useState(defaultCoords);
  const [locating, setLocating] = useState(false);

  const locate = useCallback(() => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { timeout: 6000 }
    );
  }, []);

  return { coords, setCoords, locating, locate };
};
