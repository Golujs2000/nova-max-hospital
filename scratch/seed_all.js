// ─────────────────────────────────────────────────────────────
// scratch/seed_all.js
// Unified, non-destructive upsert script for Nova Max Hospital:
//   - siteSettings (from src/data/siteData.js)
//   - All base specialties & treatments (from src/data/hospitalServicesData.js)
//   - All 9 doctors (24 Hours, no fees) + 7 new departments + 36 treatments
//
// Usage:
//   $env:ADMIN_EMAIL="your-admin@email.com"
//   $env:ADMIN_PASSWORD="your-admin-password"
//   node scratch/seed_all.js
// ─────────────────────────────────────────────────────────────

import fs from 'fs'
import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { siteData } from '../src/data/siteData.js'
import { siteSpecialties } from '../src/data/hospitalServicesData.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const envContent = fs.readFileSync(`${dirname(__dirname)}/.env`, 'utf8')
const config = {}
envContent.split('\n').forEach((line) => {
  const match = line.match(/^\s*(VITE_FIREBASE_\w+)\s*=\s*(.*)\s*$/)
  if (match) {
    const rawKey = match[1].replace('VITE_FIREBASE_', '').toLowerCase()
    const key = rawKey.replace(/_([a-z])/g, (g) => g[1].toUpperCase())
    config[key] = match[2].trim()
  }
})

const email = process.env.ADMIN_EMAIL
const password = process.env.ADMIN_PASSWORD
if (!email || !password) {
  console.error('Error: Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables before running.')
  process.exit(1)
}

const app = initializeApp(config)
const auth = getAuth(app)
const db = getFirestore(app)

const CATEGORY_TO_COL = {
  'Hospital Departments': 'hospitalDepartments',
  'Surgical Services': 'surgicalServices',
  'Critical & Emergency Care': 'criticalCare',
  'Patient Care Facilities': 'patientFacilities',
  'Diagnostics': 'diagnostics',
}

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const TIMING_24H = '24 Hours'

