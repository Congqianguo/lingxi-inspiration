import { defineStore } from 'pinia'
import { ref } from 'vue'
import { setAuthToken } from '@shared/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref<any>(null)

  const isLoggedIn = () => !!token.value

  const login = (newToken: string, newUser: any) => {
    token.value = newToken
    user.value = newUser
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setAuthToken(newToken)
  }

  const logout = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setAuthToken(null)
  }

  const loadUser = () => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      user.value = JSON.parse(savedUser)
    }
    if (token.value) {
      setAuthToken(token.value)
    }
  }

  return {
    token,
    user,
    isLoggedIn,
    login,
    logout,
    loadUser,
  }
})