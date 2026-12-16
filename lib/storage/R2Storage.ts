
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { StorageProvider } from './StorageProvider'

function validateKey(key: string): string {
  if (
    !key ||
    key.startsWith('/') ||
    key.includes('\\') ||
    key.split('/').some(
      (part) => !part || part === '.' || part === '..'
    )
  ) {
    throw new Error('Invalid storage key')
  }

  return key
}

function storageRoute(key: string): string {
  return `/api/storage/${validateKey(key)
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`
}

function mustUseProtectedRoute(key: string): boolean {
  return (
    key.startsWith('proofs/') ||
    key.startsWith('chapters/')
  )
}

export class R2StorageProvider implements StorageProvider {
  private client: S3Client
  private bucket: string
  private publicUrl: string

  constructor() {
    const accountId = process.env.R2_ACCOUNT_ID
    const accessKeyId = process.env.R2_ACCESS_KEY_ID
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY

    if (!accountId || !accessKeyId || !secretAccessKey) {
      throw new Error('R2 credentials not configured')
    }

    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    })

    this.bucket = process.env.R2_BUCKET_NAME || 'ellaria'
    this.publicUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/+$/, '')
  }

  async upload(
    key: string,
    data: Buffer,
    mimeType: string
  ): Promise<string> {
    const safeKey = validateKey(key)

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: safeKey,
        Body: data,
        ContentType: mimeType,
      })
    )

    if (mustUseProtectedRoute(safeKey)) {
      return storageRoute(safeKey)
    }

    return this.publicUrl
      ? `${this.publicUrl}/${safeKey.split('/').map(encodeURIComponent).join('/')}`
      : storageRoute(safeKey)
  }

  async getUrl(
    key: string,
    signed = false
  ): Promise<string> {
    const safeKey = validateKey(key)

    if (mustUseProtectedRoute(safeKey)) {
      return storageRoute(safeKey)
    }

    if (signed) {
      return this.getSignedUrl(safeKey)
    }

    return this.publicUrl
      ? `${this.publicUrl}/${safeKey.split('/').map(encodeURIComponent).join('/')}`
      : storageRoute(safeKey)
  }

  async getSignedUrl(
    key: string,
    expiresIn = 300
  ): Promise<string> {
    const safeKey = validateKey(key)

    const duration = Math.min(
      Math.max(Math.floor(expiresIn), 1),
      3600
    )

    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: safeKey,
      }),
      { expiresIn: duration }
    )
  }

  async delete(key: string): Promise<void> {
    const safeKey = validateKey(key)

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: safeKey,
      })
    )
  }
}
    