const NEW_DEPARTMENTS = [
  {
    id: 'orthopaedics',
    name: 'Orthopaedics',
    slug: 'orthopaedics',
    category: 'Surgical Services',
    collection: 'surgicalServices',
    description: 'Comprehensive bone, joint, fracture, trauma, and sports injury care.',
    treatments: [
      { name: 'Fracture & Trauma Care (हड्डी टूटना एवं ट्रॉमा)', slug: 'fracture-trauma-care', description: '24/7 emergency fracture stabilization, casting, and surgical fixation.' },
      { name: 'Joint Pain & Arthritis Management (जोड़ों का दर्द एवं गठिया)', slug: 'joint-pain-arthritis', description: 'Medical and interventional care for knee, hip, and shoulder arthritis.' },
      { name: 'Total Knee & Hip Replacement Consultation', slug: 'joint-replacement-consultation', description: 'Evaluation and surgical planning for joint replacement.' },
      { name: 'Arthroscopy & Sports Injury Care', slug: 'arthroscopy-sports-injury', description: 'Minimally invasive ligament and joint injury treatment.' },
      { name: 'Spine & Back Pain Care', slug: 'spine-back-pain-care', description: 'Diagnosis and management of chronic back pain and spondylosis.' },
      { name: 'Plaster & Minor Orthopaedic Procedures', slug: 'plaster-minor-ortho', description: 'POP/fiberglass casting, splinting, and joint injections.' },
    ],
  },
  {
    id: 'paediatrics',
    name: 'Paediatrics',
    slug: 'paediatrics',
    category: 'Hospital Departments',
    collection: 'hospitalDepartments',
    description: 'Dedicated healthcare for newborns, infants, children, and adolescents.',
    treatments: [
      { name: 'Newborn & Neonatal Care (NICU)', slug: 'newborn-neonatal-care', description: 'Specialized neonatal care and monitoring for newborns.' },
      { name: 'Child Vaccination & Immunization', slug: 'child-vaccination', description: 'Complete routine and catch-up immunization schedules.' },
      { name: 'Paediatric Fever & Infection Management', slug: 'paediatric-fever-infection', description: 'Prompt diagnosis and treatment of childhood fevers and infections.' },
      { name: 'Growth & Nutrition Assessment', slug: 'growth-nutrition-assessment', description: 'Developmental milestone tracking and nutritional guidance.' },
      { name: 'Childhood Asthma & Allergy Care', slug: 'childhood-asthma-allergy', description: 'Long-term management of paediatric respiratory allergies and asthma.' },
    ],
  },
  {
    id: 'cardiology',
    name: 'Cardiology',
    slug: 'cardiology',
    category: 'Hospital Departments',
    collection: 'hospitalDepartments',
    description: 'Specialized heart care, hypertension management, and cardiac diagnostics.',
    treatments: [
      { name: 'ECG & 2D Echo / Cardiac Evaluation', slug: 'ecg-2d-echo-evaluation', description: 'Comprehensive non-invasive cardiac rhythm and function assessment.' },
      { name: 'Hypertension & Cholesterol Management', slug: 'hypertension-cholesterol', description: 'Preventive and medical management of blood pressure and lipid disorders.' },
      { name: 'Coronary Artery Disease & Chest Pain Care', slug: 'coronary-artery-disease', description: 'Urgent evaluation and medical care for angina and heart disease.' },
      { name: 'Heart Failure Management', slug: 'heart-failure-management', description: 'Structured guideline-directed therapy for chronic heart failure.' },
      { name: 'Pre-Operative Cardiac Clearance', slug: 'pre-op-cardiac-clearance', description: 'Cardiac risk stratification prior to surgical procedures.' },
    ],
  },
  {
    id: 'general-medicine',
    name: 'General Medicine',
    slug: 'general-medicine',
    category: 'Hospital Departments',
    collection: 'hospitalDepartments',
    description: '24/7 internal medicine for acute illnesses, chronic diseases, and preventive health.',
    treatments: [
      { name: 'Diabetes & Thyroid Management', slug: 'diabetes-thyroid-management', description: 'Ongoing glycemic and endocrine control with regular monitoring.' },
      { name: 'Fever, Dengue & Infectious Disease Care', slug: 'fever-dengue-infectious-care', description: 'Evidence-based management of viral, bacterial, and vector-borne fevers.' },
      { name: 'Hypertension & Lifestyle Disorders', slug: 'hypertension-lifestyle-disorders', description: 'Comprehensive management of metabolic and lifestyle conditions.' },
      { name: 'Respiratory & Asthma Care', slug: 'respiratory-asthma-care', description: 'Diagnosis and treatment of acute and chronic respiratory illnesses.' },
      { name: 'Preventive Health Checkups', slug: 'preventive-health-checkups', description: 'Full-body screening and early disease detection.' },
    ],
  },
  {
    id: 'dermatology',
    name: 'Dermatology (Skin & VD)',
    slug: 'dermatology-skin-vd',
    category: 'Hospital Departments',
    collection: 'hospitalDepartments',
    description: 'Medical dermatology for skin, hair, nail, and venereal diseases.',
    treatments: [
      { name: 'Acne & Scar Treatment', slug: 'acne-scar-treatment', description: 'Targeted medical and procedural care for acne and post-acne scars.' },
      { name: 'Eczema, Psoriasis & Fungal Infection Care', slug: 'eczema-psoriasis-fungal', description: 'Relief and long-term control for chronic inflammatory and fungal skin conditions.' },
      { name: 'Hair Fall & Scalp Disorders', slug: 'hair-fall-scalp-disorders', description: 'Evaluation and medical therapy for alopecia and scalp conditions.' },
      { name: 'Vitiligo & Pigmentation Treatment', slug: 'vitiligo-pigmentation', description: 'Specialized dermatological care for pigmentation disorders.' },
      { name: 'Sexually Transmitted Infections (VD) Care', slug: 'sti-vd-care', description: 'Confidential diagnosis and evidence-based treatment for venereal diseases.' },
    ],
  },
  {
    id: 'obstetrics-gynaecology',
    name: 'Obstetrics & Gynaecology',
    slug: 'obstetrics-gynaecology',
    category: 'Surgical Services',
    collection: 'surgicalServices',
    description: 'Complete women’s healthcare, maternity, high-risk pregnancy, and laparoscopic gynaecology.',
    treatments: [
      { name: 'Antenatal & High-Risk Pregnancy Care (गर्भावस्था एवं प्रसूति देखभाल)', slug: 'antenatal-high-risk-pregnancy', description: 'Comprehensive prenatal monitoring and high-risk obstetric management.' },
      { name: 'Normal & Caesarean Delivery (सामान्य एवं सिजेरियन प्रसव)', slug: 'normal-caesarean-delivery', description: 'Safe 24/7 maternity and delivery services with neonatal support.' },
      { name: 'PCOS / PCOD & Menstrual Disorder Care', slug: 'pcos-menstrual-care', description: 'Hormonal evaluation and personalized management for menstrual health.' },
      { name: 'Laparoscopic Hysterectomy & Ovarian Cyst Removal', slug: 'laparoscopic-gynae-surgery', description: 'Minimally invasive gynaecological surgeries for faster recovery.' },
      { name: 'Infertility Evaluation & Uro-Gynaecology', slug: 'infertility-uro-gynaecology', description: 'Fertility workup and pelvic floor / urinary incontinence care.' },
    ],
  },
  {
    id: 'neurosurgery',
    name: 'Neurosurgery',
    slug: 'neurosurgery',
    category: 'Surgical Services',
    collection: 'surgicalServices',
    description: 'Advanced brain, spine, and trauma neurosurgical care.',
    treatments: [
      { name: 'Brain & Spine Trauma Surgery (मस्तिष्क एवं रीढ़ की सर्जरी)', slug: 'brain-spine-trauma-surgery', description: '24/7 emergency neurosurgical care for head and spinal injuries.' },
      { name: 'Slip Disc / Sciatica & Spine Decompression (स्लिप डिस्क / कमर दर्द)', slug: 'slip-disc-spine-decompression', description: 'Microsurgical and conservative management for disc prolapse and sciatica.' },
      { name: 'Brain Tumour Evaluation & Surgery', slug: 'brain-tumour-surgery', description: 'Comprehensive diagnostic workup and microsurgical tumour excision.' },
      { name: 'Stroke & Neurocritical Care', slug: 'stroke-neurocritical-care', description: 'Rapid neurological stabilization and ICU monitoring for stroke.' },
      { name: 'Headache, Epilepsy & Nerve Compression Care', slug: 'headache-epilepsy-nerve-care', description: 'Evaluation and targeted treatment for neurological and nerve disorders.' },
    ],
  },
  // ── Expanded Critical & Emergency Care ──────────────────────
  {
    id: 'icu-ventilator-care',
    name: '24×7 ICU & Ventilator Care',
    slug: 'icu-ventilator-care',
    category: 'Critical & Emergency Care',
    collection: 'criticalCare',
    description: 'Advanced Intensive Care Unit with multi-para monitors, ventilators, oxygen support, and round-the-clock intensivists.',
    treatments: [
      { name: 'Ventilator & Oxygen Support (वेंटिलेटर एवं ऑक्सीजन सपोर्ट)', slug: 'ventilator-oxygen-support', description: '24/7 invasive and non-invasive respiratory support for critical patients.' },
      { name: 'Multi-Para Critical Monitoring', slug: 'multi-para-critical-monitoring', description: 'Continuous cardiac, SpO2, and hemodynamic monitoring by ICU specialists.' },
    ],
  },
  {
    id: 'emergency-trauma-care',
    name: 'Emergency & Trauma Care',
    slug: 'emergency-trauma-care',
    category: 'Critical & Emergency Care',
    collection: 'criticalCare',
    description: 'Immediate 24-hour emergency stabilization for road accidents, acute pain, renal colic, and surgical emergencies.',
    treatments: [
      { name: '24×7 Trauma & Accident Stabilization (आपातकालीन ट्रॉमा केयर)', slug: 'trauma-accident-stabilization', description: 'Rapid resuscitation, wound suturing, and emergency surgical intervention.' },
      { name: 'Acute Abdominal & Renal Colic Care', slug: 'acute-abdominal-renal-colic', description: 'Immediate pain relief and diagnostic imaging for sudden stone or abdominal emergencies.' },
    ],
  },
  {
    id: 'post-surgical-hdu',
    name: 'Post-Surgical HDU Monitoring',
    slug: 'post-surgical-hdu',
    category: 'Critical & Emergency Care',
    collection: 'criticalCare',
    description: 'Dedicated High-Dependency Unit for close post-operative recovery after urological, laparoscopic, ortho, and neuro surgeries.',
    treatments: [
      { name: 'Post-Operative Recovery & Pain Care', slug: 'post-op-recovery-care', description: '24/7 nursing and anaesthesia team supervision following surgery.' },
    ],
  },
  {
    id: 'ambulance-service',
    name: '24×7 Ambulance Service',
    slug: 'ambulance-service',
    category: 'Critical & Emergency Care',
    collection: 'criticalCare',
    description: 'Round-the-clock emergency ambulance support for rapid patient pickup and inter-hospital transfers in Patna & Bihar.',
    treatments: [
      { name: 'Emergency Patient Transport (24×7 एम्बुलेंस सेवा)', slug: 'emergency-patient-transport', description: 'Oxygen-equipped ambulance dispatch across Digha, Patna, and nearby districts.' },
    ],
  },
  // ── Patient Care Facilities ─────────────────────────────────
  {
    id: 'modular-operation-theatre',
    name: 'Modular Operation Theatre',
    slug: 'modular-operation-theatre',
    category: 'Patient Care Facilities',
    collection: 'patientFacilities',
    description: 'Sterile HEPA-filtered modular OT equipped with C-Arm, laparoscopic tower, and Holmium laser systems.',
    treatments: [
      { name: 'Minimally Invasive & Laser OT Suite', slug: 'minimally-invasive-laser-ot', description: 'Infection-controlled surgical suite for keyhole and laser procedures.' },
    ],
  },
  {
    id: 'ac-wards-private-rooms',
    name: 'AC Wards & Private Rooms',
    slug: 'ac-wards-private-rooms',
    category: 'Patient Care Facilities',
    collection: 'patientFacilities',
    description: 'Clean, comfortable air-conditioned general wards, semi-private rooms, and private suites with 24/7 nursing care.',
    treatments: [
      { name: 'Inpatient Ward & Room Care (इनडोर एवं प्राइवेट रूम)', slug: 'inpatient-ward-room-care', description: 'Hygienic recovery rooms for post-surgical and medical admissions.' },
    ],
  },
  {
    id: 'in-house-pharmacy',
    name: '24×7 In-House Pharmacy',
    slug: 'in-house-pharmacy',
    category: 'Patient Care Facilities',
    collection: 'patientFacilities',
    description: 'Round-the-clock hospital pharmacy stocking genuine medicines, surgical consumables, and emergency drugs.',
    treatments: [
      { name: '24-Hour Medicine & Surgical Supply', slug: '24h-medicine-supply', description: 'Immediate access to prescribed medications without leaving the hospital.' },
    ],
  },
]

