async function academicMenu(page) {
  await page.locator(".sidebar nav").waitFor({ state: "attached" });
  const trigger = page.locator("#student-class-sheet-trigger");
  if (await trigger.isVisible()) {
    if ((await trigger.getAttribute("aria-expanded")) !== "true") await trigger.click();
    return page.getByRole("dialog", { name: "Minha turma", exact: true });
  }
  return page;
}

export async function academicButton(page, label) {
  return (await academicMenu(page)).getByRole("button", { name: label, exact: true });
}

export async function selectAcademic(page, label) {
  await (await academicButton(page, label)).click();
}

export async function selectAcademicView(page, view) {
  await (await academicMenu(page)).locator(`button[data-view="${view}"]`).click();
}
