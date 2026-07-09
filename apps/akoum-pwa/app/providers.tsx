'use client'

import { ChakraProvider } from '@chakra-ui/react'
import theme from '../theme/theme'
import { CacheProvider } from '@chakra-ui/next-js'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CacheProvider>
      <ChakraProvider theme={theme}>
        {children}
      </ChakraProvider>
    </CacheProvider>
  )
}