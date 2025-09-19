'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { quoteSchema, type QuoteInput } from '@/lib/validations/quote'

export default function QuoteForm() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { data: session } = useSession()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuoteInput>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      email: session?.user?.email || '',
      fullName: session?.user?.name || '',
    },
  })

  const onSubmit = async (data: QuoteInput) => {
    setIsLoading(true)

    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create quote')
      }

      const result = await response.json()
      toast.success('Quote created successfully!')
      router.push(`/quotes/${result.quote.id}`)
    } catch (error) {
      console.error('Failed to create quote:', error)
      toast.error(
        error instanceof Error ? error.message : 'Failed to create quote'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='mx-auto max-w-2xl'>
      <div className='rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800'>
        <div className='mb-6'>
          <h2 className='text-2xl font-bold text-gray-900 dark:text-white'>
            Get Your Solar Quote
          </h2>
          <p className='mt-2 text-gray-600 dark:text-gray-300'>
            Fill out the form below to get personalized solar financing options
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <div className='space-y-2'>
              <label
                htmlFor='fullName'
                className='text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Full Name *
              </label>
              <Input
                id='fullName'
                type='text'
                placeholder='Enter your full name'
                {...register('fullName')}
              />
              {errors.fullName && (
                <p className='text-sm text-red-600'>
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className='space-y-2'>
              <label
                htmlFor='email'
                className='text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Email Address *
              </label>
              <Input
                id='email'
                type='email'
                placeholder='Enter your email'
                {...register('email')}
              />
              {errors.email && (
                <p className='text-sm text-red-600'>{errors.email.message}</p>
              )}
            </div>
          </div>

          <div className='space-y-2'>
            <label
              htmlFor='address'
              className='text-sm font-medium text-gray-700 dark:text-gray-300'
            >
              Property Address *
            </label>
            <Input
              id='address'
              type='text'
              placeholder='Enter your property address'
              {...register('address')}
            />
            {errors.address && (
              <p className='text-sm text-red-600'>{errors.address.message}</p>
            )}
          </div>

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <div className='space-y-2'>
              <label
                htmlFor='monthlyConsumptionKwh'
                className='text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Monthly Energy Usage (kWh) *
              </label>
              <Input
                id='monthlyConsumptionKwh'
                type='number'
                step='0.1'
                min='1'
                max='10000'
                placeholder='e.g., 800'
                {...register('monthlyConsumptionKwh', { valueAsNumber: true })}
              />
              {errors.monthlyConsumptionKwh && (
                <p className='text-sm text-red-600'>
                  {errors.monthlyConsumptionKwh.message}
                </p>
              )}
              <p className='text-xs text-gray-500'>
                Check your electricity bill for average monthly kWh usage
              </p>
            </div>

            <div className='space-y-2'>
              <label
                htmlFor='downPayment'
                className='text-sm font-medium text-gray-700 dark:text-gray-300'
              >
                Down Payment ($) *
              </label>
              <Input
                id='downPayment'
                type='number'
                step='0.01'
                min='0'
                max='1000000'
                placeholder='e.g., 5000'
                {...register('downPayment', { valueAsNumber: true })}
              />
              {errors.downPayment && (
                <p className='text-sm text-red-600'>
                  {errors.downPayment.message}
                </p>
              )}
              <p className='text-xs text-gray-500'>
                Amount you can pay upfront (can be $0)
              </p>
            </div>
          </div>

          <div className='flex justify-end space-x-4 border-t border-gray-200 pt-6 dark:border-gray-700'>
            <Button
              type='button'
              variant='outline'
              onClick={() => router.back()}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              disabled={isLoading}
              className='bg-green-600 hover:bg-green-700'
            >
              {isLoading ? 'Creating Quote...' : 'Get pre-qualification'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
