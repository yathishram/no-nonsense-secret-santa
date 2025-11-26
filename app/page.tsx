import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
          🎅 Secret Santa
        </h1>
        <p className="text-center text-gray-600 mb-8">
          No nonsense, just gifting
        </p>

        <div className="space-y-4">
          <Link
            href="/auth/login"
            className="block w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg text-center transition"
          >
            Login
          </Link>

          <Link
            href="/auth/register"
            className="block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg text-center transition"
          >
            Create Account
          </Link>
        </div>
      </div>
    </main>
  )
}
