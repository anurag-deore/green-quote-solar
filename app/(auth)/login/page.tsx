import Link from 'next/link'

import LoginForm from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <div className='flex min-h-screen items-center justify-center'>
      <div className='w-full max-w-md space-y-6 p-6'>
        <div className='text-center'>
          <h1 className='text-2xl font-bold'>Welcome back</h1>
          <p className='text-muted-foreground'>Sign in to your account</p>
        </div>

        <LoginForm />

        <div className='text-center'>
          <p className='text-muted-foreground text-sm'>
            Don&apos;t have an account?{' '}
            <Link href='/register' className='text-chart-2 hover:underline'>
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
