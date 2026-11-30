import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Clock, X, MessageCircle } from '@/components/icons';
import { getWorkshops, saveWorkshopBooking, type Workshop } from '@/services/store';
import { whatsappLink } from '@/config/artist';

export default function WorkshopSection() {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [active, setActive] = useState<Workshop | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getWorkshops()
      .then((items) => { if (active) setWorkshops(items); })
      .catch((error: unknown) => {
        console.error('Could not load workshops.', error);
        if (active) setLoadError('Workshop details are temporarily unavailable.');
      });
    const refresh = () => {
      getWorkshops()
        .then((items) => setWorkshops(items))
        .catch((error: unknown) => console.error('Could not refresh workshops.', error));
    };
    window.addEventListener('kgm-workshops-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('kgm-workshops-updated', refresh);
    };
  }, []);

  const book = async (workshop: Workshop, event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') || '');
    const mobile = String(form.get('mobile') || '');
    const email = String(form.get('email') || '');
    const participants = String(form.get('participants') || '1');
    const message = String(form.get('message') || '');

    const text = [
      '*New Workshop Booking Enquiry*',
      '',
      `*Workshop:* ${workshop.title}`,
      `*Name:* ${name}`,
      `*Mobile:* ${mobile}`,
      email ? `*Email:* ${email}` : '',
      `*Participants:* ${participants}`,
      `*Mode:* ${workshop.mode}`,
      workshop.venue ? `*Venue:* ${workshop.venue}` : '',
      workshop.timing ? `*Timing:* ${workshop.timing}` : '',
      message ? `*Message:* ${message}` : '',
    ].filter(Boolean).join('\n');

    const url = whatsappLink(text);
    if (!url) {
      setBookingError('WhatsApp is not configured. Please contact the artist directly.');
      return;
    }
    setSaving(true);
    setBookingError('');
    try {
      await saveWorkshopBooking({
        workshopId: workshop.id,
        workshopTitle: workshop.title,
        name,
        mobile,
        email,
        participants,
        message,
      });
      window.location.href = url;
    } catch (error) {
      console.error('Could not save workshop booking.', error);
      setBookingError('We could not save your booking. Please try again.');
      setSaving(false);
    }
  };

  return (
    <section id="workshop" className="py-24 md:py-36 bg-white">
      <div className="max-w-editorial mx-auto px-5 sm:px-8">
        <header className="text-center mb-14">
          <p className="eyebrow mb-4">Learn The Artistry</p>
          <h2 className="display-headline text-5xl md:text-6xl">Makeup <span className="italic text-burgundy">Workshops</span></h2>
        </header>

        {loadError ? (
          <div role="alert" className="border border-espresso/10 bg-ivory p-10 text-center text-taupe">{loadError}</div>
        ) : workshops.length === 0 ? (
          <div className="border border-espresso/10 bg-ivory p-10 text-center text-taupe">
            Workshop details will be published here soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workshops.map((workshop) => (
              <article key={workshop.id} className="bg-ivory border border-espresso/10 overflow-hidden">
                {workshop.photo && (
                  <div className="aspect-[4/3] overflow-hidden">
                    <img src={workshop.photo} alt={workshop.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-6">
                  <p className="eyebrow !text-[9px]">{workshop.mode}</p>
                  <h3 className="font-display text-2xl mt-2">{workshop.title}</h3>
                  <p className="text-sm text-taupe mt-3 line-clamp-3">{workshop.description}</p>
                  <div className="mt-5 space-y-2 text-sm text-espresso/75">
                    {workshop.venue && <p className="flex items-center gap-2"><MapPin size={14} />{workshop.venue}</p>}
                    {workshop.timing && <p className="flex items-center gap-2"><Clock size={14} />{workshop.timing}</p>}
                    {workshop.mapLink && workshop.mode === 'Offline' && (
                      <a href={workshop.mapLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-burgundy hover:underline">
                        <MapPin size={14} /> View on Google Maps
                      </a>
                    )}
                  </div>
                  {workshop.advantages.length > 0 && (
                    <ul className="mt-4 space-y-1 text-xs text-taupe">
                      {workshop.advantages.map((advantage) => <li key={advantage}>• {advantage}</li>)}
                    </ul>
                  )}
                  <div className="mt-6 flex items-center justify-between border-t border-espresso/10 pt-5">
                    <strong className="font-display text-xl text-burgundy">{workshop.price}</strong>
                    <button onClick={() => { setActive(workshop); setSubmitted(false); }} className="btn-primary">
                      <CalendarDays size={14} /> Book
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {active && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-espresso/80 backdrop-blur-sm" onClick={() => setActive(null)} />
          <div className="relative bg-ivory max-w-xl w-full max-h-[90svh] overflow-y-auto p-6 sm:p-8">
            <button onClick={() => setActive(null)} className="absolute top-4 right-4 p-2" aria-label="Close"><X size={20} /></button>
            {submitted ? (
              <div className="text-center py-10">
                <MessageCircle className="mx-auto text-burgundy" size={32} />
                <h3 className="font-display text-3xl mt-5">Booking Enquiry Ready</h3>
                <p className="text-sm text-taupe mt-3">Your workshop details have been prepared and sent to WhatsApp.</p>
                <button onClick={() => setActive(null)} className="btn-primary mt-6">Close</button>
              </div>
            ) : (
              <form onSubmit={(event) => book(active, event)} className="space-y-4">
                <div>
                  <p className="eyebrow">{active.mode} Workshop</p>
                  <h3 className="font-display text-3xl mt-2">{active.title}</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="form-label">Full Name *</label><input name="name" required className="form-field" /></div>
                  <div><label className="form-label">Mobile Number *</label><input name="mobile" required type="tel" className="form-field" /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="form-label">Email</label><input name="email" type="email" className="form-field" /></div>
                  <div><label className="form-label">Participants</label><input name="participants" type="number" min="1" defaultValue="1" className="form-field" /></div>
                </div>
                <div><label className="form-label">Message</label><textarea name="message" rows={3} className="form-field" /></div>
                <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60">
                  <MessageCircle size={14} /> {saving ? 'Saving booking…' : 'Continue in WhatsApp'}
                </button>
                {bookingError && <p role="alert" className="text-sm text-burgundy">{bookingError}</p>}
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
