import { Providers } from './providers'

export const metadata = {
  title: 'AKOUM - Assistant Virtuel V2',
  description: 'La version 2.0 de votre assistant virtuel AKOUM',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}