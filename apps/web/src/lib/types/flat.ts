// TYPES
// src/lib/types/flat.ts
export interface FlatLocation {
    city: string;
    area: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
    address: string;
    zipCode: string;
  }
  
  export interface FlatDetails {
      title: string;
      description: string;
      location: string;
      roomType: string;
      rent: number;
      occupancy: string;
      highlights: string[];
      pgInterest: string;
      teamInterest: string;
      mobileVisible: string;
      amenities?: string[];
      roomCount?: number;
      bedroomCount?: number;
      bathroomCount?: number;
      size?: number;
      availableFrom?: Date;
  
  }
  
  export interface FlatFilter {
    minPrice?: number;
    maxPrice?: number;
    minBedrooms?: number;
    location?: string;
    amenities?: string[];
    availableFrom?: Date;
  }
  


  
  