const DOCTORS = [
  {
    id: 'dr-m-k-sinha',
    name: 'Dr. M. K. Sinha',
    slug: 'dr-m-k-sinha',
    specialty: 'Urology',
    specialties: ['Urology', 'General Surgery', 'Laparoscopy'],
    qualification: 'MBBS, MS (Surgeon & Urologist)',
    currentPosition: 'Director, Surgeon & Urologist — Nova Max Hospital',
    bio: 'Senior Surgeon & Urologist specializing in kidney stone surgery (URS, PCNL, RIRS), prostate surgery (TURP), advanced laparoscopy, male infertility, and general surgery.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: true,
    linkedTreatments: [
      'urology::kidney-stone-treatment',
      'urology::prostate-surgery-turp',
      'laparoscopy::laparoscopic-cholecystectomy',
    ],
  },
  {
    id: 'dr-ankit-prakash',
    name: 'Dr. Ankit Prakash',
    slug: 'dr-ankit-prakash',
    specialty: 'Orthopaedics',
    specialties: ['Orthopaedics'],
    qualification: 'MBBS, MS Ortho',
    currentPosition: 'Consultant Orthopaedic Surgeon — Nova Max Hospital',
    bio: 'Orthopaedic surgeon specializing in fracture & trauma care, joint pain and arthritis management, arthroscopy, and spine care.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: false,
    linkedTreatments: NEW_DEPARTMENTS[0].treatments.map((t) => `orthopaedics::${t.slug}`),
  },
  {
    id: 'dr-sanjeev-kr-sinha',
    name: 'Dr. Sanjeev Kr. Sinha',
    slug: 'dr-sanjeev-kr-sinha',
    specialty: 'Paediatrics',
    specialties: ['Paediatrics'],
    qualification: 'MBBS, MD Paediatrics (PMCH, Patna)',
    currentPosition: 'Consultant Paediatrician — Nova Max Hospital',
    bio: 'Paediatrician trained at PMCH Patna, providing newborn & neonatal care, childhood vaccination, growth monitoring, and paediatric infection management.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: false,
    linkedTreatments: NEW_DEPARTMENTS[1].treatments.map((t) => `paediatrics::${t.slug}`),
  },
  {
    id: 'dr-priya-ranjan',
    name: 'Dr. Priya Ranjan',
    slug: 'dr-priya-ranjan',
    specialty: 'General Surgery',
    specialties: ['General Surgery', 'Laparoscopy'],
    qualification: 'MBBS (Hons), MS (Pat), FIAGES, FALS',
    currentPosition: 'Consultant General & Laparoscopic Surgeon — Nova Max Hospital',
    bio: 'Fellow in Minimal Access & Laparoscopic Surgery (FIAGES, FALS), experienced in gallbladder, hernia, appendix, and GI surgical procedures.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: false,
    linkedTreatments: [],
  },
  {
    id: 'dr-gyan-prakash',
    name: 'Dr. Gyan Prakash',
    slug: 'dr-gyan-prakash',
    specialty: 'Cardiology',
    specialties: ['Cardiology'],
    qualification: 'DM Cardiology (GB Pant Hospital), MD (Medicine) BHU, MBBS NMCH Patna (Gold Medalist)',
    currentPosition: 'Consultant Cardiologist — Nova Max Hospital',
    bio: 'Super-specialist Cardiologist (DM Cardiology, GB Pant Hospital) offering cardiac evaluation, ECG/2D Echo interpretation, hypertension, and coronary artery disease care.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: true,
    linkedTreatments: NEW_DEPARTMENTS[2].treatments.map((t) => `cardiology::${t.slug}`),
  },
  {
    id: 'dr-s-ghosh',
    name: 'Dr. S. Ghosh',
    slug: 'dr-s-ghosh',
    specialty: 'General Medicine',
    specialties: ['General Medicine'],
    qualification: 'MBBS, MD (Kol)',
    currentPosition: 'Consultant Physician — Nova Max Hospital',
    bio: 'Internal Medicine specialist managing diabetes, thyroid disorders, hypertension, infectious fevers, and acute medical emergencies.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: false,
    linkedTreatments: NEW_DEPARTMENTS[3].treatments.map((t) => `general-medicine::${t.slug}`),
  },
  {
    id: 'dr-r-k-sinha',
    name: 'Dr. R. K. Sinha',
    slug: 'dr-r-k-sinha',
    specialty: 'Dermatology (Skin & VD)',
    specialties: ['Dermatology (Skin & VD)'],
    qualification: 'MBBS, MD (Skin & VD)',
    currentPosition: 'Consultant Dermatologist — Nova Max Hospital',
    bio: 'Specialist in clinical dermatology, skin infections, eczema, psoriasis, hair & scalp disorders, pigmentation, and venereal diseases.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: false,
    linkedTreatments: NEW_DEPARTMENTS[4].treatments.map((t) => `dermatology::${t.slug}`),
  },
  {
    id: 'dr-jyoti',
    name: 'Dr. Jyoti',
    slug: 'dr-jyoti',
    specialty: 'Obstetrics & Gynaecology',
    specialties: ['Obstetrics & Gynaecology'],
    qualification: 'MBBS (AIIMS), MS (OBS & GYN) New Delhi, VMMC & Safdarjung Hospital, M.R.C.O.G. (London)',
    currentPosition: 'Consultant Obstetrician & Gynaecologist — Nova Max Hospital',
    bio: 'AIIMS & Safdarjung Hospital alumna and MRCOG (London) specialist in high-risk pregnancy, normal & caesarean delivery, PCOS, and laparoscopic gynaecology.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: true,
    linkedTreatments: NEW_DEPARTMENTS[5].treatments.map((t) => `obstetrics-gynaecology::${t.slug}`),
  },
  {
    id: 'dr-pradeep-kumar',
    name: 'Dr. Pradeep Kumar',
    slug: 'dr-pradeep-kumar',
    specialty: 'Neurosurgery',
    specialties: ['Neurosurgery'],
    qualification: 'MBBS (PAT), MS, MCh (Neurosurgery)',
    currentPosition: 'Consultant Brain & Spine Surgeon — Nova Max Hospital',
    bio: 'MCh Neurosurgeon specializing in brain and spine trauma surgery, slip disc / sciatica decompression, brain tumour surgery, and neurocritical care.',
    availableDays: ALL_DAYS,
    availableTime: TIMING_24H,
    featured: true,
    linkedTreatments: NEW_DEPARTMENTS[6].treatments.map((t) => `neurosurgery::${t.slug}`),
  },
]

