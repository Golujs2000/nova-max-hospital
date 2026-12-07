import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import toast from 'react-hot-toast'
import {
  FiUser, FiPhone, FiMessageSquare, FiActivity,
  FiClock, FiCalendar,
} from 'react-icons/fi'
import { createAppointment } from '../../services/appointments'
import { checkHoneypot, checkRateLimit, setRateLimit, sanitizeInput } from '../../utils/formProtection'
import { siteData } from '../../data/siteData'
import { generateBookingId } from '../../utils/helpers'
import { useCategories } from '../../hooks/useCategories'
import { useDoctors } from '../../hooks/useDoctors'

const TIME_SLOTS = [
  'Morning (6 AM – 12 PM)',
  'Afternoon (12 PM – 5 PM)',
  'Evening (5 PM – 10 PM)',
  '24×7 Emergency / Anytime',
]

const initialState = {
  name: '',
  phone: '',
  department: '',
  doctorId: 'any',
  doctorName: 'Any Available Specialist',
  date: new Date(),
  timeSlot: '24×7 Emergency / Anytime',
  message: '',
  _hp: '',
}

const inputClass = (err) =>
  `w-full px-4 py-3 rounded-xl border text-sm font-medium text-navy-800 bg-white outline-none transition-all placeholder:text-gray-400 placeholder:font-normal ${
    err
      ? 'border-medical-red focus:ring-2 focus:ring-red-100'
      : 'border-slate-200 hover:border-primary-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100'
  }`

