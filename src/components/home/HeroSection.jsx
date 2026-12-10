import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiCalendar, FiClock, FiActivity, FiPhoneCall,
  FiShield, FiHeart, FiPlusCircle, FiUsers,
  FiArrowRight, FiAward, FiBriefcase,
} from 'react-icons/fi'
import { FaUserMd, FaHeartbeat, FaStethoscope, FaAward } from 'react-icons/fa'
import { siteData } from '../../data/siteData'
import { useDoctors } from '../../hooks/useDoctors'
import { useCategories } from '../../hooks/useCategories'

const HERO_CIRCLES = [
  { icon: FiActivity, label: 'Urology & Stone Care', to: '/services/urology' },
  { icon: FiPlusCircle, label: 'Surgical Services', to: '/surgical-services' },
  { icon: FaStethoscope, label: 'Hospital Departments', to: '/hospital-departments' },
  { icon: FaUserMd, label: '9+ Expert Doctors', to: '/doctors' },
]

const FACILITY_BAR = [
  { icon: FiActivity, title: 'Modern Operation Theatres' },
  { icon: FiHeart, title: 'ICU & Critical Care' },
  { icon: FiShield, title: 'Advanced Diagnostics' },
  { icon: FiClock, title: '24/7 Emergency Care' },
  { icon: FiUsers, title: 'Experienced & Caring Team' },
]

const BOTTOM_STATS = [
  { value: '30+', label: 'Years of Experience', icon: FaAward },
  { value: '5,000+', label: 'Happy Patients', icon: FaHeartbeat },
  { value: '9+', label: 'Specialist Doctors', icon: FaUserMd },
  { value: '24 Hours', label: 'OPD & Emergency', icon: FiClock },
  { value: 'Trusted', label: 'Care in Patna', icon: FiShield },
]

const PRIORITY_SLUGS = [
  'urology',
  'laparoscopy',
  'cardiology',
  'neurosurgery',
  'orthopaedics',
  'obstetrics-gynaecology',
]

