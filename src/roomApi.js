// All Firestore reads and writes for Kootu live here.
//
// Database layout:
//   users/{uid}                  → { name, email, roomId }
//   rooms/{roomId}               → { name, place, roomNo, code, currency, adminId,
//                                    members: [{id, name}], memberIds: [uid...],
//                                    categories: [...], jobs: [...] }
//   rooms/{roomId}/expenses/{id} → one expense
//   roomCodes/{CODE}             → { roomId }   (used to join with a code)

import {
  doc, collection, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, arrayUnion,
} from 'firebase/firestore'
import { db } from './firebase'
import { defaultData, makeRoomCode, periodStart } from './data'

// ---------- User profile ----------
export const userRef = (uid) => doc(db, 'users', uid)

export async function getProfile(uid) {
  const snap = await getDoc(userRef(uid))
  return snap.exists() ? snap.data() : null
}

export const saveProfile = (uid, data) => setDoc(userRef(uid), data, { merge: true })

// ---------- Create a room ----------
export async function createRoom(user, { place, roomNo, currency }) {
  const roomId = doc(collection(db, 'rooms')).id // random id
  const code = makeRoomCode()
  const me = { id: user.uid, name: user.name }

  await setDoc(doc(db, 'rooms', roomId), {
    name: [place, roomNo].filter(Boolean).join(' '),
    place,
    roomNo,
    code,
    currency,
    adminId: user.uid,
    members: [me],
    memberIds: [user.uid],
    categories: defaultData.categories,
    jobs: [
      { id: 'j1', name: 'Bathroom cleaning', icon: 'shower', frequency: 'Weekly', people: [user.uid], startDate: periodStart('Weekly'), startIndex: 0, doneFor: null },
      { id: 'j2', name: 'Kitchen cleaning', icon: 'kitchen', frequency: 'Weekly', people: [user.uid], startDate: periodStart('Weekly'), startIndex: 0, doneFor: null },
    ],
  })
  await setDoc(doc(db, 'roomCodes', code), { roomId })
  await saveProfile(user.uid, { roomId })
  return roomId
}

// ---------- Join a room with its code ----------
export async function joinRoom(user, code) {
  const codeSnap = await getDoc(doc(db, 'roomCodes', code.trim().toUpperCase()))
  if (!codeSnap.exists()) throw new Error('No room found with that code.')
  const { roomId } = codeSnap.data()

  // Add myself to the room (arrayUnion works without reading the room first)
  await updateDoc(doc(db, 'rooms', roomId), {
    memberIds: arrayUnion(user.uid),
    members: arrayUnion({ id: user.uid, name: user.name }),
  })

  // Now I'm a member: add me to every job rotation
  const room = (await getDoc(doc(db, 'rooms', roomId))).data()
  const jobs = (room.jobs || []).map((j) =>
    j.people?.includes(user.uid) ? j : { ...j, people: [...(j.people || []), user.uid] }
  )
  await updateDoc(doc(db, 'rooms', roomId), { jobs })

  await saveProfile(user.uid, { roomId })
  return roomId
}

// ---------- Live listeners ----------
export function listenRoom(roomId, onData, onError) {
  return onSnapshot(doc(db, 'rooms', roomId), (snap) => onData(snap.exists() ? snap.data() : null), onError)
}

export function listenExpenses(roomId, onData, onError) {
  return onSnapshot(
    collection(db, 'rooms', roomId, 'expenses'),
    (snap) => onData(snap.docs.map((d) => d.data())),
    onError
  )
}

// ---------- Saving changes ----------
// Pages give us the full new list/object; we work out what changed and save only that.
export async function saveChange(roomId, key, value, current, uid) {
  const roomRef = doc(db, 'rooms', roomId)

  if (key === 'expenses') {
    const oldIds = new Set(current.expenses.map((e) => e.id))
    const newIds = new Set(value.map((e) => e.id))
    const added = value.filter((e) => !oldIds.has(e.id))
    const removed = current.expenses.filter((e) => !newIds.has(e.id))
    await Promise.all([
      ...added.map((e) => setDoc(doc(db, 'rooms', roomId, 'expenses', e.id), e)),
      ...removed.map((e) => deleteDoc(doc(db, 'rooms', roomId, 'expenses', e.id))),
    ])
    return
  }

  if (key === 'members') {
    // Never remove yourself (you would lose access to your own room)
    const members = value.some((m) => m.id === uid)
      ? value
      : [...value, current.members.find((m) => m.id === uid)].filter(Boolean)
    const ids = new Set(members.map((m) => m.id))
    const memberIds = current.room.memberIds.filter((id) => ids.has(id))
    await updateDoc(roomRef, { members, memberIds })
    return
  }

  if (key === 'room') {
    const { name, place, roomNo, currency, code } = value
    // New room code: register the new one, remove the old one
    if (code !== current.room.code) {
      await setDoc(doc(db, 'roomCodes', code), { roomId })
      await deleteDoc(doc(db, 'roomCodes', current.room.code)).catch(() => {})
    }
    await updateDoc(roomRef, { name, place, roomNo, currency, code })
    return
  }

  // categories, jobs
  await updateDoc(roomRef, { [key]: value })
}
