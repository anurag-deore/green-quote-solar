import Link from 'next/link'
import RegisterForm from '@/components/auth/register-form'

export default function RegisterPage() {
  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="text-muted-foreground">Get started with your solar quote today</p>
      </div>

      <RegisterForm />

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="text-chart-2 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
