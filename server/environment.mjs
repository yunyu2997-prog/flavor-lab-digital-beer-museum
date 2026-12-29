import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// 只读取应用目录内的配置。操作系统及容器显式传入的变量优先。
const envFile = fileURLToPath(new URL('../.env', import.meta.url))
if (existsSync(envFile)) process.loadEnvFile(envFile)
