// Types
export type RadioOption = {
  value: string;
  label: string;
};

export interface IFilters {
  page: number;
  limit: number;
  city?: string;
  gender?: string;
  roomType?: string;
  furnished?: string;
  minRent?: number;
  maxRent?: number;
}

export type MultiSelectOption = RadioOption;
