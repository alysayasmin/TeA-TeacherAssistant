import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api, { apiError } from '../../services/api'
export const generateMaterial = createAsyncThunk('ai/generate', async ({ courseId, data }, { rejectWithValue }) => { try { return (await api.post(`/courses/${courseId}/generate-material`, data)).data.data } catch (e) { return rejectWithValue(apiError(e)) } })
export const askTea = createAsyncThunk('ai/ask', async (data, { rejectWithValue }) => { try { return (await api.post('/ask-tea', data)).data.data } catch (e) { return rejectWithValue(apiError(e)) } })
const slice = createSlice({
  name: 'ai', initialState: { draft: null, messages: [], loading: false, error: null }, reducers: { clearDraft: s => { s.draft = null; s.error = null }, clearConversation: s => { s.messages = []; s.error = null } }, extraReducers: b => {
    b.addCase(generateMaterial.pending, s => { s.loading = true; s.error = null }).addCase(generateMaterial.fulfilled, (s, a) => { s.loading = false; s.draft = a.payload }).addCase(generateMaterial.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(askTea.pending, (s, a) => { s.loading = true; s.error = null; s.messages.push({ id: `q-${Date.now()}`, role: 'student', text: a.meta.arg.question }) }).addCase(askTea.fulfilled, (s, a) => { s.loading = false; s.messages.push({ id: a.payload.id, role: 'tea', text: a.payload.answer }) }).addCase(askTea.rejected, (s, a) => { s.loading = false; s.error = a.payload })
  }
})
export const { clearDraft, clearConversation } = slice.actions
export default slice.reducer
