/// <reference types="google.maps" />
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import type { User } from 'firebase/auth';
import {
  BookmarkPlus,
  ChevronRight,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SmartImage } from './SmartImage';
import {
  createUserMapPin,
  deleteUserMapPin,
  loadUserMapPins,
  type CloudMapPin,
} from '../lib/firebase';
import type { StaticPageRoute } from '../types/tools';
import { ConfirmDialog } from './ConfirmDialog';
import { GoogleSignInButton } from './GoogleSignInButton';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

interface SelectedLocation {
  label: string;
  address?: string;
  placeId?: string;
  lat: number;
  lng: number;
}

interface GoogleMapsPageProps {
  user: User | null;
  darkMode?: boolean;
  onSignIn: () => void;
  signingIn: boolean;
  onNavigateStatic: (page: StaticPageRoute) => void;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError')
  );
}

function MapCameraSync({ target }: { target: { lat: number; lng: number; zoom: number } | null }) {
  const map = useMap();
  const lastTargetKeyRef = useRef<string>('');

  useEffect(() => {
    if (!map || !target) return;
    const key = `${target.lat.toFixed(6)},${target.lng.toFixed(6)},${target.zoom}`;
    if (lastTargetKeyRef.current === key) return;
    lastTargetKeyRef.current = key;
    map.panTo({ lat: target.lat, lng: target.lng });
    map.setZoom(target.zoom);
  }, [map, target]);

  return null;
}