export default function HeroSection() {
  const cleanPhone = siteData.contact.phone.replace(/\s+/g, '')
  const { doctors } = useDoctors()
  const { categories, loading: catsLoading } = useCategories()

  const expertDoc = useMemo(
    () =>
      doctors.find(
        (d) =>
          d.slug === 'dr-m-k-sinha' ||
          d.name?.toLowerCase().includes('m. k. sinha') ||
          d.name?.toLowerCase().includes('m.k. sinha')
      ) || doctors[0],
    [doctors]
  )

  const otherDoctors = useMemo(
    () => doctors.filter((d) => d.id !== expertDoc?.id).slice(0, 4),
    [doctors, expertDoc]
  )

  const keySpecialties = useMemo(() => {
    const clinical = categories.filter(
      (c) => c.category === 'Surgical Services' || c.category === 'Hospital Departments'
    )
    const sorted = [...clinical].sort((a, b) => {
      const idxA = PRIORITY_SLUGS.indexOf(a.slug || a.id)
      const idxB = PRIORITY_SLUGS.indexOf(b.slug || b.id)
      if (idxA !== -1 && idxB !== -1) return idxA - idxB
      if (idxA !== -1) return -1
      if (idxB !== -1) return 1
      return (a.order ?? 999) - (b.order ?? 999)
    })
    return sorted.slice(0, 6)
  }, [categories])

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-medical-ice via-white to-medical-surface">
      {/* ── Top Split Hero ── */}
      <div className="relative">
        {/* Full Hero Background Image on Desktop */}
        <div className="hidden lg:block absolute inset-0 overflow-hidden pointer-events-none">
          <img
            src="/nova-max-hero-bg.webp"
            alt="Nova Max Hospital — Digha, Patna"
            fetchPriority="high"
            className="w-full h-full object-cover object-right"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(231,242,255,0.96) 0%, rgba(231,242,255,0.88) 42%, rgba(231,242,255,0.25) 68%, rgba(255,255,255,0.0) 100%)',
            }}
          />
        </div>

        <div className="container-max px-4 md:px-8 pt-10 pb-20 lg:py-16 relative z-10">
          <div className="lg:w-[54%]">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Pill Badge */}
              <div className="inline-flex items-center gap-2 bg-white/90 border border-primary-100 text-navy-800 text-xs font-heading font-bold px-3.5 py-1.5 rounded-full shadow-sm mb-5">
                <span className="w-4 h-4 rounded-full bg-primary-600 text-white flex items-center justify-center text-[11px] font-black">+</span>
                Patna&apos;s 24-Hour Multi-Speciality Hospital
              </div>

              {/* Main Headline — Urology First */}
              <h1 className="font-heading font-extrabold text-3xl sm:text-5xl lg:text-[3.2rem] leading-[1.12] text-navy-800 mb-4">
                Expert <span className="text-primary-600">Urology</span>, Laparoscopy &amp; Multi-Speciality Care
              </h1>

              <p className="text-gray-600 text-base md:text-lg leading-relaxed max-w-xl mb-2">
                Led by Urology &amp; Surgical Care, with 24-hour specialists across Cardiology, Neurosurgery, Orthopaedics, Obstetrics &amp; Gynaecology, Paediatrics, Dermatology &amp; General Medicine.
              </p>
              <p className="font-hindi text-navy-700 text-sm font-medium mb-7">
                24 घंटे पथरी, प्रोस्टेट, हर्निया, हृदय, मस्तिष्क एवं रीढ़, हड्डी, प्रसूति, बाल रोग एवं जनरल सर्जरी सेवा — दीघा, पटना
              </p>

              {/* 4 Circular Specialty Icons */}
              <div className="grid grid-cols-4 gap-3 sm:gap-5 max-w-lg mb-8">
                {HERO_CIRCLES.map(({ icon: Icon, label, to }) => (
                  <Link key={label} to={to} className="group flex flex-col items-center text-center gap-2">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-card border border-primary-100 flex items-center justify-center text-primary-600 group-hover:bg-navy-800 group-hover:text-white group-hover:-translate-y-0.5 transition-all duration-200">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-heading font-semibold text-navy-800 leading-tight group-hover:text-primary-600">
                      {label}
                    </span>
                  </Link>
                ))}
              </div>

              {/* 2 Primary CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to="/book-appointment"
                  className="inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-primary-600 text-white font-heading font-bold text-sm px-6 py-3.5 rounded-xl shadow-btn transition-all hover:-translate-y-0.5"
                >
                  <FiCalendar className="w-4 h-4" />
                  Book Appointment
                  <FiArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-medical-ice text-navy-800 border-2 border-navy-800 font-heading font-bold text-sm px-6 py-3.5 rounded-xl transition-all hover:-translate-y-0.5"
                >
                  <FiPhoneCall className="w-4 h-4 text-primary-600" />
                  Call: {siteData.contact.phone}
                </a>
              </div>

              {/* Mobile Building Image */}
              <div className="mt-8 lg:hidden rounded-2xl overflow-hidden shadow-card-hover border-2 border-white">
                <img
                  src="/nova-max-hospital-dusk.webp"
                  alt="Nova Max Hospital Building — Digha, Patna"
                  className="w-full h-56 sm:h-72 object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ── Floating White 5-Item Facility Strip ── */}
      <div className="container-max px-4 md:px-8 relative z-20 -mt-10">
        <div className="bg-white rounded-2xl shadow-card-hover border border-primary-100/80 px-5 py-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {FACILITY_BAR.map(({ icon: Icon, title }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-medical-ice text-navy-800 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-primary-600" />
              </div>
              <span className="font-heading font-semibold text-navy-800 text-xs sm:text-sm leading-snug">
                {title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Our Expert (Dr. M.K. Sinha First) + Live Key Specialties Split ── */}
      <div className="container-max px-4 md:px-8 py-14 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left: Director / Lead Urologist + Team Links (from Firestore) */}
          <div className="lg:col-span-5 lg:pr-6 lg:border-r lg:border-slate-200">
            <span className="text-xs font-heading font-bold tracking-widest uppercase text-primary-600">
              Lead Specialist &amp; Director
            </span>
            <h2 className="font-heading font-extrabold text-3xl text-navy-800 mt-1 mb-2.5">
              {expertDoc?.name || 'Dr. M. K. Sinha'}
            </h2>
            <span className="inline-block bg-medical-green text-white text-xs font-bold px-3.5 py-1 rounded-full mb-4">
              {expertDoc?.specialty || 'Urology'} | {expertDoc?.availableTime || '24 Hours'}
            </span>
            <p className="text-gray-600 text-sm leading-relaxed mb-5">
              {expertDoc?.bio || 'Senior Surgeon & Urologist specializing in kidney stone surgery, prostate surgery, advanced laparoscopy, and general surgery.'}
            </p>

            <div className="space-y-3.5 mb-5">
              {expertDoc?.qualification && (
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-medical-ice text-navy-800 flex items-center justify-center shrink-0">
                    <FiAward className="w-4 h-4 text-primary-600" />
                  </div>
                  <div className="text-xs leading-relaxed">
                    <p className="font-heading font-bold text-navy-800">Qualification:</p>
                    <p className="text-gray-600">{expertDoc.qualification}</p>
                  </div>
                </div>
              )}

              {expertDoc?.currentPosition && (
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-medical-ice text-navy-800 flex items-center justify-center shrink-0">
                    <FiBriefcase className="w-4 h-4 text-primary-600" />
                  </div>
                  <div className="text-xs leading-relaxed">
                    <p className="font-heading font-bold text-navy-800">Current:</p>
                    <p className="text-gray-600">{expertDoc.currentPosition}</p>
                  </div>
                </div>
              )}
            </div>

            {otherDoctors.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Other Multi-Speciality Doctors
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {otherDoctors.map((doc) => (
                    <Link
                      key={doc.id}
                      to={`/doctors/${doc.slug || doc.id}`}
                      className="text-xs font-semibold bg-white hover:bg-medical-ice text-navy-800 border border-slate-200 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      {doc.name}
                    </Link>
                  ))}
                  <Link
                    to="/doctors"
                    className="text-xs font-bold text-primary-600 hover:underline px-2 py-1 inline-flex items-center gap-1"
                  >
                    All {doctors.length} Doctors <FiArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Key Specialties 3x2 Grid (Urology First, from Firestore) */}
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between mb-6 gap-4">
              <div>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-navy-800">
                  Our Key Specialties
                </h2>
                <div className="flex items-center gap-1 mt-2">
                  <span className="w-8 h-1 bg-primary-600 rounded-full" />
                  <span className="w-16 h-1 bg-slate-200 rounded-full" />
                </div>
              </div>
              <Link to="/hospital-departments" className="text-xs font-bold text-primary-600 hover:underline inline-flex items-center gap-1 shrink-0">
                View All <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {catsLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl p-5 h-36 animate-pulse border border-slate-100" />
                ))}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {keySpecialties.map((spec) => {
                  const isUrl = spec.icon && (spec.icon.startsWith('http') || spec.icon.startsWith('/') || spec.icon.includes('.'))
                  return (
                    <Link
                      key={spec.id}
                      to={`/services/${spec.slug || spec.id}`}
                      className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover border border-primary-100/70 hover:-translate-y-1 transition-all duration-200 flex flex-col items-center text-center group"
                    >
                      <div className="w-12 h-12 rounded-full bg-medical-ice text-primary-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                        {spec.icon ? (
                          isUrl ? (
                            <img src={spec.icon} alt="" className="w-6 h-6 object-contain" />
                          ) : (
                            <span className="text-xl">{spec.icon}</span>
                          )
                        ) : (
                          <FiActivity className="w-5 h-5" />
                        )}
                      </div>
                      <h3 className="font-heading font-bold text-navy-800 text-sm mb-1 group-hover:text-primary-600 transition-colors">
                        {spec.name}
                      </h3>
                      <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{spec.description}</p>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Bottom Deep Navy #0B2D6B Stats Bar ── */}
      <div className="bg-navy-800 text-white rounded-t-[28px]">
        <div className="container-max px-4 md:px-8 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {BOTTOM_STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-primary-300 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-heading font-extrabold text-xl md:text-2xl text-white leading-none">{value}</p>
                  <p className="text-xs text-primary-100 mt-0.5">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
