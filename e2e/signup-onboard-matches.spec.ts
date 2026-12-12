import { test, expect } from '@playwright/test';

test('student can sign up, complete onboarding, and view AI matches', async ({ page }) => {
  const uniqueSuffix = Date.now().toString().slice(-4);
  const rollNumber = `210164010${uniqueSuffix}`;
  const email = `e2e.student.${uniqueSuffix}@psit.edu`;

  // 1. Navigate directly to signup page
  await page.goto('/signup');
  await expect(page.getByRole('heading', { name: /select your college or institution/i })).toBeVisible();

  // Step 1: Select PSIT Kanpur
  await page.locator('#college-option-college-psit').click();
  await page.locator('#btn-next-step-1').click();

  // Step 2: Roll number verification
  await page.locator('#input-college-roll').fill(rollNumber);
  await expect(page.getByText(/format verified for psit kanpur/i)).toBeVisible();
  await page.locator('#btn-next-step-2').click();

  // Step 3: Account credentials
  await page.locator('#input-full-name').fill('Siddharth Verma');
  await page.locator('#input-email').fill(email);
  await page.locator('#input-password').fill('peerlyStrong2026');
  await page.locator('#input-confirm-password').fill('peerlyStrong2026');
  await page.locator('#btn-next-step-3').click();

  // Step 4: Review & Submit
  await expect(page.getByText(/review your peerly student identity/i)).toBeVisible();
  await page.locator('#btn-submit-signup').click();

  // 2. Onboarding 5-step flow
  await page.waitForURL('**/onboarding');
  await expect(page.getByText(/academic & university identity/i)).toBeVisible();

  // Step 1 -> Step 2
  await page.getByRole('button', { name: /^continue$/i }).click();
  await expect(page.getByText(/skills & technical proficiencies/i)).toBeVisible();

  // Step 2 -> Step 3
  await page.getByRole('button', { name: /^continue$/i }).click();
  await expect(page.getByText(/collaboration intent & role preferences/i)).toBeVisible();

  // Step 3 -> Step 4
  await page.getByRole('button', { name: /^continue$/i }).click();
  await expect(page.getByRole('button', { name: /review & complete/i })).toBeVisible();

  // Step 4 -> Step 5
  await page.getByRole('button', { name: /review & complete/i }).click();
  await expect(page.getByText(/onboarding complete — identity card ready/i)).toBeVisible();

  // Launch workspace -> Dashboard
  await page.getByRole('button', { name: /enter peerly student workspace/i }).click();
  await page.waitForURL('**/dashboard');

  // 3. Navigate to Matches and verify compatibility matrix renders
  await page.goto('/matches');
  await page.waitForURL('**/matches');
  await expect(page.getByRole('heading', { name: /ai peer compatibility matrix/i })).toBeVisible();
  await expect(page.getByText(/synergy analysis & explanation/i).first()).toBeVisible({ timeout: 10_000 });
});
