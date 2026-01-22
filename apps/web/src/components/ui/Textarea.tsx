import React from "react";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  placeholder: string;
  name: string;
  rows?: number;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

const Textarea: React.FC<TextareaProps> = ({
  label,
  placeholder,
  name,
  onChange,
  value,
  rows = 4,
  ...rest
}) => {
  return (
    <div className="w-full">
      <label className="w-full text-sm" htmlFor={name}>
        {label}
      </label>
      <textarea
        className="w-full mt-1 border rounded bg-[#F7F7FD] border-[#E0DEF7] text-sm outline-none px-2 py-2"
        name={name}
        rows={rows}
        id={name}
        placeholder={placeholder}
        onChange={onChange}
        value={value}
        {...rest}
      />
    </div>
  );
};

export default Textarea;
