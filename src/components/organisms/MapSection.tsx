import { useState } from "react";
import { AdvancedMarker, APIProvider, Map } from "@vis.gl/react-google-maps";
import { MapPin } from "lucide-react";

const locations = [
  {
    id: "willesden-green",
    name: "Willesden Green",
    photo: "/branches/willesden-green.jpg",
    openingHours: "Mon-Fri 8am-6:30pm | Sat 10am-1pm",
    address: "59 Anson Road, London, England, NW2 3UY",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Willesden+Green+Surgery+59+Anson+Road+London+NW2+3UY",
    lat: 51.55381618972602,
    lng: -0.2168939614034659,
  },

  {
    id: "queens-park",
    name: "Queens Park",
    photo: "/branches/queens-park.png",
    openingHours: "Mon-Fri 9am-5pm | Sat Closed",
    address: "Albert Road, London, England, NW6 5DE",
    mapsUrl:
      "https://www.google.com/maps/place/Willesden+Green+Surgery+-+Queen's+Park+Branch+Site/@51.5332722,-0.2030736,17z/data=!4m6!3m5!1s0x48761195a2c6313b:0xe927adfdfaa89964!8m2!3d51.5332722!4d-0.2030736!16s%2Fg%2F11ys9pyxfh",
    lat: 51.534111758179867,
    lng: -0.2013367875283005,
  },
];

const locationBounds = {
  north: Math.max(...locations.map((location) => location.lat)),
  south: Math.min(...locations.map((location) => location.lat)),
  east: Math.max(...locations.map((location) => location.lng)),
  west: Math.min(...locations.map((location) => location.lng)),
  padding: 48,
};

const GOOGLE_MAPS_API_KEY = import.meta.env.PUBLIC_GOOGLE_MAPS_API_KEY || "";
// Inline map styling is replaced by the cloud style attached to this Map ID.
// The previous palette is saved in src/data/googleMapsStyle.json.
const GOOGLE_MAPS_MAP_ID = import.meta.env.PUBLIC_GOOGLE_MAPS_MAP_ID || "";

function MapSection() {
  const [hoveredLocation, setHoveredLocation] = useState<
    (typeof locations)[number] | null
  >(null);
  const [selectedLocation, setSelectedLocation] = useState<
    (typeof locations)[number]
  >(locations[0]);

  const activeLocation = hoveredLocation ?? selectedLocation;

  return (
    <section id="mapSection" className="scroll-mt-16 py-10 lg:py-15">
      <div className="w-full">
        <div className="text-center sm:text-left md:text-center space-y-4 mb-6 md:mb-12">
          <h2 className="text-section">Find Us</h2>
          <p className="text-muted-foreground">Be seen at one of our sites.</p>
        </div>
        <div className="rounded-lg bg-white p-4">
          <div className="relative mx-auto mb-5 grid w-full max-w-xl grid-cols-2 gap-2 border-b-[2.5px] border-accent">
            {locations.map((location) => (
              <button
                type="button"
                aria-pressed={selectedLocation.id === location.id}
                className={`group relative z-10 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-2 py-2 text-center font-sans text-base font-semibold leading-tight tracking-button text-icon transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none ${activeLocation.id === location.id ? "-translate-y-1" : "translate-y-0"}`}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setHoveredLocation(location);
                  }
                }}
                onMouseLeave={() => setHoveredLocation(null)}
                onClick={() => {
                  setSelectedLocation(location);
                  setHoveredLocation(null);
                }}
              >
                <MapPin className="h-4 w-4 shrink-0 text-icon" aria-hidden="true" />
                <span>{location.name}</span>
              </button>
            ))}
            <span
              aria-hidden="true"
              className={`absolute -bottom-[2.5px] left-0 h-[2.5px] w-1/2 bg-icon transition-transform duration-300 ${
                activeLocation?.id === "queens-park"
                  ? "translate-x-full"
                  : " translate-x-0"
              }`}
            />
          </div>
          <div className="grid items-start gap-6 md:grid-cols-[1fr_1.5fr] md:gap-8 lg:items-stretch">
            <div
              role="region"
              aria-label="Location details"
              aria-live="polite"
              className="flex min-w-0 items-start gap-4 rounded-lg bg-card p-4 text-foreground sm:p-5 lg:flex-col lg:gap-5 lg:p-6"
            >
              <img
                src={activeLocation.photo}
                alt={`${activeLocation.name} surgery exterior`}
                width="64"
                height="64"
                loading="lazy"
                className="size-16 shrink-0 rounded-lg object-cover lg:size-24"
              />
              <div className="min-w-0 flex-1">
                <h3 className="card-title lg:text-subsection">{activeLocation.name}</h3>
                <p className="mt-2 text-caption lg:text-body">{activeLocation.address}</p>
                <p className="mt-2 text-caption lg:text-body">{activeLocation.openingHours}</p>
                <a
                  href={activeLocation.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="small-label mt-3 inline-block rounded-sm text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:text-base"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
            <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
              <div
                className="min-w-0 lg:h-full"
                onMouseLeave={() => setHoveredLocation(null)}
              >
                <div role="region" aria-label="Practice locations map" className="h-80 w-full overflow-hidden rounded-lg border lg:h-full lg:min-h-80">
                  <Map
                    mapId={GOOGLE_MAPS_MAP_ID}
                    defaultBounds={locationBounds}
                    gestureHandling="cooperative"
                    disableDefaultUI={false}
                    onClick={() => {
                      setHoveredLocation(null);
                    }}
                  >
                    {locations.map((location) => (
                      <AdvancedMarker
                        key={location.id}
                        position={{ lat: location.lat, lng: location.lng }}
                        title={location.name}
                        className={`origin-bottom cursor-pointer transition-transform duration-200 hover:scale-[1.3] motion-reduce:transition-none ${activeLocation === location ? "scale-[1.3]" : "scale-none"}`}
                        onMouseEnter={() => {
                          if (window.matchMedia("(hover: hover)").matches) {
                            setHoveredLocation(location);
                          }
                        }}
                        onMouseLeave={() => {
                          setHoveredLocation(null);
                        }}
                        onClick={() => {
                          setSelectedLocation(location);
                          setHoveredLocation(null);
                        }}
                      >
                        <svg
                          width="30"
                          height="38"
                          viewBox="-12 -30 24 30"
                          className={`block overflow-visible transition-transform duration-200  ${
                            activeLocation?.id === location.id
                              ? "text-icon"
                              : "text-icon/90"
                          }`}
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path
                            d="M0 0C-2-3-10-12-10-18a10 10 0 0 1 20 0C10-12 2-3 0 0Z"
                            fill="currentColor"
                            stroke="var(--pale-teal)"
                            strokeWidth="2"
                          />
                        </svg>
                      </AdvancedMarker>
                    ))}
                  </Map>
                </div>
              </div>
            </APIProvider>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MapSection;
