// @ts-nocheck
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Resend } from 'https://esm.sh/resend@2.0.0'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL')!
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
        const resendApiKey = Deno.env.get('RESEND_API_KEY')!

        const supabase = createClient(supabaseUrl, supabaseServiceKey)
        const resend = new Resend(resendApiKey)

        // Get current time and 16 minutes from now (in UTC)
        const now = new Date()
        const sixteenMinutesFromNow = new Date(now.getTime() + 16 * 60 * 1000)

        // Find tasks that:
        // 1. Are pending
        // 2. Start between NOW and 16 minutes from now (robust for cron delays)
        // 3. Haven't been reminded yet
        const { data: tasks, error: fetchError } = await supabase
            .from('tasks')
            .select('*, created_by')
            .eq('status', 'pending')
            .eq('reminder_sent', false)
            .gte('start_time', now.toISOString())
            .lt('start_time', sixteenMinutesFromNow.toISOString())

        if (fetchError) {
            console.error('Error fetching tasks:', fetchError)
            return new Response(JSON.stringify({ error: fetchError.message }), {
                status: 500,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
        }

        if (!tasks || tasks.length === 0) {
            return new Response(JSON.stringify({ message: 'No reminders to send' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
        }

        const remindersent = []

        for (const task of tasks) {
            // Get user email from auth.users
            const { data: userData, error: userError } = await supabase.auth.admin.getUserById(task.created_by)

            if (userError || !userData?.user?.email) {
                console.error('Could not get user email for task:', task.id)
                continue
            }

            const userEmail = userData.user.email

            // Format start time to Bangladesh time (UTC+6)
            const startTime = new Date(task.start_time)
            const bdTime = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Asia/Dhaka',
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
            }).format(startTime)

            // Send email via Resend
            const { error: emailError } = await resend.emails.send({
                from: 'Task Comfort <onboarding@resend.dev>',
                to: userEmail,
                subject: `⏰ Reminder: ${task.name} starts in 15 minutes`,
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #f59e0b; margin-bottom: 20px;">⏰ Task Reminder</h2>
            <div style="background: #f8fafc; border-radius: 8px; padding: 20px; border-left: 4px solid #f59e0b;">
              <h3 style="margin: 0 0 10px 0; color: #1e293b;">${task.name}</h3>
              ${task.description ? `<p style="color: #64748b; margin: 0 0 15px 0;">${task.description}</p>` : ''}
              <p style="margin: 0; color: #334155;">
                <strong>Starts at:</strong> ${bdTime}
              </p>
            </div>
            <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">
              This reminder was sent from Task Comfort.
            </p>
          </div>
        `,
            })

            if (emailError) {
                console.error('Error sending email:', emailError)
                continue
            }

            // Mark task as reminded
            await supabase
                .from('tasks')
                .update({ reminder_sent: true })
                .eq('id', task.id)

            remindersent.push({ taskId: task.id, email: userEmail })
        }

        return new Response(
            JSON.stringify({
                message: `Sent ${remindersent.length} reminders`,
                reminders: remindersent
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

    } catch (error) {
        console.error('Error:', error)
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
    }
})
