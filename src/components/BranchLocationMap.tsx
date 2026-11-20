import React, { useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { MapPin, ExternalLink, CornerUpRight, Loader2, Star } from 'lucide-react';

declare const __GMP_FALLBACK_KEY__: string | undefined;

export interface BranchLocationConfig {
  id: 'blantyre' | 'lilongwe';
  city: string;
  cardTitle: string;
  officialAddress: string;
  placeQueries: string[];
}

export const POLYMED_BRANCH_LOCATIONS: BranchLocationConfig[] = [
  {
    id: 'blantyre',
    city: 'Blantyre',
    cardTitle: 'Polymed SACCO – Blantyre',
    officialAddress: 'Polymed House, Chisitu Road, Blantyre, Malawi',
    placeQueries: [
      'Polymed SACCO Blantyre Malawi',
      'Polymed House, Chisitu Road, Blantyre, Malawi',
      'Chisitu Road, Blantyre, Malawi',
      'Blantyre, Malawi',
    ],
  },
  {
    id: 'lilongwe',
    city: 'Lilongwe',
    cardTitle: 'Polymed SACCO – Lilongwe',
    officialAddress: 'Mpikisano House, Room 7, Area 3, Lilongwe, Malawi',
    placeQueries: [
      'Polymed SACCO Lilongwe Malawi',
      'Mpikisano House, Area 3, Lilongwe, Malawi',
      'Area 3, Lilongwe, Malawi',
      'Lilongwe, Malawi',
    ],
  },
];

interface ResolvedPlaceState {
  location: google.maps.LatLngLiteral;
  placeId?: string;
  displayName?: string;
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsURI?: string;
}

function getGoogleMapsApiKey(): string {
  const viteKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;
  if (typeof viteKey === 'string' && viteKey.trim()) {
    return viteKey.trim();
  }
  if (typeof __GMP_FALLBACK_KEY__ === 'string' && __GMP_FALLBACK_KEY__.trim()) {
    return __GMP_FALLBACK_KEY__.trim();
  }
  return '';
}

function isQuotaError(err: unknown): boolean {
  const raw = err instanceof Error ? `${err.name} ${err.message}` : String(err ?? '');
  return (
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('OVER_QUERY_LIMIT') ||
    raw.includes('QuotaExceededError') ||
    raw.includes('OverQuotaMapError') ||
    raw.includes('429')
  );
}

interface BranchMapViewportProps {
  branch: BranchLocationConfig;
}

const BranchMapViewport: React.FC<BranchMapViewportProps> = ({ branch }) => {
  const placesLib = useMapsLibrary('places');
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlaceState | null>(null);
  const [lookupFinished, setLookupFinished] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [markerRef, marker] = useAdvancedMarkerRef();

  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    const resolveBranchPlace = async () => {
      try {
        for (const textQuery of branch.placeQueries) {
          if (cancelled) return;
          const result = await placesLib.Place.searchByText({
            textQuery,
            fields: [
              'id',
              'displayName',
              'formattedAddress',
              'location',
              'rating',
              'userRatingCount',
              'googleMapsURI',
            ],
            maxResultCount: 1,
            internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
          });

          const firstPlace = result?.places?.[0];
          const loc = firstPlace?.location;
          if (loc) {
            const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
            const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
              if (!cancelled) {
                setResolvedPlace({
                  location: { lat, lng },
                  placeId: firstPlace.id || undefined,
                  displayName: firstPlace.displayName || undefined,
                  formattedAddress: firstPlace.formattedAddress || undefined,
                  rating: typeof firstPlace.rating === 'number' ? firstPlace.rating : undefined,
                  userRatingCount:
                    typeof firstPlace.userRatingCount === 'number'
                      ? firstPlace.userRatingCount
                      : undefined,
                  googleMapsURI: firstPlace.googleMapsURI || undefined,
                });
                setLookupFinished(true);
              }
              return;
            }
          }
        }
        if (!cancelled) {
          setLookupFinished(true);
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          setLookupFinished(true);
        }
      }
    };

    void resolveBranchPlace();

    return () => {
      cancelled = true;
    };
  }, [placesLib, branch]);

  const directionsUrl = useMemo(() => {
    const destination = resolvedPlace?.location
      ? `${resolvedPlace.location.lat},${resolvedPlace.location.lng}`
      : branch.officialAddress;
    const params = new URLSearchParams({
      api: '1',
      destination,
    });
    if (resolvedPlace?.placeId) {
      params.set('destination_place_id', resolvedPlace.placeId);
    }
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }, [resolvedPlace, branch.officialAddress]);

  const largerMapUrl = useMemo(() => {
    if (resolvedPlace?.googleMapsURI) {
      return resolvedPlace.googleMapsURI;
    }
    const query = resolvedPlace?.location
      ? `${resolvedPlace.location.lat},${resolvedPlace.location.lng}`
      : branch.officialAddress;
    const params = new URLSearchParams({
      api: '1',
      query,
    });
    if (resolvedPlace?.placeId) {
      params.set('query_place_id', resolvedPlace.placeId);
    }
    return `https://www.google.com/maps/search/?${params.toString()}`;
  }, [resolvedPlace, branch.officialAddress]);

  if (!lookupFinished) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EAF3FA] text-slate-600 px-4 text-center">
        <Loader2 className="w-6 h-6 text-[#00B1F0] animate-spin mb-2" />
        <p className="text-xs sm:text-sm font-medium">Loading {branch.city} branch map...</p>
      </div>
    );
  }

  if (!resolvedPlace) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EAF3FA] px-6 text-center">
        <MapPin className="w-8 h-8 text-[#00B1F0] mb-2" />
        <p className="text-sm font-bold text-[#071B35]">{branch.cardTitle}</p>
        <p className="text-xs text-slate-600 mt-1 max-w-xs">{branch.officialAddress}</p>
        <div className="mt-4 flex items-center gap-3">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-xs font-bold transition-colors"
          >
            <CornerUpRight className="w-3.5 h-3.5" />
            <span>Directions</span>
          </a>
          <a
            href={largerMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A73E8] hover:underline"
          >
            <span>View larger map</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    );
  }

  const displayedAddress = resolvedPlace.formattedAddress || branch.officialAddress;

  return (
    <div className="relative w-full h-full">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        defaultCenter={resolvedPlace.location}
        defaultZoom={15}
        gestureHandling="greedy"
        zoomControl={true}
        fullscreenControl={true}
        mapTypeControl={false}
        streetViewControl={false}
        className="w-full h-full"
      >
        <AdvancedMarker
          ref={markerRef}
          position={resolvedPlace.location}
          title={resolvedPlace.displayName || branch.cardTitle}
          onClick={() => setInfoOpen((prev) => !prev)}
        >
          <Pin
            background="#EA4335"
            borderColor="#B31412"
            glyphColor="#FFFFFF"
            scale={1.15}
          />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={240}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="text-left p-0.5">
              <p className="font-bold text-xs text-[#071B35]">{branch.cardTitle}</p>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                {displayedAddress}
              </p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A73E8] hover:underline mt-1.5"
              >
                <span>Get Directions</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Google Maps-style Top-Left Place Card */}
      <div className="absolute top-2.5 left-2.5 z-10 max-w-[260px] sm:max-w-[285px] bg-white rounded-sm shadow-md border border-slate-200/90 px-3 py-2.5 text-left pointer-events-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-[#071B35] leading-tight truncate">
              {branch.cardTitle}
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug line-clamp-2">
              {displayedAddress}
            </p>
          </div>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Get directions to ${branch.cardTitle}`}
            className="shrink-0 flex flex-col items-center text-[#1A73E8] hover:text-[#1557B0] transition-colors group"
          >
            <span className="w-6 h-6 rounded-full bg-[#E8F0FE] group-hover:bg-[#D2E3FC] flex items-center justify-center transition-colors">
              <CornerUpRight className="w-3.5 h-3.5 stroke-[2.4]" />
            </span>
            <span className="text-[10px] font-medium mt-0.5">Directions</span>
          </a>
        </div>

        {typeof resolvedPlace.rating === 'number' &&
          typeof resolvedPlace.userRatingCount === 'number' && (
            <div className="flex items-center gap-1 mt-1.5 text-[11px]">
              <span className="font-semibold text-slate-700">
                {resolvedPlace.rating.toFixed(1)}
              </span>
              <Star className="w-3 h-3 fill-[#F4B400] text-[#F4B400]" />
              <span className="text-[#1A73E8]">
                ({resolvedPlace.userRatingCount} reviews)
              </span>
            </div>
          )}

        <div className="mt-1.5 pt-1 border-t border-slate-100">
          <a
            href={largerMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-medium text-[#1A73E8] hover:underline"
          >
            View larger map
          </a>
        </div>
      </div>
    </div>
  );
};

export const FindUsSection: React.FC = () => {
  const apiKey = getGoogleMapsApiKey();

  return (
    <section className="pb-12 sm:pb-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading & Subtitle */}
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#000000] font-heading tracking-tight">
            Find Us
          </h2>
          <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          <p className="mt-3.5 text-slate-700 text-sm sm:text-base font-medium">
            Visit Polymed SACCO at our branches in Blantyre and Lilongwe.
          </p>
        </div>

        {/* Two Equal-Sized Branch Location Cards */}
        {apiKey ? (
          <APIProvider
            apiKey={apiKey}
            libraries={['places', 'marker']}
            language="en"
            region="MW"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7 items-stretch">
              {POLYMED_BRANCH_LOCATIONS.map((branch) => (
                <div
                  key={branch.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-md shadow-sky-950/10 flex flex-col"
                >
                  {/* Sky-Blue Header Banner */}
                  <div className="bg-[#00B1F0] px-5 sm:px-6 py-3.5 flex items-center gap-2.5">
                    <MapPin className="w-5 h-5 text-white shrink-0 stroke-[2.4]" />
                    <h3 className="text-lg sm:text-xl font-extrabold text-white font-heading tracking-tight">
                      {branch.city}
                    </h3>
                  </div>

                  {/* Interactive Google Map Container */}
                  <div className="relative w-full h-[310px] sm:h-[330px] overflow-hidden bg-slate-100">
                    <BranchMapViewport branch={branch} />
                  </div>
                </div>
              ))}
            </div>
          </APIProvider>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7 items-stretch">
            {POLYMED_BRANCH_LOCATIONS.map((branch) => {
              const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                branch.officialAddress
              )}`;
              return (
                <div
                  key={branch.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-md shadow-sky-950/10 flex flex-col"
                >
                  <div className="bg-[#00B1F0] px-5 sm:px-6 py-3.5 flex items-center gap-2.5">
                    <MapPin className="w-5 h-5 text-white shrink-0 stroke-[2.4]" />
                    <h3 className="text-lg sm:text-xl font-extrabold text-white font-heading tracking-tight">
                      {branch.city}
                    </h3>
                  </div>
                  <div className="relative w-full h-[310px] sm:h-[330px] overflow-hidden bg-[#EAF3FA] flex flex-col items-center justify-center px-6 text-center">
                    <MapPin className="w-8 h-8 text-[#00B1F0] mb-2" />
                    <p className="text-sm font-bold text-[#071B35]">{branch.cardTitle}</p>
                    <p className="text-xs text-slate-600 mt-1 max-w-xs">
                      {branch.officialAddress}
                    </p>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-xs font-bold transition-colors"
                    >
                      <CornerUpRight className="w-3.5 h-3.5" />
                      <span>Directions</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
