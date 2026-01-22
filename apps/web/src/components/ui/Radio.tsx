import React from "react";

interface RadioOption<T = string | number | boolean> {
  label: string;
  value: T;
}

interface RadioProps<T = string | number | boolean> {
  label: string;
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  error?: string;
}

/**
 * A component for rendering a radio button group.
 *
 * @prop {string} label - The label for the group
 * @prop {Array<{label: string, value: string|number}>} options - The options to render
 * @prop {string} value - The value of the currently selected option
 * @prop {(value: string) => void} onChange - The callback to run when an option is selected
 * @prop {string} [error] - Optional error message to display
 *
 * @example
 * const options = [{ label: 'Option 1', value: '1' }, { label: 'Option 2', value: '2' }];
 * const [value, setValue] = useState('1');
 *
 * <Radio
 *   label="Select an option"
 *   options={options}
 *   value={value}
 *   onChange={(value) => setValue(value)}
 *   error={errors?.gender?.message}
 * />
 */
const Radio = <T extends string | number | boolean>({
  label,
  options,
  value,
  onChange,
  error,
}: RadioProps<T>) => {
  return (
    <div className="w-full">
      <label className="w-full text-sm">{label}</label>
      <div 
        className={`flex mt-1 p-1 bg-[#F7F7FD] items-center h-12 border rounded gap-1 md:gap-2 ${
          error ? 'border-red-500' : 'border-gray-200'
        }`}
      >
        {options.map((option) => (
          <div
            key={String(option.value)}
            onClick={() => onChange(option.value)}
            className={`px-1 md:px-2 py-2 w-full text-center cursor-pointer text-sm transition-colors ${
              String(option.value) === String(value) 
                ? "text-[#7065F0] bg-white rounded border border-[#E0DEF7]" 
                : "hover:border-[#E0DEF7]"
            }`}
          >
            {option.label}
          </div>
        ))}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default Radio;
