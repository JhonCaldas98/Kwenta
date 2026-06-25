import { AccountForm } from '@/components/accounts/AccountForm'

export default function NewAccountPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Nueva cuenta</h1>
      <AccountForm />
    </div>
  )
}
