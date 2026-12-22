declare module 'cloudflare:workers' {
  export const env: {
    PAYLOAD_SECRET: string
    PAYLOAD_PUBLIC_SERVER_URL: string
    DB: any
    MEDIA: any
  }
}
