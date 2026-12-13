import { expect, test } from '#tests/playwright-utils.ts'

test('Search from home page', async ({ page, navigate, insertNewUser }) => {
	const newUser = await insertNewUser()
	await navigate('/')

	// Search for an existing user.
	await page.getByRole('searchbox', { name: /search/i }).fill(newUser.username)
	await page.getByRole('button', { name: /search/i }).click()

	await expect(page.getByText('Epic Notes Users')).toBeVisible()
	const userList = page.getByRole('main').getByRole('list')
	await expect(userList.getByRole('listitem')).toHaveCount(1)
	const profileLink = userList.getByRole('listitem').getByRole('link', {
		name: `${newUser.name || newUser.username} profile`,
	})
	await expect(profileLink).toBeVisible()
	// The username the API returned must be the one this test inserted,
	// both in the text shown and in where the profile link points.
	await expect(profileLink).toContainText(newUser.username)
	const escapedUsername = newUser.username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
	await expect(profileLink).toHaveAttribute(
		'href',
		new RegExp(`(^|/)${escapedUsername}$`),
	)

	// Search for a non-existing user.
	await page.getByRole('searchbox', { name: /search/i }).fill('__nonexistent__')
	await page.getByRole('button', { name: /search/i }).click()
	await page.waitForURL(`/users?search=__nonexistent__`)

	await expect(userList.getByRole('listitem')).not.toBeVisible()
	await expect(page.getByText(/no users found/i)).toBeVisible()
})
