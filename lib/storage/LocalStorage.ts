
import { StorageProvider } from './StorageProvider'
import fs from 'fs'
import path from 'path'
import { promisify } from 'util'

const mkdir = promisify(fs.mkdir)
const writeFile = promisify(fs.writeFile)
const unlink = promisify(fs.unlink)
const readFile = promisify(fs.readFile)

export class LocalStorageProvider implements StorageProvider {
  private baseDir: string
  private privateDir: string
  private baseUrl: string

  constructor() {
    this.baseDir = path.join(process.cwd(), 'public', 'uploads')
    this.privateDir = path.join(process.cwd(), '.private-uploads')
    this.baseUrl = '/uploads'

    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true })
    }

    if (!fs.existsSync(this.privateDir)) {
      fs.mkdirSync(this.privateDir, { recursive: true })
    }
  }

  private validateKey(key: string): string {
    if (
      !key ||
      key.startsWith('/') ||
      key.includes('\\') ||
      key.includes('\0') ||
      key.split('/').some(
        (part) => !part || part === '.' || part === '..'
      )
    ) {
      throw new Error('Invalid storage key')
    }

    return key
  }

  private resolvePath(baseDir: string, key: string): string {
    const safeKey = this.validateKey(key)
    const fullPath = path.resolve(baseDir, safeKey)
    const rootPath = path.resolve(baseDir)

    if (!fullPath.startsWith(rootPath + path.sep)) {
      throw new Error('Invalid storage path')
    }

    return fullPath
  }

  private isPrivateKey(key: string): boolean {
    return (
      key.startsWith('proofs/') ||
      key.startsWith('chapters/')
    )
  }

  private storageUrl(key: string): string {
    const safeKey = this.validateKey(key)

    return `/api/storage/${safeKey
      .split('/')
      .map(encodeURIComponent)
      .join('/')}`
  }

  private publicUrl(key: string): string {
    const safeKey = this.validateKey(key)

    return `${this.baseUrl}/${safeKey
      .split('/')
      .map(encodeURIComponent)
      .join('/')}`
  }

  async upload(
    key: string,
    data: Buffer,
    mimeType: string
  ): Promise<string> {
    const safeKey = this.validateKey(key)
    const isPrivate = this.isPrivateKey(safeKey)

    const fullPath = this.resolvePath(
      isPrivate ? this.privateDir : this.baseDir,
      safeKey
    )

    const dir = path.dirname(fullPath)

    if (!fs.existsSync(dir)) {
      await mkdir(dir, { recursive: true })
    }

    await writeFile(fullPath, data)

    return isPrivate
      ? this.storageUrl(safeKey)
      : this.publicUrl(safeKey)
  }

  async getUrl(
    key: string,
    signed = false
  ): Promise<string> {
    const safeKey = this.validateKey(key)

    if (this.isPrivateKey(safeKey) || signed) {
      return this.storageUrl(safeKey)
    }

    return this.publicUrl(safeKey)
  }

  async getSignedUrl(
    key: string,
    expiresIn?: number
  ): Promise<string> {
    const safeKey = this.validateKey(key)

    if (this.isPrivateKey(safeKey)) {
      return this.storageUrl(safeKey)
    }

    return this.publicUrl(safeKey)
  }

  async readPrivateFile(key: string): Promise<Buffer> {
    const safeKey = this.validateKey(key)

    if (!this.isPrivateKey(safeKey)) {
      throw new Error('Private file access denied')
    }

    const fullPath = this.resolvePath(
      this.privateDir,
      safeKey
    )

    return readFile(fullPath)
  }

  async delete(key: string): Promise<void> {
    const safeKey = this.validateKey(key)
    const isPrivate = this.isPrivateKey(safeKey)

    const fullPath = this.resolvePath(
      isPrivate ? this.privateDir : this.baseDir,
      safeKey
    )

    if (fs.existsSync(fullPath)) {
      await unlink(fullPath)
    }
  }
}
    
