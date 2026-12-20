import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import assert from 'node:assert/strict'
const server = spawn(process.execPath,['server.mjs'],{cwd:'extracted',stdio:['ignore','pipe','inherit']})
let browser
try {
  const users = new Map()
  for await (const line of createInterface({input:server.stdout})) {
    const [id,password] = line.split(' ')
    if (id !== 'Open') users.set(id,password)
    if (users.size === 3) break
  }
  assert.equal(users.size,3)
  browser = await chromium.launch({executablePath:process.env.CHROME_PATH})
  for (const [id,password] of users) {
    const page = await browser.newPage()
    page.setDefaultTimeout(8000)
    await page.goto('http://127.0.0.1:4173')
    await page.getByLabel('User ID').fill(id)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button',{name:'Sign in'}).click()
    await page.locator('[title="Sign out"]').waitFor()
    assert.equal(await page.getByText('Reset Demo Records',{exact:true}).count(),id==='ADMIN'?1:0)
    await page.locator('[title="Sign out"]').click()
    await page.getByLabel('User ID').waitFor()
    console.log(id,'login and logout passed')
    await page.close()
  }
} finally {
  await browser?.close()
  server.kill()
}
