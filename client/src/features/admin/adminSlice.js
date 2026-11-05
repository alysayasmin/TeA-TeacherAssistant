import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api, { apiError } from '../../services/api'
const thunk = (name, fn) => createAsyncThunk(`admin/${name}`, async (payload, { rejectWithValue }) => { try { return await fn(payload) } catch (error) { return rejectWithValue(apiError(error)) } })
export const fetchTeachers = thunk('fetchTeachers', async () => (await api.get('/admin/teachers')).data)
export const createTeacher = thunk('createTeacher', async (data) => (await api.post('/admin/teachers', data)).data)
export const updateTeacher = thunk('updateTeacher', async ({ id, data }) => (await api.put(`/admin/teachers/${id}`, data)).data)
export const deleteTeacher = thunk('deleteTeacher', async id => { await api.delete(`/admin/teachers/${id}`); return id })
const slice = createSlice({
  name: 'admin', initialState: { teachers: [], loading: false, error: null }, reducers: { clearAdminError: s => { s.error = null } }, extraReducers: builder => {
    ;[fetchTeachers, createTeacher, updateTeacher, deleteTeacher].forEach(action => builder.addCase(action.pending, s => { s.loading = true; s.error = null }).addCase(action.rejected, (s, a) => { s.loading = false; s.error = a.payload }))
    builder.addCase(fetchTeachers.fulfilled, (s, a) => { s.loading = false; s.teachers = a.payload }).addCase(createTeacher.fulfilled, (s, a) => { s.loading = false; s.teachers.push(a.payload) }).addCase(updateTeacher.fulfilled, (s, a) => { s.loading = false; s.teachers = s.teachers.map(item => item.id === a.payload.id ? a.payload : item) }).addCase(deleteTeacher.fulfilled, (s, a) => { s.loading = false; s.teachers = s.teachers.filter(item => item.id !== a.payload) })
  }
})
export const { clearAdminError } = slice.actions
export default slice.reducer
