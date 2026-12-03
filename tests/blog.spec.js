import { expect, test } from '@playwright/test'

test('renders all three posts', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Weekend Notes' })).toBeVisible()
  for (const title of ['A slow Saturday', 'Rainy day reading', 'The window garden']) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
  }
})

test('expands and collapses a post', async ({ page }) => {
  await page.goto('/')
  const post = page.getByRole('article', { name: 'A slow Saturday' })
  const body = post.getByText('I left my phone at home', { exact: false })

  await test.step('Expand the first post', async () => {
    await expect(body).toBeHidden()
    await post.getByRole('button', { name: 'Read more' }).click()
    await expect(body).toBeVisible({ timeout: 3000 })
  })

  await test.step('Collapse the first post', async () => {
    await post.getByRole('button', { name: 'Read less' }).click()
    await expect(body).toBeHidden()
  })
})
