export enum GENDER {
  MALE = "MALE",
  FEMALE = "FEMALE",
  ANY = "ANY",
}

export const GENDER_TYPE = [
  {
    label: "Male",
    value: GENDER.MALE,
  },
  {
    label: "Female",
    value: GENDER.FEMALE,
  },
  {
    label: "Any",
    value: GENDER.ANY,
  },
];

export const girlImages = [
  "/avatar/Girl-1.png",
  "/avatar/Girl-2.png",
  "/avatar/Girl-3.png",
  "/avatar/Girl-4.png",
  "/avatar/Girl-5.png",
  "/avatar/Girl-6.png",
];

export const boyImages = [
  "/avatar/Boy-1.png",
  "/avatar/Boy-2.png",
  "/avatar/Boy-3.png",
  "/avatar/Boy-4.png",
  "/avatar/Boy-5.png",
  "/avatar/Boy-6.png",
];
export const randomImageSelector = (gender: string = GENDER.MALE) => {
  if (gender === GENDER.MALE) {
    const randomIndex = Math.floor(Math.random() * boyImages.length);
    return boyImages[randomIndex];
  } else {
    const randomIndex = Math.floor(Math.random() * girlImages.length);
    return girlImages[randomIndex];
  }
};

export const callFast2SMS = (phoneNumber: string, otp: string) => {
  return `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&route=otp&variables_values=${otp}&flash=0&numbers=${phoneNumber}&schedule_time=`;
};
