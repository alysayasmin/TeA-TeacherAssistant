import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api, { apiError } from '../../services/api'
export const fetchChats = createAsyncThunk('chat/fetch', async (_, { rejectWithValue }) => { try { return (await api.get('/chats')).data } catch (e) { return rejectWithValue(apiError(e)) } })
const slice = createSlice({ name: 'chat', initialState: { data: [], loading: false, error: null }, reducers: {}, extraReducers: b => b.addCase(fetchChats.pending, s => { s.loading = true; s.error = null }).addCase(fetchChats.fulfilled, (s, a) => { s.loading = false; s.data = a.payload }).addCase(fetchChats.rejected, (s, a) => { s.loading = false; s.error = a.payload }) })
export default slice.reducer
