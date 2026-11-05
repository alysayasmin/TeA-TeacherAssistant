import { combineReducers, configureStore } from '@reduxjs/toolkit'
import auth from '../features/auth/authSlice'
import courses from '../features/courses/courseSlice'
import materials from '../features/materials/materialSlice'
import enrollment from '../features/enrollment/enrollmentSlice'
import ai from '../features/ai/aiSlice'
import chat from '../features/chat/chatSlice'
import admin from '../features/admin/adminSlice'
const combined = combineReducers({ auth, courses, materials, enrollment, ai, chat, admin })
const reducer = (state, action) => combined(action.type === 'auth/logout' ? undefined : state, action)
export const store = configureStore({ reducer })
