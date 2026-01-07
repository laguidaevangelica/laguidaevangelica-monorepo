import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper function to get OAuth2 access token for FCM v1
async function getAccessToken(serviceAccount: any): Promise<string> {
  const header = {
    alg: 'RS256',
    typ: 'JWT'
  }

  const now = Math.floor(Date.now() / 1000)
  const expiry = now + 3600

  const claimSet = {
    iss: serviceAccount.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    exp: expiry,
    iat: now
  }

  // Import JWT signing
  const encoder = new TextEncoder()
  const importedKey = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(serviceAccount.private_key),
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['sign']
  )

  const headerBase64 = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const claimSetBase64 = btoa(JSON.stringify(claimSet)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const signatureInput = `${headerBase64}.${claimSetBase64}`

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    importedKey,
    encoder.encode(signatureInput)
  )

  const signatureBase64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')

  const jwt = `${signatureInput}.${signatureBase64}`

  // Exchange JWT for access token
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  })

  const tokenData = await tokenResponse.json()
  return tokenData.access_token
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const pemContents = pem
    .replace('-----BEGIN PRIVATE KEY-----', '')
    .replace('-----END PRIVATE KEY-----', '')
    .replace(/\s/g, '')

  const binaryString = atob(pemContents)
  const bytes = new Uint8Array(binaryString.length)
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }
  return bytes.buffer
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    const { notificationId } = await req.json()

    if (!notificationId) {
      throw new Error('notificationId is required')
    }

    console.log('Processing notification:', notificationId)

    // Get notification details
    const { data: notification, error: notificationError } = await supabaseClient
      .from('notifications')
      .select('*')
      .eq('id', notificationId)
      .single()

    if (notificationError) throw notificationError
    if (!notification) throw new Error('Notification not found')

    console.log('Notification details:', notification)

    // Update notification status to sending
    await supabaseClient
      .from('notifications')
      .update({ status: 'sending' })
      .eq('id', notificationId)

    // Get target users based on target_audience
    let userIds = []

    if (notification.target_audience === 'all') {
      // Get all users with FCM tokens
      const { data: tokens, error: tokensError } = await supabaseClient
        .from('fcm_tokens')
        .select('user_id')

      if (tokensError) throw tokensError
      userIds = [...new Set(tokens?.map(t => t.user_id) || [])]
    } else {
      // Get users with specific permissions
      const { data: permissions, error: permissionsError } = await supabaseClient
        .from('user_permissions')
        .select('"USER_ID"')
        .eq('ACTIVE', true)
        .eq('PERMISSION', notification.target_audience.toUpperCase())

      if (permissionsError) throw permissionsError

      // Add hardcoded super admin
      if (notification.target_audience === 'sadmin' || notification.target_audience === 'admin') {
        const { data: sadmin, error: sadminError } = await supabaseClient
          .from('profiles')
          .select('id')
          .eq('email', 'scarioti@gmail.com')
          .single()

        if (!sadminError && sadmin) {
          userIds.push(sadmin.id)
        }
      }

      userIds.push(...(permissions?.map(p => p.USER_ID) || []))
      userIds = [...new Set(userIds)] // Remove duplicates
    }

    console.log(`Found ${userIds.length} target users`)

    // Get FCM tokens for target users
    const { data: fcmTokens, error: tokensError } = await supabaseClient
      .from('fcm_tokens')
      .select('*')
      .in('user_id', userIds)

    if (tokensError) throw tokensError

    console.log(`Found ${fcmTokens?.length || 0} FCM tokens`)

    if (!fcmTokens || fcmTokens.length === 0) {
      // No tokens to send to
      await supabaseClient
        .from('notifications')
        .update({
          status: 'sent',
          sent_at: new Date().toISOString(),
          recipients_count: 0,
          success_count: 0,
          failure_count: 0
        })
        .eq('id', notificationId)

      return new Response(
        JSON.stringify({
          success: true,
          message: 'No tokens found for target audience',
          recipients: 0
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // Get Firebase service account credentials
    const serviceAccountJson = Deno.env.get('FIREBASE_SERVICE_ACCOUNT')
    if (!serviceAccountJson) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT not configured')
    }

    const serviceAccount = JSON.parse(serviceAccountJson)
    const projectId = serviceAccount.project_id

    // Get OAuth2 access token
    console.log('Getting OAuth2 access token...')
    const accessToken = await getAccessToken(serviceAccount)

    let successCount = 0
    let failureCount = 0
    const deliveries = []

    // Send notifications via FCM v1 API
    for (const tokenData of fcmTokens) {
      try {
        const message = {
          message: {
            token: tokenData.token,
            notification: {
              title: notification.title,
              body: notification.body,
              ...(notification.image_url && { image: notification.image_url })
            },
            data: {
              ...(notification.link_url && { link_url: notification.link_url }),
              notification_id: notificationId,
              timestamp: new Date().toISOString()
            },
            android: {
              priority: 'high'
            },
            webpush: {
              headers: {
                Urgency: 'high'
              }
            }
          }
        }

        const fcmResponse = await fetch(
          `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(message)
          }
        )

        const fcmResult = await fcmResponse.json()

        if (fcmResponse.ok) {
          successCount++
          deliveries.push({
            notification_id: notificationId,
            user_id: tokenData.user_id,
            fcm_token_id: tokenData.id,
            status: 'sent',
            sent_at: new Date().toISOString()
          })
        } else {
          failureCount++
          const errorMessage = fcmResult.error?.message || 'Unknown error'
          deliveries.push({
            notification_id: notificationId,
            user_id: tokenData.user_id,
            fcm_token_id: tokenData.id,
            status: 'failed',
            error_message: errorMessage,
            sent_at: new Date().toISOString()
          })

          // Remove invalid tokens
          const errorCode = fcmResult.error?.details?.[0]?.errorCode || fcmResult.error?.status
          if (errorCode === 'UNREGISTERED' || errorCode === 'INVALID_ARGUMENT') {
            await supabaseClient
              .from('fcm_tokens')
              .delete()
              .eq('id', tokenData.id)
            console.log(`Removed invalid token: ${tokenData.id}`)
          }
        }
      } catch (error) {
        failureCount++
        deliveries.push({
          notification_id: notificationId,
          user_id: tokenData.user_id,
          fcm_token_id: tokenData.id,
          status: 'failed',
          error_message: error.message,
          sent_at: new Date().toISOString()
        })
        console.error(`Error sending to token ${tokenData.id}:`, error)
      }
    }

    // Save delivery records
    if (deliveries.length > 0) {
      await supabaseClient
        .from('notification_deliveries')
        .insert(deliveries)
    }

    // Update notification with final stats
    await supabaseClient
      .from('notifications')
      .update({
        status: 'sent',
        sent_at: new Date().toISOString(),
        recipients_count: fcmTokens.length,
        success_count: successCount,
        failure_count: failureCount
      })
      .eq('id', notificationId)

    console.log(`Notification sent: ${successCount} success, ${failureCount} failed`)

    return new Response(
      JSON.stringify({
        success: true,
        recipients: fcmTokens.length,
        successCount,
        failureCount
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})
