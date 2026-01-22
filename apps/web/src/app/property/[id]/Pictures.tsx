import React, { useRef, useState } from "react";
import Slider from "react-slick";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import Modal from "@/components/ui/Modal";
import { usePropertyStore } from "@/store/propertyStore";

interface IProps {
  images: string[];
  title?: string;
  isExpanded?: boolean;
  isModal?: boolean;
}

const Pictures: React.FC<IProps> = ({
  images,
  title,
  isExpanded,
  isModal = false,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const { setShowImageModal, showImageModal } = usePropertyStore();
  const slideRef = useRef<any>(null);
  const settings = {
    dots: false,
    arrows: false,
    infinite: false,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  };

  const handleModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isExpanded) {
      setShowImageModal(true);
    }
  };

  const onClose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setShowImageModal(false);
  };

  return (
    <div
      className={`mt-0 md:mt-10 ${
        isModal ? "border-b pb-10 border-dashed" : ""
      } order-1 md:order-3`}
      // onClick={handleModal}
    >
      {isModal && (
        <Modal isOpen={showImageModal} onClose={onClose}>
          <div className="h-[80vh]">
            <Pictures images={images} />
          </div>
        </Modal>
      )}
      {title && <p className="font-semibold hidden md:block">{title}</p>}
      <div
        onClick={handleModal}
        className="rounded flex bg-gray-100 justify-between items-center px-5 mt-0 md:mt-5"
      >
        <button
          className="cursor-pointer"
          disabled={currentIndex === 0}
          onClick={() => slideRef.current?.slickPrev()}
        >
          <MdKeyboardArrowLeft
            className="text-gray-400 hover:text-gray-600"
            size={28}
          />
        </button>
        <div className="my-5 overflow-hidden w-[90%] mx-auto">
          <Slider
            {...settings}
            ref={slideRef}
            afterChange={(newIndex) => {
              setCurrentIndex(newIndex);
            }}
          >
            {images?.map((item, index) => {
              return (
                <div key={index} className="w-full">
                  <img
                    src={item}
                    alt={`flat-${index}`}
                    className={`w-full object-cover ${
                      isModal ? "md:h-[400px] h-[200px]" : "h-[72vh]"
                    }`}
                  />
                </div>
              );
            })}
          </Slider>
        </div>
        <button
          className="cursor-pointer"
          onClick={() => slideRef.current?.slickNext()}
          disabled={currentIndex === (images?.length || 0) - 1}
        >
          <MdKeyboardArrowRight
            className="text-gray-400 hover:text-gray-600"
            size={28}
          />
        </button>
      </div>
    </div>
  );
};

export default Pictures;
