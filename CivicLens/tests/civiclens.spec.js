const { test, expect } = require("@playwright/test");
test.beforeEach(async ({ page }) => { await page.goto("/"); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await page.reload(); });
test("student can sign in and view dashboard", async ({ page }) => {
  await page.fill("#login-email","student@dbu.edu.et"); await page.fill("#login-password","Student123!"); await page.click('button:has-text("Sign in")');
  await expect(page.locator("#welcome-title")).toContainText("Demo Student");
});
test("student registration creates pending account", async ({ page }) => {
  await page.click('[data-auth="register"]'); await page.fill("#reg-name","Test Student"); await page.fill("#reg-student-id","DBU/TEST/001");
  await page.fill("#reg-email","test.student@dbu.edu.et"); await page.selectOption("#reg-department",{label:"Software Engineering"});
  await page.fill("#reg-password","StrongPass123"); await page.fill("#reg-confirm","StrongPass123"); await page.click('button:has-text("Create student account")');
  await expect(page.locator("#notice")).toContainText("pending administrator approval");
});
test("student can submit a campus issue", async ({ page }) => {
  await page.fill("#login-email","student@dbu.edu.et"); await page.fill("#login-password","Student123!"); await page.click('button:has-text("Sign in")');
  await page.click('[data-tab="report"]'); await page.fill("#issue-title","Test broken light"); await page.fill("#issue-location","Library");
  await page.fill("#issue-description","Light is not working in the study area."); await page.click('button:has-text("Submit issue")');
  await expect(page.locator("#notice")).toContainText("submitted");
});
test("administrator can approve a student account", async ({ page }) => {
  await page.click('[data-auth="register"]'); await page.fill("#reg-name","Pending User"); await page.fill("#reg-student-id","DBU/PENDING/1");
  await page.fill("#reg-email","pending@dbu.edu.et"); await page.selectOption("#reg-department",{label:"Computer Science"});
  await page.fill("#reg-password","StrongPass123"); await page.fill("#reg-confirm","StrongPass123"); await page.click('button:has-text("Create student account")');
  await page.fill("#login-email","admin@dbu.edu.et"); await page.fill("#login-password","Admin123!"); await page.click('button:has-text("Sign in")');
  await page.click('[data-tab="users"]'); await page.click('button:has-text("Approve account")'); await expect(page.locator("#notice")).toContainText("approved");
});
test("department staff can view assigned issues", async ({ page }) => {
  await page.fill("#login-email","staff@dbu.edu.et"); await page.fill("#login-password","Staff123!"); await page.click('button:has-text("Sign in")');
  await page.click('[data-tab="assigned"]'); await expect(page.locator("#app-content")).toContainText("Broken classroom projector");
});