import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api, { apiError } from '../../services/api'

export const registerStudent = createAsyncThunk('auth/registerStudent', async (payload, { rejectWithValue }) => {
  try { return (await api.post('/register', payload)).data } catch (e) { return rejectWithValue(apiError(e)) }
})
export const registerStudentWithGoogle = createAsyncThunk('auth/registerGoogle', async (credential, { rejectWithValue }) => {
  try { return (await api.post('/register/google', { credential })).data } catch (e) { return rejectWithValue(apiError(e)) }
})
export const login = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try { return (await api.post('/login', payload)).data } catch (e) { return rejectWithValue(apiError(e)) }
})
export const googleLogin = createAsyncThunk('auth/googleLogin', async (credential, { rejectWithValue }) => {
  try { return (await api.post('/login/google', { credential })).data } catch (e) { return rejectWithValue(apiError(e)) }
})
export const fetchProfile = createAsyncThunk('auth/profile', async (_, { rejectWithValue }) => {
  try { return (await api.get('/profile')).data.user } catch (e) { return rejectWithValue(apiError(e)) }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: false, initialized: !localStorage.getItem('access_token'), error: null, registered: false },
  reducers: {
    logout(state) { localStorage.removeItem('access_token'); state.user = null; state.error = null },
    clearAuthStatus(state) { state.error = null; state.registered = false },
  },
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null }
    const failed = (state, action) => { state.loading = false; state.error = action.payload }
    const loggedIn = (state, action) => { state.loading = false; state.user = action.payload.user; localStorage.setItem('access_token', action.payload.access_token) }
    builder
      .addCase(registerStudent.pending, pending).addCase(registerStudent.fulfilled, (s) => { s.loading = false; s.registered = true }).addCase(registerStudent.rejected, failed)
      .addCase(registerStudentWithGoogle.pending, pending).addCase(registerStudentWithGoogle.fulfilled, (s) => { s.loading = false; s.registered = true }).addCase(registerStudentWithGoogle.rejected, failed)
      .addCase(login.pending, pending).addCase(login.fulfilled, loggedIn).addCase(login.rejected, failed)
      .addCase(googleLogin.pending, pending).addCase(googleLogin.fulfilled, loggedIn).addCase(googleLogin.rejected, failed)
      .addCase(fetchProfile.pending, (s) => { s.initialized = false })
      .addCase(fetchProfile.fulfilled, (s, a) => { s.user = a.payload; s.initialized = true })
      .addCase(fetchProfile.rejected, (s) => { localStorage.removeItem('access_token'); s.user = null; s.initialized = true; s.error = null })
  },
})
export const { logout, clearAuthStatus } = authSlice.actions
export default authSlice.reducer
export const register = registerStudent
