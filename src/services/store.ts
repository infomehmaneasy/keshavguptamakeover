import { pricingGroups, type PriceGroup } from '@/config/pricing';
import { supabase } from '@/services/supabase';

export type Workshop = {
  id: string;
  title: string;
  photo: string;
  price: string;
  venue: string;
  mode: 'Offline' | 'Online';
  advantages: string[];
  mapLink: string;
  description: string;
  timing: string;
};

export type WorkshopBooking = {
  id: string;
  workshopTitle: string;
  name: string;
  mobile: string;
  email: string;
  participants: string;
  message: string;
  createdAt: string;
};

export type AppointmentBooking = {
  id: string;
  summary: string;
  createdAt: string;
};

function raiseIfError(error: { message: string; code?: string } | null) {
  if (!error) return;
  if (error.code === 'PGRST205' || error.code === '42P01') {
    throw new Error('Supabase database is not initialized. Run supabase/schema.sql in the Supabase SQL Editor.');
  }
  if (error.code === 'PGRST116') {
    throw new Error('Supabase settings are missing. Run supabase/schema.sql again to initialize them.');
  }
  throw new Error(error.message);
}

export async function getPricing(): Promise<PriceGroup[]> {
  const { data, error } = await supabase
    .from('makeover_settings')
    .select('pricing')
    .eq('id', true)
    .single();
  raiseIfError(error);
  return (data?.pricing as PriceGroup[] | undefined) ?? pricingGroups;
}

export async function savePricing(groups: PriceGroup[]) {
  const { data, error } = await supabase
    .from('makeover_settings')
    .update({ pricing: groups, updated_at: new Date().toISOString() })
    .eq('id', true)
    .select('id')
    .maybeSingle();
  raiseIfError(error);
  if (!data) throw new Error('Pricing settings are missing. Run supabase/schema.sql again to initialize them.');
  window.dispatchEvent(new Event('kgm-pricing-updated'));
}

export async function getWorkshops(): Promise<Workshop[]> {
  const { data, error } = await supabase
    .from('workshops')
    .select('id,title,photo_url,price,venue,mode,advantages,map_link,description,timing')
    .eq('published', true)
    .order('created_at', { ascending: false });
  raiseIfError(error);
  return (data ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    photo: item.photo_url,
    price: item.price,
    venue: item.venue,
    mode: item.mode as Workshop['mode'],
    advantages: item.advantages,
    mapLink: item.map_link,
    description: item.description,
    timing: item.timing,
  }));
}

export async function saveWorkshop(workshop: Workshop) {
  const { error } = await supabase.from('workshops').upsert({
    id: workshop.id,
    title: workshop.title,
    photo_url: workshop.photo,
    price: workshop.price,
    venue: workshop.venue,
    mode: workshop.mode,
    advantages: workshop.advantages,
    map_link: workshop.mapLink,
    description: workshop.description,
    timing: workshop.timing,
    published: true,
  });
  raiseIfError(error);
  window.dispatchEvent(new Event('kgm-workshops-updated'));
}

export async function deleteWorkshop(id: string) {
  const { error } = await supabase.from('workshops').delete().eq('id', id);
  raiseIfError(error);
  window.dispatchEvent(new Event('kgm-workshops-updated'));
}

export async function uploadWorkshopPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
    throw new Error('Choose a JPG, PNG, or WEBP image under 5 MB.');
  }
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from('workshop-images').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  raiseIfError(error);
  const { data } = supabase.storage.from('workshop-images').getPublicUrl(path);
  return data.publicUrl;
}

export async function getWorkshopBookings(): Promise<WorkshopBooking[]> {
  const { data, error } = await supabase
    .from('workshop_bookings')
    .select('id,workshop_title,name,mobile,email,participants,message,created_at')
    .order('created_at', { ascending: false });
  raiseIfError(error);
  return (data ?? []).map((item) => ({
    id: item.id,
    workshopTitle: item.workshop_title,
    name: item.name,
    mobile: item.mobile,
    email: item.email,
    participants: String(item.participants),
    message: item.message,
    createdAt: item.created_at,
  }));
}

export async function saveWorkshopBooking(booking: {
  workshopId: string;
  workshopTitle: string;
  name: string;
  mobile: string;
  email: string;
  participants: string;
  message: string;
}) {
  const { error } = await supabase.from('workshop_bookings').insert({
    workshop_id: booking.workshopId,
    workshop_title: booking.workshopTitle,
    name: booking.name,
    mobile: booking.mobile,
    email: booking.email,
    participants: Number(booking.participants),
    message: booking.message,
  });
  raiseIfError(error);
  window.dispatchEvent(new Event('kgm-workshop-bookings-updated'));
}

export async function deleteWorkshopBooking(id: string) {
  const { error } = await supabase.from('workshop_bookings').delete().eq('id', id);
  raiseIfError(error);
  window.dispatchEvent(new Event('kgm-workshop-bookings-updated'));
}

export async function getAppointmentBookings(): Promise<AppointmentBooking[]> {
  const { data, error } = await supabase
    .from('appointment_bookings')
    .select('id,summary,created_at')
    .order('created_at', { ascending: false });
  raiseIfError(error);
  return (data ?? []).map((item) => ({
    id: item.id,
    summary: item.summary,
    createdAt: item.created_at,
  }));
}

export async function saveAppointmentBooking(summary: string) {
  const { error } = await supabase.from('appointment_bookings').insert({ summary });
  raiseIfError(error);
  window.dispatchEvent(new Event('kgm-appointment-bookings-updated'));
}

export async function deleteAppointmentBooking(id: string) {
  const { error } = await supabase.from('appointment_bookings').delete().eq('id', id);
  raiseIfError(error);
  window.dispatchEvent(new Event('kgm-appointment-bookings-updated'));
}
