'use client'

import { Button, Box, Heading, Text, VStack, Container } from '@chakra-ui/react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  const goToDashboard = () => {
    router.push('/dashboard')
  }

  return (
    <Container maxW="container.lg" py={10}>
      <VStack spacing={8} align="center" minH="80vh" justify="center">
        <Box textAlign="center">
          <Heading 
            as="h1" 
            size="4xl"
            bgGradient="linear(to-r, blue.400, blue.600)"
            bgClip="text"
            fontWeight="extrabold"
          >
            AKOUM V2
          </Heading>
          <Text fontSize="xl" color="gray.600" mt={4}>
            Votre assistante de direction IA
          </Text>
          <Text fontSize="md" color="gray.500" mt={2}>
            Centre de commandement mobile
          </Text>
        </Box>
        
        <Button 
          size="lg" 
          colorScheme="blue"
          onClick={goToDashboard}
        >
          Accéder au tableau de bord
        </Button>
        
        <Text fontSize="sm" color="gray.400" mt={8}>
          Version 2.0 • Propulsé par Chakra UI
        </Text>
      </VStack>
    </Container>
  )
}