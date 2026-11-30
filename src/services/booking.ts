import { contact } from '@/config/artist';
import { bookingSettings } from '@/config/content';
import { saveAppointmentBooking } from '@/services/store';

export type BookingData = {
  fullName: string;
  mobile: string;
  email: string;
  serviceId: string;
  serviceLabel: string;
  eventType: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  city: string;
  peopleCount: string;
  makeupStyle: string;
  additional: string;
  budget: string;
  weddingTime: string;
  needsTravel: boolean;
  contactPreference: 'WhatsApp' | 'Phone Call';
};

export const emptyBooking: BookingData = {
  fullName: '',
  mobile: '',
  email: '',
  serviceId: '',
  serviceLabel: '',
  eventType: '',
  eventDate: '',
  eventTime: '',
  venue: '',
  city: '',
  peopleCount: '1',
  makeupStyle: '',
  additional: '',
  budget: '',
  weddingTime: '',
  needsTravel: false,
  contactPreference: 'WhatsApp',
};

export type BookingResult =
  | { ok: true; demo: boolean; whatsappUrl?: string }
  | { ok: false; error: string };

// Build a human-readable summary used for the review screen and WhatsApp message.
export function bookingSummary(d: BookingData): string {
  const lines = [
    `*New Appointment Enquiry*`,
    ``,
    `*Name:* ${d.fullName}`,
    `*Mobile:* ${d.mobile}`,
    d.email ? `*Email:* ${d.email}` : '',
    `*Service:* ${d.serviceLabel}`,
    `*Event Type:* ${d.eventType}`,
    `*Date:* ${d.eventDate}`,
    d.eventTime ? `*Time:* ${d.eventTime}` : '',
    d.venue ? `*Venue:* ${d.venue}` : '',
    d.city ? `*City:* ${d.city}` : '',
    `*People:* ${d.peopleCount}`,
    d.makeupStyle ? `*Style:* ${d.makeupStyle}` : '',
    d.budget ? `*Budget:* ${d.budget}` : '',
  ];
  if (d.eventType === 'Wedding') {
    if (d.weddingTime) lines.push(`*Ceremony Time:* ${d.weddingTime}`);
    lines.push(`*Artist Travel Needed:* ${d.needsTravel ? 'Yes' : 'No'}`);
  }
  if (d.additional) lines.push(``, `*Additional:* ${d.additional}`);
  lines.push(``, `*Preferred Contact:* ${d.contactPreference}`);
  return lines.filter(Boolean).join('\n');
}

export function whatsappUrl(d: BookingData): string {
  if (!contact.whatsapp) {
    throw new Error('WhatsApp is not configured.');
  }
  const base = `https://api.whatsapp.com/send?phone=${contact.whatsapp}`;
  return `${base}&text=${encodeURIComponent(bookingSummary(d))}`;
}

// Service layer — swap this for a real backend call without touching the UI.
export async function submitBooking(d: BookingData): Promise<BookingResult> {
  if (!contact.whatsapp) {
    return { ok: false, error: 'WhatsApp is not configured. Please contact us directly.' };
  }
  try {
    await saveAppointmentBooking(bookingSummary(d));
    return { ok: true, demo: false, whatsappUrl: whatsappUrl(d) };
  } catch (error) {
    console.error('Could not save appointment enquiry.', error);
    return { ok: false, error: 'We could not save the enquiry. Please try again.' };
  }
}
