import { ShieldCheck, HeartHandshake, Compass } from "lucide-react"

const AboutUs = () => {
  return (
    <section
      id="about"
      className="w-full py-16 sm:py-20 bg-[#FFF8F9] border-y border-rose-100/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <span className="inline-block px-3.5 py-1 rounded-full bg-rose-100/80 text-[#842029] text-xs font-bold uppercase tracking-wider mb-3">
            About Us
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#640515] leading-tight">
            Trusted Matrimonial Portal for Telugu &amp; Padmashali Alliances
          </h2>
          <p className="mt-5 text-sm sm:text-base text-gray-700 leading-relaxed">
            Welcome to Best Telugu Matrimony Site - Merijodi.com, searching a long-term life
            partner is one of the most important journeys. We understand that the journey to
            finding Brides and Grooms a compatible match can be challenging, and that&apos;s why
            we&apos;ve created a trusted matrimonial portal for Padmashali that simplifies the
            process, making it enjoyable and efficient.
          </p>
          <p className="mt-4 text-sm sm:text-base text-gray-700 leading-relaxed">
            At Merijodi.com, we believe that love and companionship are essential aspects of a
            fulfilling life. Our matrimony platform offers a user-friendly interface and advanced
            search features that empower you to tailor your search according to your preferences. We
            take pride in our extensive database of genuine profiles. We prioritize authenticity and
            ensure that all profiles undergo a verification process, that are verified before goes
            live on our website, a safe and secure environment for your search.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
          <div className="bg-white rounded-3xl p-7 sm:p-8 border border-rose-100 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0F2] text-[#842029] flex items-center justify-center mb-4">
              <HeartHandshake size={24} />
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#640515] mb-3">
              Our Mission
            </h3>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Is to connect individuals who are seeking meaningful relationships, lifelong
              commitments, and blissful unions. Whether you&apos;re looking for a life partner, a
              soulmate, to share your joys and sorrows with, we&apos;re here to assist you every
              step of the way.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-7 sm:p-8 border border-rose-100 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0F2] text-[#842029] flex items-center justify-center mb-4">
              <Compass size={24} />
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#640515] mb-3">
              Our Vision
            </h3>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              To connect all community people while using MeriJodi.com to assist everyone in finding
              their dream life partner in Nearby Localities.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200/70">
              <ShieldCheck size={14} /> 100% Manual Profile Verification
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutUs
