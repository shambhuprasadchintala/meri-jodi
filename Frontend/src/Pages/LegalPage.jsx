import { useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { Shield, FileText, Scale, Mail, Phone, MapPin, ArrowLeft } from "lucide-react"
import Navbar from "../Components/Navbar"
import Footer from "../Components/Footer"
import { LEGAL_DOCUMENTS, LEGAL_CONTACT } from "../utils/legalContent"

const TAB_ROUTES = [
  { id: "terms", label: "Terms of Use", path: "/terms", icon: FileText },
  { id: "privacy", label: "Privacy Policy", path: "/privacy", icon: Shield },
  { id: "grievance", label: "Grievance Redressal", path: "/grievance", icon: Scale },
]

const DEFAULT_TITLE = "Best Telugu Matrimony Site | Matrimonial Portal for Padmashali"

export default function LegalPage({ docKey = "terms" }) {
  const navigate = useNavigate()
  const doc = LEGAL_DOCUMENTS[docKey] || LEGAL_DOCUMENTS.terms

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
    document.title = `${doc.title} | MeriJodi`
    return () => {
      document.title = DEFAULT_TITLE
    }
  }, [doc.title, docKey])

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F9] font-sans">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#842029] hover:underline cursor-pointer"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div className="flex flex-wrap gap-2">
            {TAB_ROUTES.map(({ id, label, path, icon: Icon }) => {
              const active = doc.id === id
              return (
                <Link
                  key={id}
                  to={path}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all border ${
                    active
                      ? "bg-[#842029] text-white border-[#842029] shadow-xs"
                      : "bg-white text-gray-700 border-gray-200 hover:border-[#842029] hover:text-[#842029]"
                  }`}
                >
                  <Icon size={14} />
                  {label}
                </Link>
              )
            })}
          </div>
        </div>

        <article className="bg-white rounded-3xl border border-rose-100 shadow-xs overflow-hidden">
          <header className="bg-gradient-to-r from-[#640515] to-[#842029] text-white px-6 sm:px-10 py-8 sm:py-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-200 mb-2">
              {LEGAL_CONTACT.brand} &bull; {LEGAL_CONTACT.company}
            </p>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold">{doc.title}</h1>
            <p className="mt-2 text-xs sm:text-sm text-rose-100/95 leading-relaxed max-w-3xl">
              {doc.subtitle}
            </p>
            <div className="mt-4 inline-block px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-[11px] sm:text-xs font-medium text-white">
              {doc.metaLine}
            </div>
          </header>

          <div className="p-6 sm:p-10 space-y-8">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFF4F6] border border-rose-200/80 text-xs sm:text-sm text-[#640515] leading-relaxed font-medium">
              {doc.notice}
            </div>

            {doc.sections.map((section, idx) => (
              <section key={idx} className="space-y-3 border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                <h2 className="text-lg sm:text-xl font-serif font-bold text-[#640515]">
                  {section.heading}
                </h2>

                {section.paragraphs?.map((p, pIdx) => (
                  <p key={pIdx} className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                    {p}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-gray-700 leading-relaxed">
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}

                {section.subsections?.map((sub, sIdx) => (
                  <div key={sIdx} className="pt-2 pl-0 sm:pl-3 space-y-2">
                    <h3 className="text-sm sm:text-base font-bold text-gray-900">
                      {sub.title}
                    </h3>
                    {sub.paragraphs?.map((sp, spIdx) => (
                      <p key={spIdx} className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                        {sp}
                      </p>
                    ))}
                    {sub.bullets && (
                      <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-gray-700 leading-relaxed">
                        {sub.bullets.map((sb, sbIdx) => (
                          <li key={sbIdx}>{sb}</li>
                        ))}
                      </ul>
                    )}
                    {sub.note && (
                      <p className="text-xs sm:text-sm text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100 leading-relaxed">
                        {sub.note}
                      </p>
                    )}
                  </div>
                ))}

                {section.table && (
                  <div className="overflow-x-auto rounded-2xl border border-gray-200 mt-3">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead className="bg-[#FFF4F6] text-[#640515]">
                        <tr>
                          {section.table.headers.map((head) => (
                            <th key={head} className="px-4 py-3 font-bold border-b border-rose-100">
                              {head}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-gray-50/70">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 text-gray-700 ${cIdx === 0 ? "font-semibold text-gray-900" : ""}`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.contactCard && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF8F5] p-5 rounded-2xl border border-rose-100 mt-3">
                    {section.contactCard.map((row, cIdx) => (
                      <div key={cIdx} className="text-xs sm:text-sm">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                          {row.label}
                        </span>
                        {row.href ? (
                          <a href={row.href} className="font-semibold text-[#842029] hover:underline break-all">
                            {row.value}
                          </a>
                        ) : (
                          <span className="font-medium text-gray-800">{row.value}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {section.closingNote && (
                  <p className="text-xs sm:text-sm text-gray-700 bg-gray-50 p-3.5 rounded-xl border border-gray-100 leading-relaxed">
                    {section.closingNote}
                  </p>
                )}
              </section>
            ))}

            {/* Quick Compliance Footer Card */}
            <div className="rounded-2xl bg-[#FFF8F9] border border-rose-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <p className="font-bold text-[#640515] flex items-center gap-1.5">
                  <MapPin size={14} /> {LEGAL_CONTACT.registeredOfficeTerms} &bull; Jurisdiction: {LEGAL_CONTACT.jurisdiction}
                </p>
                <p className="text-gray-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <a href={`mailto:${LEGAL_CONTACT.grievanceEmail}`} className="inline-flex items-center gap-1 text-[#842029] hover:underline">
                    <Mail size={13} /> {LEGAL_CONTACT.grievanceEmail}
                  </a>
                  <a href={LEGAL_CONTACT.legalPhoneHref} className="inline-flex items-center gap-1 text-[#842029] hover:underline">
                    <Phone size={13} /> {LEGAL_CONTACT.legalPhoneDisplay}
                  </a>
                </p>
              </div>
              <Link
                to="/grievance"
                className="px-4 py-2 rounded-full bg-[#842029] text-white font-semibold text-xs text-center hover:bg-[#6b1b27] transition-colors shrink-0"
              >
                File a Grievance
              </Link>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  )
}
