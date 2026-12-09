import { NextRequest, NextResponse } from 'next/server'

const defaultBackend =
  process.env.NODE_ENV === 'production'
    ? 'https://api.hestiiarestaurant.com'
    : 'http://localhost:5000'

const backendOrigin = (process.env.BACKEND_URL || defaultBackend).replace(/\/$/, '')

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params
  const rawPath = path.join('/')
  const versionedPath = rawPath.startsWith('v1/') || rawPath === 'v1' ? rawPath : `v1/${rawPath}`
  const targetUrl = `${backendOrigin}/api/${versionedPath}${req.nextUrl.search}`

  // Forward essential headers WITHOUT browser Origin/Host so backend CORS never rejects same-origin proxy calls
  const forwardHeaders = new Headers()
  const allowedForwardHeaders = [
    'content-type',
    'accept',
    'authorization',
    'cookie',
    'x-guest-id',
    'x-requested-with',
  ]

  for (const key of allowedForwardHeaders) {
    const val = req.headers.get(key)
    if (val) {
      forwardHeaders.set(key, val)
    }
  }

  let body: ArrayBuffer | undefined
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const buf = await req.arrayBuffer()
    if (buf.byteLength > 0) {
      body = buf
    }
  }

  try {
    const backendRes = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body,
      redirect: 'manual',
    })

    const resHeaders = new Headers()
    const contentType = backendRes.headers.get('content-type')
    if (contentType) {
      resHeaders.set('content-type', contentType)
    }

    // Preserve Set-Cookie headers (e.g. hestiia_guest_id)
    const setCookies =
      typeof backendRes.headers.getSetCookie === 'function'
        ? backendRes.headers.getSetCookie()
        : []
    for (const cookie of setCookies) {
      // Strip Domain attribute so cookie binds cleanly to frontend domain
      const cleanedCookie = cookie.replace(/;\s*Domain=[^;]+/gi, '')
      resHeaders.append('set-cookie', cleanedCookie)
    }

    const resBuffer = await backendRes.arrayBuffer()
    return new NextResponse(resBuffer, {
      status: backendRes.status,
      headers: resHeaders,
    })
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: err?.message || 'Unable to reach Hestiiya backend API.',
      },
      { status: 502 }
    )
  }
}

export const GET = proxyRequest
export const POST = proxyRequest
export const PUT = proxyRequest
export const PATCH = proxyRequest
export const DELETE = proxyRequest
export const OPTIONS = proxyRequest
