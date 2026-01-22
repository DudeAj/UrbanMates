import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  placeholder: string;
  type: string;
  name: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  value?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  error?: string;
}

const Input = ({
  label,
  placeholder,
  type,
  name,
  onChange,
  value,
  startIcon,
  endIcon,
  error,
  ...rest
}: InputProps) => {
  return (
    <div className="w-full">
      <label className="w-full text-sm" htmlFor={name}>
        {label}
      </label>
      <div className={`flex mt-1 bg-[#F7F7FD] h-12 border rounded px-2 py-1.5 w-full items-center ${
        error ? 'border-red-500' : 'border-[#E0DEF7]'
      }`}>
        {startIcon}
        <input
          className="w-full text-sm outline-none px-2 py-2"
          type={type}
          name={name}
          id={name}
          placeholder={placeholder}
          onChange={onChange}
          value={value}
          {...rest}
        />
        {endIcon}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default Input;
