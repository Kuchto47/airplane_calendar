import { Button } from "@/components/ui/button"
import { PILOT_TABLE } from "@/lib/supabase/dbSchema"
import { dbClient } from "@/lib/supabase/serverClient"

export default async function Page() {
  const { data, error } = await dbClient.from(PILOT_TABLE).select('*')

  if (error) console.error("Unable to read piltos!")

  return (
    <div className="flex min-h-svh p-6">
      <div className="flex max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
        <div>
          <h1 className="font-medium">Project ready!</h1>
          <p>You may now add components and start building.</p>
          <p>We&apos;ve already added the button component for you.</p>
          <Button className="mt-2">Button</Button>
        </div>
        <div className="font-mono text-xs text-muted-foreground">
          (Press <kbd>d</kbd> to toggle dark mode)
        </div>
        <br/>
        <div>Pilots available: {data?.map(d => d.name)}</div>
      </div>
    </div>
  )
}
