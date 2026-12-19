import { api, uploadApiFile } from '../../lib/api'

export async function updateProfile({ updates }) {
  const names = { name: 'name', phone_number: 'phoneNumber', campus: 'campus', admission_number: 'admissionNumber',
    year_of_study: 'yearOfStudy', course: 'course', id_number: 'idNumber', student_email: 'studentEmail',
    profile_picture_url: 'profilePictureUrl' }
  const body = Object.fromEntries(Object.entries(updates).map(([key, value]) => [names[key] || key, value]))
  return (await api('/users/me', { method: 'PATCH', body })).user
}

export async function uploadProfilePicture({ file }) {
  const result = await uploadApiFile('/users/me/avatar', file, undefined, file.type)
  return `${result.publicUrl}?t=${Date.now()}`
}