function SelectedMarkerWithInfo({
  location,
  onSave,
  canSave,
  saving,
  savedNotice,
}: {
  location: SelectedLocation;
  onSave: () => void;
  canSave: boolean;
  saving: boolean;
  savedNotice: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: location.lat, lng: location.lng }}
        title={location.label}
        onClick={() => setOpen(true)}
      >
        <Pin background="#0F766E" borderColor="#115E59" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => setOpen(false)}>
          <div className="space-y-1.5 text-[#0E2836]">
            <p className="text-sm font-semibold">{location.label}</p>
            {location.address && <p className="text-xs text-[#426273]">{location.address}</p>}
            <p className="font-mono text-[11px] text-[#5A7A8A]">
              {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
            </p>
            {canSave && (
              <button
                type="button"
                disabled={saving}
                onClick={onSave}
                className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#0B1F29] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0F766E] disabled:opacity-50"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save Pin'}</span>
              </button>
            )}
            {savedNotice && <p className="text-[11px] font-medium text-emerald-700">{savedNotice}</p>}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function SavedPinMarker({
  pin,
  onSelect,
}: {
  pin: CloudMapPin;
  onSelect: (pin: CloudMapPin) => void;
}) {
  return (
    <AdvancedMarker
      position={{ lat: pin.lat, lng: pin.lng }}
      title={pin.label}
      onClick={() => onSelect(pin)}
    >
      <Pin background="#0B1F29" borderColor="#18353F" glyphColor="#2DD4BF" scale={0.9} />
    </AdvancedMarker>
  );
}

function PlaceSearchControl({
  onSelectLocation,
}: {
  onSelectLocation: (loc: SelectedLocation) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastKeyRef = useRef<string>('');
  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;

  const [queryText, setQueryText] = useState('');
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const trimmed = queryText.trim();

  useEffect(() => {
    if (!placesLib) return;
    if (trimmed.length < 2) {
      lastKeyRef.current = '';
      setSuggestions([]);
      setErrorMsg('');
      setLoading(false);
      return;
    }

    const requestKey = `${trimmed}::${retryCount}`;
    if (lastKeyRef.current === requestKey) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      lastKeyRef.current = requestKey;
      setLoading(true);
      setErrorMsg('');

      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
      }

      placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        sessionToken: sessionTokenRef.current,
      })
        .then((res) => {
          if (cancelled) return;
          setSuggestions(res.suggestions ?? []);
          setLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          setLoading(false);
          setSuggestions([]);
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            setErrorMsg('Google Maps Platform quota reached. Please try again later.');
          } else {
            setErrorMsg('Unable to fetch place suggestions right now.');
          }
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [placesLib, trimmed, retryCount]);

  const handlePickSuggestion = async (suggestion: google.maps.places.AutocompleteSuggestion) => {
    const prediction = suggestion.placePrediction;
    if (!prediction) return;
    setErrorMsg('');
    try {
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ['id', 'displayName', 'formattedAddress', 'location'] });
      sessionTokenRef.current = null; // Reset session token after Place Details fetch
      const loc = place.location;
      if (!loc) {
        setErrorMsg('Selected place has no map coordinates.');
        return;
      }
      const label = place.displayName || prediction.mainText?.text || 'Selected Location';
      onSelectRef.current({
        label,
        address: place.formattedAddress || prediction.text?.text,
        placeId: place.id,
        lat: loc.lat(),
        lng: loc.lng(),
      });
      setQueryText(label);
      setSuggestions([]);
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        setErrorMsg('Google Maps Platform quota reached.');
      } else {
        setErrorMsg('Could not load details for the selected place.');
      }
    }
  };

  return (
    <div className="relative">
      <label htmlFor="gmp-place-search" className="block text-xs font-semibold text-[#284C5E] dark:text-[#B5CCD6]">
        Search any place, studio, or city (Places API New)
      </label>
      <div className="relative mt-1.5">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#84A5B4]"
          aria-hidden="true"
        />
        <input
          id="gmp-place-search"
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search location..."
          className="min-h-[42px] w-full rounded-xl border border-[#B0C4CF] bg-white py-2 pr-9 pl-10 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
        />
        {queryText && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQueryText('');
              setSuggestions([]);
              setErrorMsg('');
            }}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-[#84A5B4] hover:text-[#193A4A] dark:hover:text-[#D4E6EB]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {loading && (
        <p className="mt-1.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">Searching places...</p>
      )}

      {errorMsg && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold underline"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      )}

      {suggestions.length > 0 && (
        <ul
          role="listbox"
          className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-[#C8D6DE] bg-white divide-y divide-[#DCE6EC] dark:border-[#18353F] dark:bg-[#122933] dark:divide-[#18353F]"
        >
          {suggestions.map((item, index) => {
            const pred = item.placePrediction;
            if (!pred) return null;
            return (
              <li key={pred.placeId || index}>
                <button
                  type="button"
                  onClick={() => void handlePickSuggestion(item)}
                  className="flex w-full cursor-pointer items-start gap-2.5 px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-[#EAF0F3] dark:hover:bg-[#15303B]"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-[#0E2836] dark:text-[#ECFDF5]">
                      {pred.mainText?.text || pred.text?.text}
                    </span>
                    {pred.secondaryText?.text && (
                      <span className="block truncate text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                        {pred.secondaryText.text}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function GoogleMapsPage({
  user,
  darkMode = false,
  onSignIn,
  signingIn,
  onNavigateStatic,
}: GoogleMapsPageProps) {
  const [selected, setSelected] = useState<SelectedLocation | null>(null);
  const [cameraTarget, setCameraTarget] = useState<{ lat: number; lng: number; zoom: number } | null>(
    null
  );
  const [savedPins, setSavedPins] = useState<CloudMapPin[]>([]);
  const [pinsLoading, setPinsLoading] = useState(false);
  const [pinsError, setPinsError] = useState('');
  const [savingPin, setSavingPin] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [pinToDelete, setPinToDelete] = useState<CloudMapPin | null>(null);
  const [deletingPin, setDeletingPin] = useState(false);
  const [geoStatus, setGeoStatus] = useState('');

  const uid = user?.uid ?? '';

  useEffect(() => {
    if (!uid) {
      setSavedPins([]);
      return;
    }
    let active = true;
    setPinsLoading(true);
    setPinsError('');
    loadUserMapPins(uid)
      .then((pins) => {
        if (!active) return;
        setSavedPins(pins);
      })
      .catch(() => {
        if (!active) return;
        setPinsError('Could not load saved map pins.');
      })
      .finally(() => {
        if (active) setPinsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [uid]);

  const handleSelectLocation = useCallback((loc: SelectedLocation) => {
    setSelected(loc);
    setSavedNotice('');
    setCameraTarget({ lat: loc.lat, lng: loc.lng, zoom: 14 });
  }, []);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported in this browser.');
      return;
    }
    setGeoStatus('Requesting current location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: SelectedLocation = {
          label: 'Current Location',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setGeoStatus('');
        handleSelectLocation(loc);
      },
      () => {
        setGeoStatus('Location permission was declined or unavailable.');
      }
    );
  };

  const handleSavePin = async () => {
    if (!uid || !selected) return;
    setSavingPin(true);
    setSavedNotice('');
    try {
      const created = await createUserMapPin(uid, {
        label: selected.label,
        placeId: selected.placeId,
        lat: selected.lat,
        lng: selected.lng,
      });
      setSavedPins((prev) => [created, ...prev]);
      setSavedNotice('Pin saved to your cloud account.');
    } catch {
      setSavedNotice('Unable to save pin right now.');
    } finally {
      setSavingPin(false);
    }
  };

  const handleConfirmDeletePin = async () => {
    if (!uid || !pinToDelete) return;
    setDeletingPin(true);
    try {
      await deleteUserMapPin(uid, pinToDelete.id);
      setSavedPins((prev) => prev.filter((item) => item.id !== pinToDelete.id));
      setPinToDelete(null);
    } finally {
      setDeletingPin(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStatic('home');
          }}
          className="hover:text-[#0B1F29] dark:hover:text-[#E6F7F5]"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[#0E2836] dark:text-[#ECFDF5]">Location &amp; Maps</span>
      </nav>

      <header className="mt-4 max-w-3xl">
        <p className="text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">
          Google Maps Platform · Places API (New)
        </p>
        <h1 className="font-display mt-1.5 text-balance text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
          Interactive Location Explorer &amp; Saved Map Pins
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#426273] sm:text-base dark:text-[#84A5B4]">
          Search any real-world location using Google Maps Places autocomplete, inspect coordinates
          for geotagging or local SEO pages, and save personal pins to your cloud account.
        </p>
      </header>

      {!MAPS_API_KEY ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          Google Maps API key is not configured yet. Please enable Google Maps in the AI Studio
          integrations panel and restart the preview.
        </div>
      ) : (
        <APIProvider apiKey={MAPS_API_KEY} language="en" region="US" libraries={['places', 'marker']}>
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Controls + Saved Pins */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
                <PlaceSearchControl onSelectLocation={handleSelectLocation} />

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#B0C4CF] bg-[#EAF0F3] px-3 py-1.5 text-xs font-semibold text-[#193A4A] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:bg-[#122933] dark:text-[#D4E6EB] dark:hover:bg-[#15303B]"
                  >
                    <LocateFixed className="h-3.5 w-3.5" />
                    <span>Use My Location</span>
                  </button>
                  {selected && user && (
                    <button
                      type="button"
                      disabled={savingPin}
                      onClick={() => void handleSavePin()}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg bg-[#0B1F29] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60 dark:bg-[#DCE7EC] dark:text-[#0B1F29] dark:hover:bg-[#0D9488] dark:hover:text-white"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      <span>{savingPin ? 'Saving...' : 'Save Pin to Cloud'}</span>
                    </button>
                  )}
                </div>

                {geoStatus && (
                  <p className="mt-2.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">{geoStatus}</p>
                )}
                {savedNotice && (
                  <p className="mt-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {savedNotice}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
                <h2 className="font-display text-base font-semibold text-[#0B1F29] dark:text-white">
                  Saved Pins (Cloud)
                </h2>
                {!user ? (
                  <div className="mt-3 space-y-3">
                    <p className="text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                      Sign in with Google to save and sync your map pins across sessions.
                    </p>
                    <GoogleSignInButton onClick={onSignIn} disabled={signingIn} />
                  </div>
                ) : pinsLoading ? (
                  <p className="mt-3 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                    Loading your saved pins...
                  </p>
                ) : pinsError ? (
                  <p className="mt-3 text-xs text-[#0F766E] dark:text-[#2DD4BF]">{pinsError}</p>
                ) : savedPins.length === 0 ? (
                  <p className="mt-3 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                    No saved pins yet. Search a location above and click &ldquo;Save Pin&rdquo;.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#DCE6EC] dark:divide-[#18353F]">
                    {savedPins.map((pin) => (
                      <li key={pin.id} className="flex items-center justify-between gap-2 py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectLocation({
                              label: pin.label,
                              placeId: pin.placeId,
                              lat: pin.lat,
                              lng: pin.lng,
                            })
                          }
                          className="min-w-0 flex-1 cursor-pointer text-left"
                        >
                          <p className="truncate text-sm font-medium text-[#0E2836] hover:text-[#0F766E] dark:text-[#ECFDF5] dark:hover:text-[#2DD4BF]">
                            {pin.label}
                          </p>
                          <p className="font-mono text-[11px] text-[#5A7A8A] dark:text-[#84A5B4]">
                            {pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPinToDelete(pin)}
                          aria-label={`Delete pin ${pin.label}`}
                          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#84A5B4] hover:bg-[#E6F7F5] hover:text-[#0F766E] dark:hover:bg-[#0B2D2B]/60 dark:hover:text-[#2DD4BF]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white dark:border-[#18353F] dark:bg-[#0C1C23]">
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#DCE7EC] dark:bg-[#122933]">
                  <SmartImage
                    src="/src/assets/images/tool_seo_workspace_1798129506288.webp"
                    alt="Creator computer desk used for local SEO geotagging and location planning"
                    width={800}
                    height={450}
                    sizes="(max-width: 1024px) 100vw, 360px"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="p-4 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                  Copy exact latitude and longitude from any marker for local SEO schema, photo
                  geotagging, or client travel guides.
                </p>
              </div>
            </aside>

            {/* Right Interactive Map Container (explicit height prevents 0x0 collapse) */}
            <div className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white dark:border-[#18353F] dark:bg-[#0C1C23] lg:col-span-8">
              <div className="h-[480px] w-full">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  colorScheme={darkMode ? 'DARK' : 'LIGHT'}
                  defaultCenter={{ lat: 20, lng: 0 }}
                  defaultZoom={2}
                  gestureHandling="greedy"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  className="h-full w-full"
                >
                  <MapCameraSync target={cameraTarget} />
                  {savedPins.map((pin) => (
                    <SavedPinMarker
                      key={pin.id}
                      pin={pin}
                      onSelect={(p) =>
                        handleSelectLocation({
                          label: p.label,
                          placeId: p.placeId,
                          lat: p.lat,
                          lng: p.lng,
                        })
                      }
                    />
                  ))}
                  {selected && (
                    <SelectedMarkerWithInfo
                      location={selected}
                      onSave={() => void handleSavePin()}
                      canSave={Boolean(user)}
                      saving={savingPin}
                      savedNotice={savedNotice}
                    />
                  )}
                </GoogleMap>
              </div>
            </div>
          </div>
        </APIProvider>
      )}

      <ConfirmDialog
        open={Boolean(pinToDelete)}
        title="Delete Saved Map Pin?"
        description={
          pinToDelete
            ? `Remove "${pinToDelete.label}" from your saved cloud locations? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Pin"
        destructive
        busy={deletingPin}
        onConfirm={() => void handleConfirmDeletePin()}
        onCancel={() => setPinToDelete(null)}
      />
    </div>
  );
}
