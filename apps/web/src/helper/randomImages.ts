import { GENDER_TYPE } from "@/constant";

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
export const randomImageSelector = (gender: string = GENDER_TYPE[0].value) => {
  if (gender === GENDER_TYPE[0].value) {
    const randomIndex = Math.floor(Math.random() * boyImages.length);
    return boyImages[randomIndex];
  } else {
    const randomIndex = Math.floor(Math.random() * girlImages.length);
    return girlImages[randomIndex];
  }
};
