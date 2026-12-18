import { useState } from "react";
import { AdvancedMarker, APIProvider, Map } from "@vis.gl/react-google-maps";
import { MapPin } from "lucide-react";
import { X } from "lucide-react";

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
  padding: 64,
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
    (typeof locations)[number] | null
  >(locations[0]);

  const activeLocation = selectedLocation ?? hoveredLocation;

  return (
    <section id="mapSection" className="scroll-mt-16 py-10 lg:py-20 ">
      <div className="max-w-6xl mx-auto">
        <div className="text-center sm:text-left md:text-center space-y-4 mb-6 md:mb-12">
          <h2 className="text-section">Find Us</h2>
          <p className="text-muted-foreground">Be seen at one of our sites.</p>
        </div>
        <div className="bg-white p-4 rounded-lg">
          <div className="relative grid grid-cols-2 gap-4 justify-center mb-4 border-b-[2.5px] border-accent max-w-fit mx-auto">
            {locations.map((location) => (
              <button
                type="button"
                className={`group inline-flex items-center gap-1 text-icon text-base relative z-10 px-2 py-2 md:px-6  rounded-full font-semibold leading-[1.2] tracking-button transition-all duration-300 font-sans text-center transition-transform duration-200 ${activeLocation === location ? "-translate-y-1" : "translate-y-none"}`}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setSelectedLocation(null);
                    setHoveredLocation(location);
                  }
                }}
                onMouseLeave={() => setHoveredLocation(null)}
                onClick={() => {
                  if (
                    window.matchMedia("(hover: none), (pointer: coarse)")
                      .matches
                  ) {
                    setSelectedLocation(location);
                    setHoveredLocation(null);
                    return;
                  }
                  setSelectedLocation(null);
                  setHoveredLocation(null);
                  window.open(
                    location.mapsUrl,
                    "_blank",
                    "noopener,noreferrer",
                  );
                }}
              >
                <MapPin className="h-4 w-4 shrink-0 text-icon" />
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
          <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
            <div
              className="relative"
              onMouseLeave={() => setHoveredLocation(null)}
            >
              <div className="relative rounded-lg border overflow-hidden h-96 w-full">
                <Map
                  mapId={GOOGLE_MAPS_MAP_ID}
                  defaultBounds={locationBounds}
                  gestureHandling="cooperative"
                  disableDefaultUI={false}
                  onClick={() => {
                    setSelectedLocation(null);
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
                          setSelectedLocation(null);
                          setHoveredLocation(location);
                        }
                      }}
                      onMouseLeave={() => {
                        setHoveredLocation(null);
                      }}
                      onClick={() => {
                        if (
                          window.matchMedia("(hover: none), (pointer: coarse)")
                            .matches
                        ) {
                          setSelectedLocation(location);
                          setHoveredLocation(null);
                          return;
                        }
                        setSelectedLocation(null);
                        setHoveredLocation(null);
                        window.open(
                          location.mapsUrl,
                          "_blank",
                          "noopener,noreferrer",
                        );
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
              {activeLocation && (
                <div
                  role="region"
                  aria-label="Location details"
                  aria-live="polite"
                  className="mt-4 flex items-start gap-3 rounded-xl border border-border bg-card/95 p-4 text-foreground shadow-lg backdrop-blur-sm md:pointer-events-none md:absolute md:bottom-10 md:left-4 md:right-auto md:z-10 md:mt-0 md:max-w-xs"
                >
                  <img
                    src={activeLocation.photo}
                    alt={`${activeLocation.name} surgery exterior`}
                    width="64"
                    height="64"
                    className="size-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="card-title">{activeLocation.name}</h3>
                      {selectedLocation && (
                        <button
                          type="button"
                          aria-label="Close location details"
                          onClick={() => setSelectedLocation(null)}
                          className="pointer-events-auto shrink-0 rounded-full p-1 text-icon hover:bg-icon-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <X aria-hidden="true" className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <p className="mt-2 text-caption">
                      {activeLocation.address}
                    </p>
                    <p className="mt-1 text-caption">
                      {activeLocation.openingHours}
                    </p>
                    {selectedLocation ? (
                      <a
                        href={activeLocation.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pointer-events-auto small-label mt-3 inline-block rounded-sm text-link underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Open in Google Maps
                      </a>
                    ) : (
                      <p className="small-label mt-3 text-link">
                        Click the pin to open Google Maps
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </APIProvider>
        </div>
      </div>
    </section>
  );
}

export default MapSection;
