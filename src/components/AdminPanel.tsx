import { useEffect, useState } from 'react';
import { X, Plus, Trash2, ShieldCheck, CalendarDays } from '@/components/icons';
import {
  deleteAppointmentBooking,
  deleteWorkshop,
  deleteWorkshopBooking,
  getAppointmentBookings,
  getPricing,
  getWorkshopBookings,
  getWorkshops,
  savePricing,
  saveWorkshop,
  uploadWorkshopPhoto,
  type Workshop,
  type WorkshopBooking,
  type AppointmentBooking,
} from '@/services/store';
import type { PriceGroup } from '@/config/pricing';
import { supabase } from '@/services/supabase';

type Props = { open: boolean; onClose: () => void };

const emptyWorkshop = (): Workshop => ({
  id: crypto.randomUUID(),
  title: '',
  photo: '',
  price: '',
  venue: '',
  mode: 'Offline',
  advantages: [],
  mapLink: '',
  description: '',
  timing: '',
});

export default function AdminPanel({ open, onClose }: Props) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<'workshops' | 'workshop-bookings' | 'appointment-bookings' | 'pricing'>('workshops');
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [workshopBookings, setWorkshopBookings] = useState<WorkshopBooking[]>([]);
  const [appointmentBookings, setAppointmentBookings] = useState<AppointmentBooking[]>([]);
  const [pricing, setPricing] = useState<PriceGroup[]>([]);
  const [draft, setDraft] = useState<Workshop>(emptyWorkshop);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [advantageText, setAdvantageText] = useState('');

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    let active = true;
    supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (sessionError) throw sessionError;
        if (active && data.session?.user.email?.toLowerCase() === 'keshav@gmail.com') {
          setLoggedIn(true);
        }
      })
      .catch((sessionError: unknown) => {
        console.error('Could not restore the admin session.', sessionError);
        if (active) setError('Could not verify the admin session. Please sign in again.');
      });
    return () => {
      active = false;
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open || !loggedIn) return;
    let active = true;
    Promise.all([getWorkshops(), getWorkshopBookings(), getAppointmentBookings(), getPricing()])
      .then(([nextWorkshops, nextWorkshopBookings, nextAppointmentBookings, nextPricing]) => {
        if (!active) return;
        setWorkshops(nextWorkshops);
        setWorkshopBookings(nextWorkshopBookings);
        setAppointmentBookings(nextAppointmentBookings);
        setPricing(nextPricing);
        setError('');
      })
      .catch((loadError: unknown) => {
        console.error('Could not load admin data.', loadError);
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load admin data.');
      });
    return () => { active = false; };
  }, [open, loggedIn]);

  if (!open) return null;

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        console.error('Admin sign-in failed.', authError);
        setError('Sign-in failed. Check your email and password.');
      } else if (data.user?.email?.toLowerCase() === 'keshav@gmail.com') {
        setLoggedIn(true);
        setError('');
      } else {
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) console.error('Could not end unauthorized admin session.', signOutError);
        setError('This account is not authorized for admin access.');
      }
    } catch (authError) {
      console.error('Admin sign-in could not be completed.', authError);
      setError('Sign-in could not be completed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const resetDraft = () => {
    setDraft(emptyWorkshop());
    setEditingId(null);
    setAdvantageText('');
  };

  const saveWorkshopForm = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.title.trim()) return;
    const advantages = advantageText
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
    const saved = { ...draft, advantages };
    setSaving(true);
    try {
      await saveWorkshop(saved);
      setWorkshops(await getWorkshops());
      resetDraft();
      setError('');
    } catch (saveError) {
      console.error('Could not save workshop.', saveError);
      setError(saveError instanceof Error ? saveError.message : 'Could not save workshop.');
    } finally {
      setSaving(false);
    }
  };

  const editWorkshop = (workshop: Workshop) => {
    setDraft(workshop);
    setEditingId(workshop.id);
    setAdvantageText(workshop.advantages.join('\n'));
  };

  const removeWorkshop = async (id: string) => {
    try {
      await deleteWorkshop(id);
      setWorkshops(await getWorkshops());
    } catch (deleteError) {
      console.error('Could not delete workshop.', deleteError);
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete workshop.');
    }
  };

  const photoSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const photo = await uploadWorkshopPhoto(file);
      setDraft((current) => ({ ...current, photo }));
      setError('');
    } catch (uploadError) {
      console.error('Could not upload workshop photo.', uploadError);
      setError(uploadError instanceof Error ? uploadError.message : 'Could not upload workshop photo.');
    } finally {
      setSaving(false);
    }
  };

  const saveAllPricing = async () => {
    setSaving(true);
    try {
      await savePricing(pricing);
      setError('');
    } catch (saveError) {
      console.error('Could not save pricing.', saveError);
      setError(saveError instanceof Error ? saveError.message : 'Could not save pricing.');
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        console.error('Could not sign out from admin.', signOutError);
        setError('Could not sign out. Please try again.');
        return;
      }
      setLoggedIn(false);
      setPassword('');
    } catch (signOutError) {
      console.error('Could not sign out from admin.', signOutError);
      setError('Could not sign out. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-espresso/90 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-ivory w-full max-w-6xl h-[100svh] sm:h-[92svh] overflow-hidden flex flex-col">
        <header className="shrink-0 px-5 sm:px-8 py-4 border-b border-espresso/10 flex items-center justify-between">
          <div>
            <p className="eyebrow">Private Area</p>
            <h2 className="font-display text-2xl">Admin Panel</h2>
          </div>
          <button onClick={onClose} className="p-2" aria-label="Close admin panel"><X size={22} /></button>
        </header>

        {!loggedIn ? (
          <form onSubmit={login} className="m-auto w-full max-w-sm px-6">
            <div className="text-center mb-8">
              <ShieldCheck className="mx-auto text-burgundy" size={34} />
              <h3 className="font-display text-3xl mt-4">Welcome back</h3>
            </div>
            <div className="space-y-4">
              <div><label className="form-label" htmlFor="admin-email">Email</label><input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="form-field" /></div>
              <div><label className="form-label" htmlFor="admin-password">Password</label><input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="form-field" /></div>
              {error && <p className="text-sm text-burgundy">{error}</p>}
              <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60">{saving ? 'Signing in…' : 'Sign In'}</button>
            </div>
          </form>
        ) : (
          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[220px_1fr]">
            <nav className="bg-espresso text-ivory p-4 md:p-6 flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
              {([
                ['workshops', 'Workshops'],
                ['workshop-bookings', 'Workshop Bookings'],
                ['appointment-bookings', 'Appointment Bookings'],
                ['pricing', 'Makeup Prices'],
              ] as const).map(([id, label]) => (
                <button key={id} onClick={() => setTab(id)} className={`shrink-0 text-left px-4 py-3 text-sm transition-colors ${tab === id ? 'bg-champagne text-espresso' : 'text-ivory/70 hover:bg-ivory/10'}`}>
                  {label}
                </button>
              ))}
              <button onClick={signOut} className="mt-auto text-left px-4 py-3 text-sm text-ivory/70 hover:bg-ivory/10">Sign Out</button>
            </nav>

            <main className="overflow-y-auto p-5 sm:p-8">
              {error && <p role="alert" className="mb-6 border border-burgundy/30 bg-burgundy/5 p-3 text-sm text-burgundy">{error}</p>}
              {tab === 'workshops' && (
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-8">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="font-display text-3xl">Published Workshops</h3>
                      <button onClick={resetDraft} className="btn-outline"><Plus size={14} /> New Workshop</button>
                    </div>
                    <div className="space-y-3">
                      {workshops.map((workshop) => (
                        <article key={workshop.id} className="border border-espresso/10 p-4 flex gap-4 items-center">
                          {workshop.photo && <img src={workshop.photo} alt="" className="w-20 h-20 object-cover" />}
                          <div className="min-w-0 flex-1">
                            <h4 className="font-display text-xl">{workshop.title}</h4>
                            <p className="text-xs text-taupe mt-1">{workshop.mode} · {workshop.price}</p>
                          </div>
                          <button onClick={() => editWorkshop(workshop)} className="btn-ghost">Edit</button>
                          <button onClick={() => removeWorkshop(workshop.id)} aria-label={`Delete ${workshop.title}`} className="p-2 text-burgundy"><Trash2 size={16} /></button>
                        </article>
                      ))}
                      {workshops.length === 0 && <p className="text-sm text-taupe py-10 text-center border border-espresso/10">No workshops added yet.</p>}
                    </div>
                  </div>

                  <form onSubmit={saveWorkshopForm} className="border border-espresso/10 p-5 h-fit space-y-4">
                    <h4 className="font-display text-2xl">{editingId ? 'Edit Workshop' : 'Add Workshop'}</h4>
                    <div><label className="form-label">Workshop Title *</label><input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required className="form-field" /></div>
                    <div><label className="form-label">Photo</label><input type="file" accept="image/*" onChange={photoSelected} className="form-field" />{draft.photo && <img src={draft.photo} alt="" className="mt-3 w-full h-36 object-cover" />}</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="form-label">Price</label><input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} placeholder="₹5,000" className="form-field" /></div>
                      <div><label className="form-label">Mode</label><select value={draft.mode} onChange={(e) => setDraft({ ...draft, mode: e.target.value as Workshop['mode'] })} className="form-field"><option>Offline</option><option>Online</option></select></div>
                    </div>
                    {draft.mode === 'Offline' && <div><label className="form-label">Venue</label><input value={draft.venue} onChange={(e) => setDraft({ ...draft, venue: e.target.value })} className="form-field" /></div>}
                    <div><label className="form-label">Timing</label><input value={draft.timing} onChange={(e) => setDraft({ ...draft, timing: e.target.value })} placeholder="10 Nov 2026, 10:00 AM – 4:00 PM" className="form-field" /></div>
                    {draft.mode === 'Offline' && <div><label className="form-label">Google Maps Link</label><input value={draft.mapLink} onChange={(e) => setDraft({ ...draft, mapLink: e.target.value })} className="form-field" /></div>}
                    <div><label className="form-label">Advantages — one per line</label><textarea value={advantageText} onChange={(e) => setAdvantageText(e.target.value)} rows={4} className="form-field" placeholder="Certificate&#10;Refreshments&#10;Take-home kit" /></div>
                    <div><label className="form-label">Description</label><textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={4} className="form-field" /></div>
                    <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60">{saving ? 'Saving…' : editingId ? 'Save Changes' : 'Publish Workshop'}</button>
                  </form>
                </div>
              )}

              {tab === 'workshop-bookings' && (
                <div>
                  <h3 className="font-display text-3xl mb-6">Workshop Bookings</h3>
                  <div className="space-y-3">
                    {workshopBookings.map((booking) => (
                      <article key={booking.id} className="border border-espresso/10 p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div><p className="eyebrow !text-[9px]">{booking.workshopTitle}</p><h4 className="font-display text-xl mt-1">{booking.name}</h4></div>
                          <button onClick={async () => {
                            try {
                              await deleteWorkshopBooking(booking.id);
                              setWorkshopBookings(await getWorkshopBookings());
                            } catch (deleteError) {
                              console.error('Could not delete workshop booking.', deleteError);
                              setError(deleteError instanceof Error ? deleteError.message : 'Could not delete booking.');
                            }
                          }} className="p-2 text-burgundy"><Trash2 size={16} /></button>
                        </div>
                        <dl className="grid sm:grid-cols-2 gap-2 mt-4 text-sm text-espresso/75"><div><strong>Mobile:</strong> {booking.mobile}</div><div><strong>Participants:</strong> {booking.participants}</div>{booking.email && <div><strong>Email:</strong> {booking.email}</div>}<div><strong>Received:</strong> {new Date(booking.createdAt).toLocaleString()}</div></dl>
                        {booking.message && <p className="mt-3 text-sm text-taupe">{booking.message}</p>}
                      </article>
                    ))}
                    {workshopBookings.length === 0 && <p className="text-sm text-taupe py-16 text-center border border-espresso/10">No workshop bookings yet.</p>}
                  </div>
                </div>
              )}

              {tab === 'appointment-bookings' && (
                <div>
                  <h3 className="font-display text-3xl mb-6">Appointment Enquiries</h3>
                  <div className="space-y-3">
                    {appointmentBookings.map((booking) => (
                      <article key={booking.id} className="border border-espresso/10 p-5">
                        <div className="flex items-start justify-between gap-4"><CalendarDays className="text-burgundy" size={20} /><button onClick={async () => {
                          try {
                            await deleteAppointmentBooking(booking.id);
                            setAppointmentBookings(await getAppointmentBookings());
                          } catch (deleteError) {
                            console.error('Could not delete appointment booking.', deleteError);
                            setError(deleteError instanceof Error ? deleteError.message : 'Could not delete appointment booking.');
                          }
                        }} className="p-2 text-burgundy"><Trash2 size={16} /></button></div>
                        <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-espresso/80">{booking.summary}</pre>
                        <p className="mt-4 text-xs text-taupe">Received {new Date(booking.createdAt).toLocaleString()}</p>
                      </article>
                    ))}
                    {appointmentBookings.length === 0 && <p className="text-sm text-taupe py-16 text-center border border-espresso/10">No appointment enquiries yet.</p>}
                  </div>
                </div>
              )}

              {tab === 'pricing' && (
                <div>
                  <div className="flex items-center justify-between mb-6"><h3 className="font-display text-3xl">Makeup Prices</h3><button onClick={saveAllPricing} disabled={saving} className="btn-primary disabled:opacity-60">{saving ? 'Saving…' : 'Save All Prices'}</button></div>
                  <div className="grid md:grid-cols-2 gap-5">
                    {pricing.map((group, groupIndex) => (
                      <article key={group.title} className="border border-espresso/10 p-5">
                        <input value={group.title} onChange={(e) => setPricing((all) => all.map((item, i) => i === groupIndex ? { ...item, title: e.target.value } : item))} className="font-display text-xl text-burgundy mb-4 w-full bg-transparent border-b border-champagne pb-2" />
                        <div className="space-y-3">
                          {group.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="grid grid-cols-[1fr_140px] gap-3 items-center">
                              <input value={option.label} onChange={(e) => setPricing((all) => all.map((item, i) => i === groupIndex ? { ...item, options: item.options.map((opt, j) => j === optionIndex ? { ...opt, label: e.target.value } : opt) } : item))} className="form-field !py-2" />
                              <input value={option.price} onChange={(e) => setPricing((all) => all.map((item, i) => i === groupIndex ? { ...item, options: item.options.map((opt, j) => j === optionIndex ? { ...opt, price: e.target.value } : opt) } : item))} className="form-field !py-2 text-right" />
                            </div>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
