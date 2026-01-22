"use client";

import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";
import React, { useEffect } from "react";

interface PlacesAutocompleteProps {
  value?: string; // 🔥 controlled value
  onSelectAddress: (
    address: string,
    latLng: { lat: number; lng: number }
  ) => void;
  onChange?: (value: string) => void;
  label: string;
  placeholder: string;
  type: string;
  name: string;
  defaultValue?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  error?: string;
}

export default function PlacesAutocomplete({
  value: controlledValue,
  onSelectAddress,
  label,
  placeholder,
  type,
  name,
  onChange,
  defaultValue,
  startIcon,
  endIcon,
  error,
  ...rest
}: PlacesAutocompleteProps) {
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: { componentRestrictions: { country: "in" } },
    debounce: 300,
  });

  // 🔥 Sync with external value (from react-hook-form)
  useEffect(() => {
    if (controlledValue !== undefined && controlledValue !== value) {
      setValue(controlledValue, false);
    }
  }, [controlledValue, setValue, value]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    onChange?.(e.target.value); // 🔥 notify parent (Controller)
  };

  const handleSelect = async (address: string) => {
    setValue(address, false);
    clearSuggestions();
    onChange?.(address); // update RHF too

    try {
      const results = await getGeocode({ address });
      const { lat, lng } = await getLatLng(results[0]);
      onSelectAddress(address, { lat, lng });
    } catch (error) {
      console.error("Error: ", error);
    }
  };

  return (
    <div className="w-full relative">
      <label className="w-full text-sm" htmlFor={name}>
        {label}
      </label>
      <div
        className={`flex bg-[#F7F7FD] mt-1 h-12 border rounded px-2 py-1.5 w-full items-center ${
          error ? "border-red-500" : "border-gray-200"
        }`}
      >
        {startIcon}
        <input
          className="w-full text-sm outline-none px-2 py-2"
          type={type}
          name={name}
          value={value} // 🔥 hook-managed value
          onChange={handleInput}
          disabled={!ready}
          id={name}
          placeholder={placeholder}
          {...rest}
        />
        {endIcon}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}

      {status === "OK" && (
        <ul className="border mt-2 rounded shadow bg-white absolute z-[99999] w-full max-h-60 overflow-auto">
          {data.map(({ place_id, description }) => (
            <li
              key={place_id}
              onClick={() => handleSelect(description)}
              className="p-2 hover:bg-gray-100 cursor-pointer"
            >
              {description}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
