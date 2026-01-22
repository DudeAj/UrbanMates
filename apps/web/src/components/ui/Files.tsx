import React, { useRef, useState, useCallback } from "react";
import { MdOutlineFileUpload, MdClose } from "react-icons/md";
import Image from "next/image";

interface FileWithPreview {
  file?: File; // file is optional if it's an existing URL
  preview: string;
}

const Files = ({
  name,
  label,
  placeholder,
  onChange,
  maxSize = 5,
  initialPreviews = [], // 🔥 support for already uploaded URLs
  onRemoveUrl,
  ...rest
}: {
  name: string;
  label: string;
  placeholder: string;
  maxSize?: number;
  initialPreviews?: string[];
  onChange: (files: FileList) => void;
  onRemoveUrl?: (url: string) => void;
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [previews, setPreviews] = useState<FileWithPreview[]>(
    initialPreviews.map((url) => ({ preview: url }))
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;

      const newFiles = Array.from(files);

      // Create previews for new files
      const newPreviews = newFiles.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
      }));

      // Merge previews
      setPreviews((prevPreviews) => [...prevPreviews, ...newPreviews]);

      // Create a combined FileList
      const dataTransfer = new DataTransfer();
      previews.forEach(({ file }) => {
        if (file) dataTransfer.items.add(file);
      });
      newFiles.forEach((file) => dataTransfer.items.add(file));

      onChange(dataTransfer.files);
    },
    [onChange, previews]
  );

  const removeImage = (index: number) => {
    const removedItem = previews[index];
    const newPreviews = [...previews];
    newPreviews.splice(index, 1);

    // Clean up if it was a file
    if (removedItem.file) {
      URL.revokeObjectURL(removedItem.preview);
    } else if (onRemoveUrl) {
      // Notify parent about removed backend image
      onRemoveUrl(removedItem.preview);
    }

    // Build updated FileList (only for uploaded files)
    const dataTransfer = new DataTransfer();
    newPreviews.forEach(({ file }) => {
      if (file) dataTransfer.items.add(file);
    });

    if (fileRef.current) {
      fileRef.current.files = dataTransfer.files;
      const event = new Event("change", { bubbles: true });
      fileRef.current.dispatchEvent(event);
    }

    setPreviews(newPreviews);
  };

  React.useEffect(() => {
    return () => {
      previews.forEach(({ file, preview }) => {
        if (file) URL.revokeObjectURL(preview);
      });
    };
  }, [previews]);

  return (
    <div className="w-full">
      <label
        className="w-full text-sm font-medium text-gray-700"
        htmlFor={name}
      >
        {label}
      </label>

      {/* File input */}
      <div className="mt-1">
        <div
          onClick={() => fileRef.current?.click()}
          className="flex justify-center h-32 cursor-pointer gap-3 border-2 bg-[#F7F7FD] border-dashed border-gray-300 rounded-md px-6 pt-5 pb-6 transition-colors hover:border-[#7065F0]"
        >
          <div className="space-y-1 text-center">
            <MdOutlineFileUpload className="mx-auto h-8 w-8 text-[#7065F0]" />
            <div className="flex text-sm text-gray-600">
              <span className="relative cursor-pointer rounded-md font-medium text-[#7065F0] hover:text-[#5a52c0]">
                Upload files
              </span>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-500">
              PNG, JPG, JPEG up to {maxSize}MB
            </p>
          </div>
          <input
            className="sr-only"
            type="file"
            name={name}
            id={name}
            multiple
            accept="image/*"
            onChange={handleFileChange}
            ref={fileRef}
            {...rest}
          />
        </div>
      </div>

      {/* Image Previews */}
      {previews.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Preview</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {previews.map((file, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square overflow-hidden rounded-md border border-gray-200">
                  <div className="relative h-full w-full">
                    <Image
                      src={
                        file.preview.includes("http")
                          ? file.preview
                          : process.env.NEXT_PUBLIC_CLIENT_URL + file.preview
                      }
                      alt={`Preview ${index + 1}`}
                      className="object-cover"
                      fill
                      sizes="(max-width: 200px) 100vw, 200px"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(index);
                  }}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MdClose className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Files;
