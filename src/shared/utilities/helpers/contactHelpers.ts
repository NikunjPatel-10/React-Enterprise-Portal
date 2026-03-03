/**
 * Helper functions for working with contact information
 */

/**
 * Checks if a contact is the primary contact
 * @param contact The contact object to check
 * @returns True if the contact is primary, false otherwise
 */
export const isPrimaryContact = (contact: any): boolean => {
  return contact?.contactType === "Primary";
};

export const isPrimaryAddress = (contact: any): boolean => {
  return contact?.contactType === "Primary";
};


/**
 * Finds the primary contact in a repeatableContactSection array
 * @param contacts The array of contacts to search
 * @returns The primary contact if found, otherwise the first contact in the array or undefined
 */
export const findPrimaryContact = (contacts: any[]): any => {
  if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
    return undefined;
  }
  
  // Find the primary contact or default to the first contact
  return contacts.find(contact => isPrimaryContact(contact)) || contacts[0];
};


export const findPrimaryAddress = (address: any[]): any => {
  if (!address || !Array.isArray(address) || address.length === 0) {
    return undefined;
  }

  // Find the primary contact or default to the first contact
  return address.find(address => isPrimaryAddress(address)) || address[0];
};

/**
 * Example usage with the JSON structure from the issue description:
 * 
 * const contactInfoSection = {
 *   "repeatableContactSection": [
 *     {
 *       "department": "",
 *       "contactType": "Primary",
 *       "phoneNumber": "9898989898",
 *       "emailAddress": "j@gmail.com",
 *       "contactPersonName": "ytryrr"
 *     }
 *   ]
 * };
 * 
 * // Check if the first contact is primary
 * const isFirstContactPrimary = isPrimaryContact(contactInfoSection.repeatableContactSection[0]);
 * console.log(isFirstContactPrimary); // true
 * 
 * // Find the primary contact in the array
 * const primaryContact = findPrimaryContact(contactInfoSection.repeatableContactSection);
 * console.log(primaryContact); // { department: "", contactType: "Primary", ... }
 */