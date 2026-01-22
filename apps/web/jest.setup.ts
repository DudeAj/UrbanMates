import "@testing-library/jest-dom";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock Next.js app router
jest.mock("next/navigation", () => {
  return {
    __esModule: true,
    useRouter: () => ({
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
    }),
    usePathname: () => "/",
    useSearchParams: () => new URLSearchParams(),
  };
});

jest.mock("use-places-autocomplete", () => {
  return {
    __esModule: true,
    default: jest.fn(() => ({
      ready: true,
      value: "",
      suggestions: { status: "OK", data: [] },
      setValue: jest.fn(),
      clearSuggestions: jest.fn(),
    })),
    getGeocode: jest.fn(),
    getLatLng: jest.fn(),
  };
});
