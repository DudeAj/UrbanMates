"use client";

import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";

interface PlacesAutocompleteProps {
  onSelectAddress: (
    address: string,
    latLng: { lat: number; lng: number }
  ) => void;
}

export default function PlacesAutocompleteHome({
  onSelectAddress,
}: PlacesAutocompleteProps) {
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      // Optional: restrict to a country
      componentRestrictions: { country: "in" },
    },
    debounce: 300,
  });

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const handleSelect = async (address: string) => {
    setValue(address, false);
    clearSuggestions();

    try {
      const results = await getGeocode({ address });
      const { lat, lng } = await getLatLng(results[0]);
      onSelectAddress(address, { lat, lng });
    } catch (error) {
      console.error("Error: ", error);
    }
  };

  return (
    <div className="w-full bg-[#F7F7FD]">
      <input
        value={value}
        onChange={handleInput}
        disabled={!ready}
        placeholder="Search City..."
        className={`relative ${
          data.length ? "rounded-b-none ring-b-0" : ""
        } w-full text-[#7E59EF] p-3 pl-12 text-base lg:text-xl font-light rounded-lg focus:ring-1 border outline-none ring-1 ring-[#C7B5FF] border-[#C7B5FF] bg-[#E0D5FB] placeholder:text-[#7E59EF]`}
      />

      {status === "OK" && (
        <ul className="ring-1 ring-[#C7B5FF] bg-white rounded-b border-t-0 shadow  absolute z-[99999] w-full max-h-60 overflow-auto">
          {data.map(({ place_id, description }) => (
            <li
              key={place_id}
              onClick={() => handleSelect(description)}
              className="p-2 hover:bg-[#fbf9ff] cursor-pointer"
            >
              {description}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
