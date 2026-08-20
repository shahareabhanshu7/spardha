import { getGoogleAccessToken } from './googleAuth';
import { GoogleContact } from '../types';

const PEOPLE_API_BASE = 'https://people.googleapis.com/v1';

/**
 * Fetch contacts from Google People API
 */
export const fetchGoogleContacts = async (
  pageSize: number = 100
): Promise<{ success: boolean; contacts?: GoogleContact[]; error?: string }> => {
  const token = getGoogleAccessToken();
  if (!token) {
    return {
      success: false,
      error: 'Google Account not connected. Please connect your Google account first.',
    };
  }

  try {
    const query = new URLSearchParams({
      pageSize: pageSize.toString(),
      personFields: 'names,emailAddresses,phoneNumbers,photos,organizations',
      sortOrder: 'FIRST_NAME_ASCENDING',
    });

    const res = await fetch(`${PEOPLE_API_BASE}/people/me/connections?${query.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Failed to fetch Google contacts (${res.status})`);
    }

    const data = await res.json();
    const connections: any[] = data.connections || [];

    const formattedContacts: GoogleContact[] = connections
      .map((person) => {
        const name = person.names?.[0]?.displayName || person.names?.[0]?.givenName || 'Unnamed Contact';
        const email = person.emailAddresses?.[0]?.value;
        const phone = person.phoneNumbers?.[0]?.value;
        const organization = person.organizations?.[0]?.name;
        const photoUrl = person.photos?.[0]?.url;

        return {
          resourceName: person.resourceName,
          etag: person.etag,
          name,
          email,
          phone,
          organization,
          photoUrl,
        };
      })
      .filter((c) => c.name || c.email || c.phone);

    return {
      success: true,
      contacts: formattedContacts,
    };
  } catch (err: any) {
    console.error('Error fetching Google Contacts:', err);
    return {
      success: false,
      error: err.message || 'Failed to fetch contacts from Google',
    };
  }
};

/**
 * Create a new contact in Google Contacts
 */
export const createGoogleContact = async (contact: {
  name: string;
  email?: string;
  phone?: string;
  organization?: string;
}): Promise<{ success: boolean; data?: GoogleContact; error?: string }> => {
  const token = getGoogleAccessToken();
  if (!token) {
    return { success: false, error: 'Google Account not connected.' };
  }

  const nameParts = contact.name.trim().split(' ');
  const givenName = nameParts[0] || '';
  const familyName = nameParts.slice(1).join(' ') || '';

  const personPayload: any = {
    names: [
      {
        givenName,
        familyName,
        displayName: contact.name,
      },
    ],
  };

  if (contact.email) {
    personPayload.emailAddresses = [{ value: contact.email, type: 'work' }];
  }

  if (contact.phone) {
    personPayload.phoneNumbers = [{ value: contact.phone, type: 'mobile' }];
  }

  if (contact.organization) {
    personPayload.organizations = [{ name: contact.organization, title: 'Athlete / Sports Partner' }];
  }

  try {
    const res = await fetch(`${PEOPLE_API_BASE}/people:createContact`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(personPayload),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Failed to create contact (${res.status})`);
    }

    const data = await res.json();
    return {
      success: true,
      data: {
        resourceName: data.resourceName,
        etag: data.etag,
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        organization: contact.organization,
      },
    };
  } catch (err: any) {
    console.error('Error creating Google contact:', err);
    return {
      success: false,
      error: err.message || 'Failed to save contact to Google',
    };
  }
};
