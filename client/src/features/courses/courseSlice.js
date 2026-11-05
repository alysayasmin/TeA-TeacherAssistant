import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api, { apiError } from '../../services/api'

const thunk = (name, request) => createAsyncThunk(`courses/${name}`, async (payload, { rejectWithValue }) => {
  try { return await request(payload) } catch (e) { return rejectWithValue(apiError(e)) }
})
export const fetchCourses = thunk('fetchAll', async () => (await api.get('/courses')).data)
export const fetchCourse = thunk('fetchOne', async (id) => (await api.get(`/courses/${id}`)).data)
export const createCourse = thunk('create', async (data) => (await api.post('/courses', data)).data)
export const updateCourse = thunk('update', async ({ id, data }) => (await api.put(`/courses/${id}`, data)).data)
export const deleteCourse = thunk('delete', async (id) => { await api.delete(`/courses/${id}`); return id })
export const uploadThumbnail = thunk('thumbnail', async ({ id, file }) => {
  const form = new FormData(); form.append('image', file)
  return (await api.post(`/courses/${id}/thumbnail`, form)).data.data
})

const slice = createSlice({
  name: 'courses', initialState: { data: [], selected: null, loading: false, error: null }, reducers: { clearCourseError: (s) => { s.error = null } }, extraReducers: (b) => {
    const all = [fetchCourses, fetchCourse, createCourse, updateCourse, deleteCourse, uploadThumbnail]
    all.forEach((t) => b.addCase(t.pending, (s) => { s.loading = true; s.error = null }).addCase(t.rejected, (s, a) => { s.loading = false; s.error = a.payload }))
    b.addCase(fetchCourses.fulfilled, (s, a) => { s.loading = false; s.data = a.payload })
      .addCase(fetchCourse.fulfilled, (s, a) => { s.loading = false; s.selected = a.payload })
      .addCase(createCourse.fulfilled, (s, a) => { s.loading = false; s.data.push(a.payload) })
      .addCase(updateCourse.fulfilled, (s, a) => { s.loading = false; s.data = s.data.map(x => x.id === a.payload.id ? a.payload : x); s.selected = a.payload })
      .addCase(deleteCourse.fulfilled, (s, a) => { s.loading = false; s.data = s.data.filter(x => x.id !== a.payload) })
      .addCase(uploadThumbnail.fulfilled, (s, a) => { s.loading = false; const patch = a.payload; s.data = s.data.map(x => x.id === patch.id ? { ...x, ...patch } : x); if (s.selected?.id === patch.id) s.selected = { ...s.selected, ...patch } })
  }
})
export const { clearCourseError } = slice.actions
export default slice.reducer
