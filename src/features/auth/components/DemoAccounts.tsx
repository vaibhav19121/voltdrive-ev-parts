import { env } from '@/app/config/env'
import { Button } from '@/shared/components/ui/button'

const DEMO_PASSWORD = 'Password@123'

const demoAccounts = [
  { label: 'Customer', email: 'customer@voltdrive.dev' },
  { label: 'Admin', email: 'admin@voltdrive.dev' },
  { label: 'Service staff', email: 'service@voltdrive.dev' },
  { label: 'Analyst', email: 'analyst@voltdrive.dev' },
]

/** Only rendered while sign-in is mocked, so demo credentials never ship against a real backend. */
export function DemoAccounts({ onPick }: { onPick: (email: string, password: string) => void }) {
  if (!env.isMocked('auth')) return null
  return (
    <div className="space-y-2 rounded-lg border border-dashed p-3">
      <p className="text-xs text-muted-foreground">
        Mock API is on. Fill in a demo account (password <code className="font-mono">{DEMO_PASSWORD}</code>):
      </p>
      <div className="flex flex-wrap gap-2">
        {demoAccounts.map((account) => (
          <Button
            key={account.email}
            type="button"
            size="xs"
            variant="secondary"
            onClick={() => onPick(account.email, DEMO_PASSWORD)}
          >
            {account.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
