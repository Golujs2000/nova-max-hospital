import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiCalendar, FiClock, FiActivity, FiPhoneCall,
  FiShield, FiHeart, FiPlusCircle, FiUsers,
  FiArrowRight, FiAward, FiBriefcase,
} from 'react-icons/fi'
import { FaUserMd, FaHeartbeat, FaStethoscope, FaAward } from 'react-icons/fa'
import { siteData } from '../../data/siteData'

const HERO_CIRCLES = [
  { icon: FiActivity, label: 'Urology & Andrology', to: '/services/urology' },
  { icon: FiPlusCircle, label: 'Laparoscopy Surgery', to: '/services/laparoscopy' },
  { icon: FiHeart, label: 'Uro-Gynecology', to: '/services/uro-gynecology' },
  { icon: FaStethoscope, label: 'Multi-Speciality Care', to: '/hospital-departments' },
]

const FACILITY_BAR = [
  { icon: FiActivity, title: 'Modern Operation Theatres' },
  { icon: FiHeart, title: 'ICU & Critical Care' },
  { icon: FiShield, title: 'Advanced Diagnostics' },
  { icon: FiClock, title: '24/7 Emergency Care' },
  { icon: FiUsers, title: 'Experienced & Caring Team' },
]

const KEY_SPECIALTIES = [
  {
    title: 'Urology',
    desc: 'Kidney, Prostate, Bladder & Urinary Tract Care',
    icon: FiActivity,
    iconBg: 'bg-blue-100 text-primary-600',
    to: '/services/urology',
  },
  {
    title: 'Laparoscopy',
    desc: 'Minimally Invasive Advanced Surgeries',
    icon: FiPlusCircle,
    iconBg: 'bg-emerald-100 text-emerald-700',
    to: '/services/laparoscopy',
  },
  {
    title: 'Uro-Gynecology',
    desc: 'Urinary & Pelvic Floor Care for Women',
    icon: FiHeart,
    iconBg: 'bg-rose-100 text-rose-600',
    to: '/services/uro-gynecology',
  },
  {
    title: 'Male Infertility',
    desc: 'Advanced Diagnosis & Treatment Options',
    icon: FiUsers,
    iconBg: 'bg-indigo-100 text-indigo-600',
    to: '/services/male-infertility',
  },
  {
    title: 'Sexology',
    desc: 'Expert Care for Sexual Health & Wellness',
    icon: FiShield,
    iconBg: 'bg-amber-100 text-amber-700',
    to: '/services/sexology',
  },
  {
    title: 'Multi-Speciality Care',
    desc: 'Cardiology, Neuro, Ortho, Paediatrics & More',
    icon: FaStethoscope,
    iconBg: 'bg-sky-100 text-sky-700',
    to: '/hospital-departments',
  },
]

const BOTTOM_STATS = [
  { value: '30+', label: 'Years of Experience', icon: FaAward },
  { value: '5,000+', label: 'Happy Patients', icon: FaHeartbeat },
  { value: '9+', label: 'Specialist Doctors', icon: FaUserMd },
  { value: '24 Hours', label: 'OPD & Emergency', icon: FiClock },
  { value: 'Trusted', label: 'Care in Patna', icon: FiShield },
]