async function run() {
  await signInWithEmailAndPassword(auth, email, password)
  console.log('Authenticated as admin.')

  // 1. Site settings
  await setDoc(doc(db, 'settings', 'siteSettings'), {
    siteName: siteData.name,
    tagline: siteData.tagline,
    description: siteData.description,
    phone: siteData.contact.phone,
    emergencyPhone: siteData.contact.phone2 || siteData.contact.phone,
    email: siteData.contact.email,
    address: siteData.contact.address,
    facebookUrl: siteData.social.facebook,
    instagramUrl: siteData.social.instagram,
    updatedAt: serverTimestamp(),
  }, { merge: true })
  console.log('Upserted siteSettings.')

  // 2. Base specialties & treatments from hospitalServicesData.js
  for (const spec of siteSpecialties) {
    const colName = CATEGORY_TO_COL[spec.category] || 'hospitalDepartments'
    const { treatments, ...specData } = spec
    await setDoc(doc(db, colName, spec.id), { ...specData, updatedAt: serverTimestamp() }, { merge: true })
    if (Array.isArray(treatments)) {
      for (const t of treatments) {
        await setDoc(doc(db, 'treatments', `${spec.id}_${t.slug}`), {
          ...t,
          parentId: spec.id,
          parentCollection: colName,
          updatedAt: serverTimestamp(),
        }, { merge: true })
      }
    }
    console.log(`Upserted base specialty: ${spec.name}`)
  }

  // 3. New departments & treatments
  for (const dept of NEW_DEPARTMENTS) {
    const { treatments, collection: colName, ...deptData } = dept
    await setDoc(doc(db, colName, dept.id), { ...deptData, updatedAt: serverTimestamp() }, { merge: true })
    for (const t of treatments) {
      await setDoc(doc(db, 'treatments', `${dept.id}_${t.slug}`), {
        ...t,
        parentId: dept.id,
        parentCollection: colName,
        duration: '30 - 60 mins',
        recovery: 'Depends on procedure',
        updatedAt: serverTimestamp(),
      }, { merge: true })
    }
    console.log(`Upserted new department: ${dept.name} (${treatments.length} treatments)`)
  }

  // 4. All 9 doctors
  for (const d of DOCTORS) {
    await setDoc(doc(db, 'doctors', d.id), { ...d, updatedAt: serverTimestamp() }, { merge: true })
    console.log(`Upserted doctor: ${d.name}`)
  }

  console.log('\nAll settings, specialties, treatments, and 9 doctors upserted successfully!')
  process.exit(0)
}

run().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