export default function AppointmentForm() {
  const [form, setForm] = useState(initialState)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const { categories: departments } = useCategories()
  const { doctors } = useDoctors()

  const departmentList = useMemo(() => {
    const fromDb = departments.map((s) => s.name).filter(Boolean)
    return [...new Set([...fromDb, ...(siteData.departments || [])])]
  }, [departments])

  // Pre-fill from URL query parameters (?doctor=...&dept=...)
  useEffect(() => {
    const qDoc = searchParams.get('doctor')
    const qDept = searchParams.get('dept')
    if (!qDoc && !qDept) return

    setForm((prev) => {
      const matchedDoc = qDoc
        ? doctors.find((d) => d.name.toLowerCase() === qDoc.toLowerCase())
        : null
      return {
        ...prev,
        department: qDept || matchedDoc?.specialty || prev.department,
        doctorId: matchedDoc?.id || (qDoc ? 'prefilled' : prev.doctorId),
        doctorName: matchedDoc?.name || qDoc || prev.doctorName,
      }
    })
  }, [searchParams, doctors])

  const filteredDoctors = useMemo(() => {
    if (!form.department) return doctors
    const deptLower = form.department.toLowerCase()
    const matches = doctors.filter(
      (d) =>
        d.specialty?.toLowerCase() === deptLower ||
        (Array.isArray(d.specialties) && d.specialties.some((s) => s.toLowerCase() === deptLower))
    )
    return matches.length > 0 ? matches : doctors
  }, [doctors, form.department])

  const set = (name, value) => {
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim() || form.name.trim().length < 2) {
      e.name = 'Please enter patient name'
    }
    if (!/^\d{10}$/.test(form.phone.replace(/\s/g, ''))) {
      e.phone = 'Enter valid 10-digit mobile number'
    }
    if (!form.department) {
      e.department = 'Please select a department'
    }
    if (!form.date) {
      e.date = 'Please select a date'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const generateWhatsAppLink = (formData, bookingId) => {
    const formattedDate = formData.date
      ? new Date(formData.date).toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : ''

    const text = `*NOVA MAX HOSPITAL - APPOINTMENT BOOKING*
----------------------------------------
*Booking ID:* ${bookingId}
*Patient Name:* ${formData.name.trim()}
*Mobile:* ${formData.phone.trim()}
*Department:* ${formData.department}
*Doctor:* ${formData.doctorName || 'Any Available Specialist'}
*Date:* ${formattedDate}
*Time:* ${formData.timeSlot}
${formData.message.trim() ? `*Symptoms/Notes:* ${formData.message.trim()}` : ''}

Please confirm my appointment. Thank you!`

    const whatsappNumber = siteData.contact.whatsapp || '917250520694'
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!checkHoneypot(form._hp)) return
    if (!checkRateLimit('appointment')) {
      toast.error('Please wait a minute before submitting again.')
      return
    }
    if (!validate()) {
      toast.error('Please fill the required fields.')
      return
    }

    setLoading(true)
    try {
      const bookingId = generateBookingId()
      await createAppointment({
        bookingId,
        name: sanitizeInput(form.name),
        phone: form.phone.trim(),
        email: '',
        department: form.department,
        doctorId: form.doctorId,
        doctorName: form.doctorName,
        date: form.date?.toISOString(),
        timeSlot: form.timeSlot,
        mode: 'Offline',
        message: sanitizeInput(form.message),
      })
      setRateLimit('appointment')

      const whatsappUrl = generateWhatsAppLink(form, bookingId)
      toast.success('Appointment booked!')
      navigate('/appointment-success', {
        state: {
          bookingId,
          name: form.name,
          department: form.department,
          doctorId: form.doctorId,
          doctorName: form.doctorName,
          date: form.date?.toISOString(),
          timeSlot: form.timeSlot,
          mode: 'Offline',
          whatsappUrl,
        },
      })
      setForm(initialState)
    } catch (err) {
      console.error(err)
      toast.error('Failed to book. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const setQuickDate = (offsetDays) => {
    const d = new Date()
    d.setDate(d.getDate() + offsetDays)
    set('date', d)
  }

  return (
    <div className="bg-white rounded-2xl shadow-card-hover border border-primary-100/80 overflow-hidden max-w-3xl mx-auto">
      {/* Compact Header */}
      <div className="bg-medical-surface border-b border-slate-100 px-6 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-heading font-bold text-navy-800 text-lg">Quick Appointment Booking</h3>
          <p className="text-xs text-gray-500">Takes under 30 seconds · Confirmed within 30 mins</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-medical-green bg-medical-greenSoft px-3 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-medical-green animate-pulse" />
          Open 24 Hours
        </span>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
        {/* Honeypot */}
        <input
          type="text"
          name="_hp"
          value={form._hp}
          onChange={(e) => set('_hp', e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        {/* Row 1: Name & Mobile */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="appt-name" className="block text-xs font-bold text-navy-800 uppercase tracking-wider mb-1.5">
              Patient Name <span className="text-medical-red">*</span>
            </label>
            <div className="relative">
              <FiUser className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="appt-name"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Enter full name"
                className={`${inputClass(errors.name)} pl-10`}
              />
            </div>
            {errors.name && <p className="text-medical-red text-xs mt-1 font-medium">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="appt-phone" className="block text-xs font-bold text-navy-800 uppercase tracking-wider mb-1.5">
              Mobile Number <span className="text-medical-red">*</span>
            </label>
            <div className="relative">
              <FiPhone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="appt-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                placeholder="10-digit mobile number"
                className={`${inputClass(errors.phone)} pl-10`}
              />
            </div>
            {errors.phone && <p className="text-medical-red text-xs mt-1 font-medium">{errors.phone}</p>}
          </div>
        </div>

        {/* Row 2: Department & Doctor */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="appt-dept" className="block text-xs font-bold text-navy-800 uppercase tracking-wider mb-1.5">
              Department <span className="text-medical-red">*</span>
            </label>
            <div className="relative">
              <FiActivity className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="appt-dept"
                value={form.department}
                onChange={(e) => {
                  set('department', e.target.value)
                  set('doctorId', 'any')
                  set('doctorName', 'Any Available Specialist')
                }}
                className={`${inputClass(errors.department)} pl-10`}
              >
                <option value="">Select Department</option>
                {departmentList.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            {errors.department && <p className="text-medical-red text-xs mt-1 font-medium">{errors.department}</p>}
          </div>

          <div>
            <label htmlFor="appt-doc" className="block text-xs font-bold text-navy-800 uppercase tracking-wider mb-1.5">
              Doctor (Optional)
            </label>
            <select
              id="appt-doc"
              value={form.doctorId}
              onChange={(e) => {
                const id = e.target.value
                const doc = filteredDoctors.find((d) => d.id === id)
                set('doctorId', id)
                set('doctorName', doc ? doc.name : 'Any Available Specialist')
              }}
              className={inputClass(false)}
            >
              <option value="any">Any Available Specialist</option>
              {filteredDoctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} ({doc.specialty})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 3: Date & 24h Time */}
        <div className="grid sm:grid-cols-2 gap-4 items-start">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="appt-date" className="text-xs font-bold text-navy-800 uppercase tracking-wider">
                Preferred Date <span className="text-medical-red">*</span>
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setQuickDate(0)}
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-medical-ice text-navy-800 hover:bg-primary-100"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDate(1)}
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-medical-ice text-navy-800 hover:bg-primary-100"
                >
                  Tomorrow
                </button>
              </div>
            </div>
            <DatePicker
              id="appt-date"
              selected={form.date}
              onChange={(d) => set('date', d)}
              minDate={new Date()}
              dateFormat="dd MMM yyyy"
              className={inputClass(errors.date)}
            />
            {errors.date && <p className="text-medical-red text-xs mt-1 font-medium">{errors.date}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <FiClock className="w-3.5 h-3.5 text-primary-600" />
              Preferred Time (24 Hours)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TIME_SLOTS.map((slot) => {
                const active = form.timeSlot === slot
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => set('timeSlot', slot)}
                    className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold text-left transition-all ${
                      active
                        ? 'bg-navy-800 text-white border-navy-800 shadow-sm'
                        : 'bg-medical-surface text-navy-800 border-slate-200 hover:border-primary-300'
                    }`}
                  >
                    {slot}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Row 4: Optional Symptoms */}
        <div>
          <label htmlFor="appt-msg" className="block text-xs font-bold text-navy-800 uppercase tracking-wider mb-1.5">
            Symptoms / Notes (Optional)
          </label>
          <div className="relative">
            <FiMessageSquare className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              id="appt-msg"
              value={form.message}
              onChange={(e) => set('message', e.target.value)}
              placeholder="Describe problem / अपनी समस्या लिखें (जैसे पथरी, हर्निया, दर्द)..."
              className={`${inputClass(false)} pl-10`}
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full btn-primary py-3.5 rounded-xl text-sm font-bold disabled:opacity-60"
        >
          <FiCalendar className="w-4 h-4" />
          {loading ? 'Booking Appointment...' : 'Book Appointment Now'}
        </button>
      </form>
    </div>
  )
}