export default function HeroSection() {
  const cleanPhone = siteData.contact.phone.replace(/\s+/g, '')

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-medical-ice via-white to-medical-surface">
      {/* ── Top Split Hero ── */}
      <div className="relative">
        {/* Right-side Full-Bleed Building Image on Desktop with Curved Left Mask */}
        <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-[48%] overflow-hidden">
          <img
            src="/gallery/NOVA MAX HOSPITAL.png"
            alt="Nova Max Hospital Building — Digha, Patna"
            className="w-full h-full object-cover object-center"
          />
          {/* Curved soft left fade blending into #E7F2FF */}
          <svg
            viewBox="0 0 120 800"
            preserveAspectRatio="none"
            className="absolute inset-y-0 left-0 h-full w-28 text-medical-ice fill-current pointer-events-none"
            aria-hidden="true"
          >
            <path d="M0,0 L120,0 C40,220 40,580 120,800 L0,800 Z" />
          </svg>
          <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-medical-ice via-medical-ice/60 to-transparent pointer-events-none" />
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
                Patna&apos;s Trusted Multi-Speciality Hospital
              </div>

              {/* Main Headline */}
              <h1 className="font-heading font-extrabold text-3xl sm:text-5xl lg:text-[3.2rem] leading-[1.12] text-navy-800 mb-4">
                Advanced Care in{' '}
                <span className="text-primary-600">Urology, Laparoscopy</span> &amp; More
              </h1>

              <p className="text-gray-600 text-base md:text-lg leading-relaxed max-w-xl mb-2">
                State-of-the-art hospital with experienced specialists, modern technology and a patient-first approach.
              </p>
              <p className="font-hindi text-navy-700 text-sm font-medium mb-7">
                24 घंटे आपातकालीन, पथरी, प्रोस्टेट, हर्निया, बवासीर एवं विशेषज्ञ चिकित्सा सेवा — दीघा, पटना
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
                  src="/gallery/NOVA MAX HOSPITAL.png"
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

      {/* ── Our Expert (Dr. M.K. Sinha) + Our Key Specialties Split ── */}
      <div className="container-max px-4 md:px-8 py-14 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left: Our Expert */}
          <div className="lg:col-span-5 lg:pr-6 lg:border-r lg:border-slate-200">
            <span className="text-xs font-heading font-bold tracking-widest uppercase text-primary-600">
              Our Expert
            </span>
            <h2 className="font-heading font-extrabold text-3xl text-navy-800 mt-1 mb-2.5">
              Dr. M.K. Sinha
            </h2>
            <span className="inline-block bg-medical-green text-white text-xs font-bold px-3.5 py-1 rounded-full mb-4">
              Urologist | 30+ Years of Experience
            </span>
            <p className="text-gray-600 text-sm leading-relaxed mb-5">
              Director of Nova Max Hospital, a highly experienced Surgeon &amp; Urologist with over 30 years of experience in Urology, Laparoscopy and Uro-Gynecology.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-medical-ice text-navy-800 flex items-center justify-center shrink-0">
                  <FiAward className="w-4 h-4 text-primary-600" />
                </div>
                <div className="text-xs leading-relaxed">
                  <p className="font-heading font-bold text-navy-800">Qualification:</p>
                  <p className="text-gray-600">
                    MBBS, MS (Gen. Surgery) Patna, SR II Urology (Sir J.J. Hospital Mumbai), FL-ASI, USI, AMASI, IMA
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-medical-ice text-navy-800 flex items-center justify-center shrink-0">
                  <FiBriefcase className="w-4 h-4 text-primary-600" />
                </div>
                <div className="text-xs leading-relaxed">
                  <p className="font-heading font-bold text-navy-800">Current:</p>
                  <p className="text-gray-600">Director &amp; Chief Consultant (Urology &amp; Laparoscopy)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Our Key Specialties 3x2 Grid */}
          <div className="lg:col-span-7">
            <div className="mb-6">
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-navy-800">
                Our Key Specialties
              </h2>
              <div className="flex items-center gap-1 mt-2">
                <span className="w-8 h-1 bg-primary-600 rounded-full" />
                <span className="w-16 h-1 bg-slate-200 rounded-full" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {KEY_SPECIALTIES.map(({ title, desc, icon: Icon, iconBg, to }) => (
                <Link
                  key={title}
                  to={to}
                  className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover border border-primary-100/70 hover:-translate-y-1 transition-all duration-200 flex flex-col items-center text-center group"
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${iconBg} group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading font-bold text-navy-800 text-sm mb-1 group-hover:text-primary-600 transition-colors">
                    {title}
                  </h3>
                  <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
                </Link>
              ))}
            </div>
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
