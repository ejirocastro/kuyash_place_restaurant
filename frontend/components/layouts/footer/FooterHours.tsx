import { BUSINESS } from "@/lib/data/business";

export default function FooterHours() {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] mb-5 text-red-light">
        Opening Hours
      </p>
      <ul className="flex flex-col gap-3 text-sm text-white/55">
        <li className="flex justify-between gap-4">
          <span>Mon – Fri</span>
          <span className="text-white">09:00 – 22:00</span>
        </li>
        <li className="flex justify-between gap-4">
          <span>Saturday</span>
          <span className="text-white">09:00 – 23:00</span>
        </li>
        <li className="flex justify-between gap-4">
          <span>Sunday</span>
          <span className="text-white">10:00 – 20:00</span>
        </li>
      </ul>
      <ul className="mt-6 flex flex-col gap-1 text-sm text-white/55">
        {BUSINESS.phones.map((phone) => (
          <li key={phone.e164}>
            <a href={`tel:${phone.e164}`} className="hover:text-white transition-colors">📞 {phone.display}</a>
          </li>
        ))}
        <li>
          <a href={`mailto:${BUSINESS.email}`} className="hover:text-white transition-colors break-all">✉️ {BUSINESS.email}</a>
        </li>
        {BUSINESS.instagram.map((profile) => (
          <li key={profile.handle}>
            <a href={profile.url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              📷 {profile.handle}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
