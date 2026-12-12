'use client'

import { useState } from 'react'
import { Provider } from 'react-redux'

import { makeStore } from '@/redux/store'

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  // One store per app instance, created once
  const [store] = useState(makeStore)

  return (
    <Provider store={store}>
      {children}
    </Provider>
  )
}
