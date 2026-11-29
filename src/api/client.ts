import axios from 'axios'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || 'https://dummyjson.com',
  timeout: 10_000,
})
