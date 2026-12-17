import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api, { apiError } from '../../services/api'
const call = (name, fn) => createAsyncThunk(`enrollment/${name}`, async (p, { rejectWithValue }) => { try { return await fn(p) } catch (e) { return rejectWithValue(apiError(e)) } })
export const fetchStudents = call('students', async id => (await api.get(`/courses/${id}/students`)).data)
export const enrollCourse = call('enroll', async code => (await api.post('/courses/join', { courseCode: code })).data)
export const unenrollCourse = call('unenroll', async id => { await api.delete(`/courses/${id}/enroll`); return id })
const slice = createSlice({
  name: 'enrollment', initialState: { students: [], loading: false, error: null }, reducers: {}, extraReducers: b => {
    ;[fetchStudents, enrollCourse, unenrollCourse].forEach(t => b.addCase(t.pending, s => { s.loading = true; s.error = null }).addCase(t.rejected, (s, a) => { s.loading = false; s.error = a.payload }))
    b.addCase(fetchStudents.fulfilled, (s, a) => { s.loading = false; s.students = a.payload }).addCase(enrollCourse.fulfilled, s => { s.loading = false }).addCase(unenrollCourse.fulfilled, s => { s.loading = false })
  }
})
export default slice.reducer
