import { MultiSelectOption, RadioOption } from "@/types";

export enum ROOM_TYPE {
  ALL = "",
  ROOM = "ROOM",
  ROOMMATE = "ROOMMATE",
  PG = "PG",
}

export enum GENDER {
  MALE = "MALE",
  FEMALE = "FEMALE",
  ANY = "ANY",
}

export enum OCCUPANCY {
  SINGLE = "Single",
  SHARED = "Shared",
  ANY = "Any",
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

export enum FURNISHED {
  FURNISHED = "Furnished",
  UNFURNISHED = "Unfurnished",
  SEMI = "Semi-Furnished",
}

export const FURNISHED_TYPE = [
  {
    label: "Furnished",
    value: FURNISHED.FURNISHED,
  },
  {
    label: "Semi-Furnished",
    value: FURNISHED.SEMI,
  },
  {
    label: "Unfurnished",
    value: FURNISHED.UNFURNISHED,
  },
];

export const OCCUPANCY_OPTIONS: RadioOption[] = [
  { value: OCCUPANCY.SINGLE, label: "Single" },
  { value: OCCUPANCY.SHARED, label: "Shared" },
  { value: OCCUPANCY.ANY, label: "Any" },
];

export const AMENITIES = [
  {
    text: "TV",
    image: "/assets/amenities/tv.svg",
  },
  {
    text: "Wifi",
    image: "/assets/amenities/wifi.svg",
  },
  {
    text: "Kitchen",
    image: "/assets/amenities/kitchen.svg",
  },
  {
    text: "Parking",
    image: "/assets/amenities/parking.svg",
  },
  {
    text: "Power Backup",
    image: "/assets/amenities/powerbackup.svg",
  },
  {
    text: "Washing Machine",
    image: "/assets/amenities/washingmachine.png",
  },
  {
    text: "AC",
    image: "/assets/amenities/ac.png",
  },
  {
    text: "Bed",
    image: "/assets/amenities/bed.png",
  },
  {
    text: "Fridge",
    image: "/assets/amenities/fridge.png",
  },
];

export const preferences = [
  {
    text: "Night Owl",
    image: "/preferences/night-owl.svg",
  },
  {
    text: "Early bird",
    image: "/preferences/early-bird.svg",
  },
  {
    text: "Studious",
    image: "/preferences/study.svg",
  },
  {
    text: "Fitness Freak",
    image: "/preferences/fitness-freak.svg",
  },
  {
    text: "Sporty",
    image: "/preferences/sporty.svg",
  },
  {
    text: "Wanderer",
    image: "/preferences/wanderer.svg",
  },
  {
    text: "Party Lover",
    image: "/preferences/party-lover.svg",
  },
  {
    text: "Vegan",
    image: "/preferences/vegan.svg",
  },
  {
    text: "Non Alcoholic",
    image: "/preferences/non-alcoholic.svg",
  },
  {
    text: "Non Smoker",
    image: "/preferences/non-smoker.svg",
  },
  {
    text: "Music Lover",
    image: "/preferences/music-lover.svg",
  },
];

export const HIGHLIGHT_OPTIONS: MultiSelectOption[] = [
  // { value: "furnished", label: "Fully Furnished" },
  { value: "ac", label: "Air Conditioned" },
  { value: "balcony", label: "Balcony" },
  { value: "security", label: "24/7 Security" },
  { value: "powerBackup", label: "Power Backup" },
  { value: "wifi", label: "WiFi" },
  { value: "cleaning", label: "Cleaning" },
  { value: "food", label: "Food" },
];

export const HIGHLIGHTS = [
  "Attached Washroom",
  "Market Nearby",
  "Attached balcony",
  "Public Transport nearby",
  "Gated society",
  "No Restriction",
  "Newly built",
  "Separate washrooms",
  "Gym nearby",
  "Park nearby",
  "House helping",
];

export enum SUBSCRIPTION_TYPES {
  FREE = "Free",
  STANDARD = "Standard",
  PREMIUM = "Premium",
}

export enum SAVED_FORM_DATA {
  ADD_FLAT = "AddFlat",
  ADD_ROOM = "AddRoom",
}

export enum PROPERTY_STATUS {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  BLOCKED = "BLOCKED",
  RENTED = "RENTED",
}