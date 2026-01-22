import React from "react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import axios from "axios";
import { useUserQueries } from "@/store/userStore";
import toast from "react-hot-toast";

const CheckBoxWithLabel = ({
  id,
  label,
  onClick,
}: {
  id: string;
  label: string;
  onClick: () => void;
}) => {
  return (
    <div className="flex items-center gap-2">
      <input name="report" type="radio" id={id} onChange={onClick} />
      <label htmlFor={id} className="cursor-pointer">
        {label}
      </label>
    </div>
  );
};

const Report = ({
  isOpen,
  onClose,
  propertyId,
}: {
  isOpen: boolean;
  onClose: () => void;
  propertyId: string;
}) => {
  const { currentUser } = useUserQueries();
  const [loading, setLoading] = React.useState(false);
  const [options, setOptions] = React.useState<{ id: number; text: string }[]>([
    {
      id: 1,
      text: "Fake Listing – The flat/room details are misleading or false.",
    },
    {
      id: 2,
      text: "Spam/Scam – Post is spammy or looks like a scam.",
    },
    {
      id: 3,
      text: "Inappropriate Content – Contains offensive or irrelevant material.",
    },
    {
      id: 4,
      text: "Broker/Agent Post – Against rules, posted by brokers instead of owners/flatmates.",
    },
    {
      id: 5,
      text: "Duplicate Listing – Same post repeated multiple times.",
    },
    {
      id: 6,
      text: "Other – Any issue not listed above.",
    },
  ]);
  const [selected, setSelected] = React.useState<string | null>(null);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const responseData = await axios.post(`/api/report`, {
        propertyId,
        message: selected,
        userId: currentUser?._id,
      });
      if (!responseData.data.success) {
        console.log(responseData.data);
        throw new Error(
          responseData.data?.error || "Failed to report property"
        );
      }
      setSelected(null);
      toast.success("Property reported successfully");
    } catch (error: any) {
      console.error("Error reporting property:", error);
      toast.error(error?.response?.data?.error || "Failed to report property");
    } finally {
      setLoading(false);
      onClose();
    }
  };
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="bg-white p-6 flex gap-6 flex-col lg:flex-row rounded-xl">
        <div className="flex items-center justify-center h-[150px] lg:h-[450px] w-full">
          <img
            src="/images/report.svg"
            alt="report"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="w-full">
          <h2 className="text-xl lg:text-4xl font-semibold">Report Post</h2>
          <p className="text-sm lg:text-base text-[#6D6D79] w-10/12 mt-2.5 lg:mt-5">
            Are you sure you want to report this post? Our team will review it
            within 24 hours.
          </p>
          <div className="mt-2.5 lg:mt-5 flex flex-col gap-2.5 lg:gap-5">
            {options.map((option) => (
              <CheckBoxWithLabel
                key={option.id}
                id={option.id.toString()}
                label={option.text}
                onClick={() => setSelected(option.text)}
              />
            ))}
          </div>
          <div className="flex gap-2 justify-end mt-10">
            <Button
              onClick={onClose}
              className="border border-[#D3D4D6]"
              textColor="#3E3F44"
              bgColor="#00000000"
            >
              Cancel
            </Button>
            <Button disabled={!selected || loading} onClick={handleSubmit}>
              {loading ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default Report;
