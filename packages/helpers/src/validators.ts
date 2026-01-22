export const isValidPhoneNumber = (phoneNumber: string): boolean => {
    return /^[0-9]{10,15}$/.test(phoneNumber);
  };