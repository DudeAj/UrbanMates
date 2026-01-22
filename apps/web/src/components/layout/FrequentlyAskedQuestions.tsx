import React, { useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";
import Heading from "../ui/Heading";

const FaqItem = ({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      className="border border-[#E0E0E0] p-3 rounded-md overflow-hidden hover:cursor-pointer"
      initial={false}
      onClick={() => setIsOpen(!isOpen)}
      animate={isOpen ? "open" : "collapsed"}
      variants={{
        // open: { backgroundColor: " },
        collapsed: { backgroundColor: "white" },
      }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1">
          <p className="text-sm font-semibold">{question}</p>
          <AnimatePresence>
            {isOpen && (
              <motion.p
                className="text-sm text-[#55698D] mt-2 overflow-hidden"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                {answer}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <motion.span
          className="cursor-pointer flex-shrink-0"
          onClick={() => setIsOpen(!isOpen)}
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <IoIosArrowDown className="text-2xl" />
        </motion.span>
      </div>
    </motion.div>
  );
};

const FrequentlyAskedQuestions = () => {
  const [faq, setFaq] = useState([
    {
      id: 2,
      question: "How do I post my flat or room?",
      answer:
        "Simply sign up, verify your number, and fill out the listing form with details, photos, and rent.",
    },
    {
      id: 3,
      question: "Are listings verified?",
      answer:
        "Yes ✅ We verify phone numbers, IDs (where required), and images to reduce fake or spammy posts.",
    },
    {
      id: 4,
      question: "Is FlatShareKaro free to use?",
      answer:
        "Basic features like searching and browsing are free. Premium plans give you priority listings, verified badge, and unlimited chat.",
    },
    {
      id: 5,
      question: "How do I contact a flatmate or owner?",
      answer: "You can use the in-app chat or call feature after signing up.",
    },
    {
      id: 6,
      question: "Can I report fake or suspicious listings?",
      answer:
        "Yes. Use the “Report” button on any listing. Our team will review and take action immediately.",
    },
  
    {
      id: 10,
      question: "Is customer support available?",
      answer:
        "Yes. You can reach us via in-app support or email at support@flatsharekaro.in.",
    },
  ]);

  return (
    <div className="px-4 md:px-8 lg:px-48 py-10 md:py-30">
      <Heading
        title="Frequently Asked Questions (FAQ)"
        description="Quick answers to common questions"
      />

      <div className="flex flex-col lg:flex-row gap-10 mt-8 md:mt-20">
        <div className="w-full lg:w-2/5">
          <img
            src="/images/faqs.svg"
            alt="FAQ illustration"
            className="w-1/2 md:w-full aspect-square max-w-md mx-auto"
          />
        </div>
        <div className="w-full lg:w-3/5">
          <div className="flex flex-col gap-3">
            {faq.map((item) => (
              <FaqItem
                key={item.id}
                question={item.question}
                answer={item.answer}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrequentlyAskedQuestions;
