import {
  collection, addDoc, getDocs, doc, getDoc, updateDoc, deleteDoc,
  query, where, limit, serverTimestamp, writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { getTreatments } from './treatments'
import { slugify } from '../utils/helpers'

// Mapping human-readable category names to Firestore collection names
export const CATEGORY_TO_COLLECTION = {
  'Hospital Departments': 'hospitalDepartments',
  'Surgical Services': 'surgicalServices',
  'Critical & Emergency Care': 'criticalCare',
  'Patient Care Facilities': 'patientFacilities',
  'Diagnostics': 'diagnostics',
}

export const ALL_COLLECTIONS = Object.values(CATEGORY_TO_COLLECTION)

// Get Firestore collection name from human-readable name
export function getCollectionName(categoryName) {
  return CATEGORY_TO_COLLECTION[categoryName] || 'hospitalDepartments'
}

// Bulk update display order using a Firestore batch
export async function updateCategoryItemsOrder(collectionName, items) {
  const batch = writeBatch(db)
  items.forEach((item, index) => {
    const docRef = doc(db, collectionName, item.id)
    batch.update(docRef, { order: index + 1 })
  })
  return batch.commit()
}

// Fetch all items from a specific category collection sorted by display order
export async function getCategoryItems(collectionName) {
  try {
    const snap = await getDocs(collection(db, collectionName))
    const items = snap.docs.map((d) => ({ ...d.data(), id: d.id }))
    items.sort((a, b) => {
      const orderDiff = (a.order ?? 999) - (b.order ?? 999)
      if (orderDiff !== 0) return orderDiff
      return (a.name || '').localeCompare(b.name || '')
    })
    return items
  } catch (err) {
    console.error(`Error fetching category items for ${collectionName}:`, err)
    return []
  }
}

// Fetch a single item by Firestore document ID
export async function getCategoryItemById(collectionName, id) {
  try {
    const snap = await getDoc(doc(db, collectionName, id))
    if (!snap.exists()) return null
    return { ...snap.data(), id: snap.id }
  } catch (err) {
    console.error(`Error fetching item by id ${id}:`, err)
    return null
  }
}

// Search ALL category collections for an item with a matching slug (Firestore only)
export async function getCategoryItemBySlug(slug) {
  try {
    const promises = ALL_COLLECTIONS.map(async (colName) => {
      try {
        const q = query(collection(db, colName), where('slug', '==', slug), limit(1))
        const snap = await getDocs(q)
        if (!snap.empty) {
          return { ...snap.docs[0].data(), id: snap.docs[0].id, _collection: colName }
        }
      } catch (colErr) {
        console.error(`Error querying collection ${colName} for slug ${slug}:`, colErr)
      }
      return null
    })

    const results = await Promise.all(promises)
    const found = results.find((res) => res !== null) || null
    if (!found) return null

    const tQ = query(collection(db, 'treatments'), where('parentId', '==', found.id))
    const tSnap = await getDocs(tQ)
    found.treatments = tSnap.docs.map((d) => ({ ...d.data(), id: d.id }))
    return found
  } catch (err) {
    console.error('Error fetching category item by slug from Firestore:', err)
    return null
  }
}

// Add a new item to a specific category collection
export async function addCategoryItem(collectionName, data) {
  return addDoc(collection(db, collectionName), { ...data, createdAt: serverTimestamp() })
}

// Update an existing item
export async function updateCategoryItem(collectionName, id, data) {
  return updateDoc(doc(db, collectionName, id), { ...data, updatedAt: serverTimestamp() })
}

// Delete an item
export async function deleteCategoryItem(collectionName, id) {
  return deleteDoc(doc(db, collectionName, id))
}

// Fetch all items across all category collections from Firestore, including their treatments
export async function getDepartments() {
  try {
    const categoryPromises = ALL_COLLECTIONS.map((col) => getCategoryItems(col))
    const [categoryResults, treatments] = await Promise.all([
      Promise.all(categoryPromises),
      getTreatments(),
    ])
    const allCategories = categoryResults.flat().map((spec) => ({
      ...spec,
      slug: spec.slug || slugify(spec.name || ''),
      treatments: (treatments || []).filter((t) => t.parentId === spec.id),
    }))
    return allCategories.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
  } catch (err) {
    console.error('Error fetching departments from Firestore:', err)
    return []
  }
}
