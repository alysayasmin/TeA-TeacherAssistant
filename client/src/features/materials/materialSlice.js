import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api, { apiError } from '../../services/api'
const thunk = (name, request) => createAsyncThunk(`materials/${name}`, async (payload, { rejectWithValue }) => { try { return await request(payload) } catch (e) { return rejectWithValue(apiError(e)) } })
export const fetchMaterials = thunk('fetchAll', async (courseId) => (await api.get(`/courses/${courseId}/materials`)).data)
export const fetchMaterial = thunk('fetchOne', async (id) => (await api.get(`/materials/${id}`)).data)
export const createMaterial = thunk('create', async ({ courseId, data }) => (await api.post(`/courses/${courseId}/materials`, data)).data)
export const updateMaterial = thunk('update', async ({ id, data }) => (await api.put(`/materials/${id}`, data)).data)
export const deleteMaterial = thunk('delete', async (id) => { await api.delete(`/materials/${id}`); return id })
export const uploadMaterialFile = thunk('upload', async ({ id, file }) => { const form = new FormData(); form.append('file', file); return (await api.post(`/materials/${id}/file`, form)).data.data })
const slice = createSlice({
  name: 'materials', initialState: { data: [], selected: null, loading: false, error: null }, reducers: {}, extraReducers: (b) => {
    const all = [fetchMaterials, fetchMaterial, createMaterial, updateMaterial, deleteMaterial, uploadMaterialFile]
    all.forEach(t => b.addCase(t.pending, s => { s.loading = true; s.error = null }).addCase(t.rejected, (s, a) => { s.loading = false; s.error = a.payload }))
    b.addCase(fetchMaterials.fulfilled, (s, a) => { s.loading = false; s.data = a.payload }).addCase(fetchMaterial.fulfilled, (s, a) => { s.loading = false; s.selected = a.payload })
      .addCase(createMaterial.fulfilled, (s, a) => { s.loading = false; s.data.push(a.payload) }).addCase(updateMaterial.fulfilled, (s, a) => { s.loading = false; s.data = s.data.map(x => x.id === a.payload.id ? a.payload : x); s.selected = a.payload })
      .addCase(deleteMaterial.fulfilled, (s, a) => { s.loading = false; s.data = s.data.filter(x => x.id !== a.payload) }).addCase(uploadMaterialFile.fulfilled, (s, a) => { s.loading = false; s.data = s.data.map(x => x.id === a.payload.id ? { ...x, ...a.payload } : x); if (s.selected?.id === a.payload.id) s.selected = { ...s.selected, ...a.payload } })
  }
})
export default slice.reducer
