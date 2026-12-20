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
      <ul className="mt-5 lg:mt-5.5 flex flex-col text-sm text-white/55">
        {BUSINESS.phones.map((phone) => (
          <li key={phone.e164}>
            <a href={`tel:${phone.e164}`} className="inline-block py-1 lg:py-0.5 hover:text-white transition-colors">📞 {phone.display}</a>
          </li>
        ))}
        <li>
          <a href={`mailto:${BUSINESS.email}`} className="inline-block py-1 lg:py-0.5 hover:text-white transition-colors break-words">✉️ {BUSINESS.email.split("@")[0]}<wbr />@{BUSINESS.email.split("@")[1]}</a>
        </li>
        {BUSINESS.instagram.map((profile) => (
          <li key={profile.handle}>
            <a href={profile.url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 lg:py-0.5 hover:text-white transition-colors">
              📷 {profile.handle}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
