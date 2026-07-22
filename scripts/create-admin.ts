// 创建管理员账号脚本
import bcrypt from 'bcryptjs'
import { writeFileSync } from 'fs'

async function createAdminUser() {
  const password = 'admin123' // 管理员密码
  const passwordHash = await bcrypt.hash(password, 10)
  
  const adminUser = [{
    id: 'admin-001',
    username: 'admin',
    email: 'admin@example.com',
    password_hash: passwordHash,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }]
  
  writeFileSync('data/users.json', JSON.stringify(adminUser, null, 2))
  console.log('管理员账号创建成功！')
  console.log('用户名: admin')
  console.log('邮箱: admin@example.com')
  console.log('密码: admin123')
}

createAdminUser()