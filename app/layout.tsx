import { getServerSession } from 'next-auth'
import { authOptions } from './lib/authOptions'
import SessionProvider from './components/SessionProvider'

export const metadata = {
  title: 'Job Tracker AI',
  description: 'Track your job applications with AI insights',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  )
}