// #164: na Biblioteca AWS a barra lateral mostra o menu contextual. A seta "Voltar ao menu principal" restaura o menu
// do perfil; no celular ela fica na gaveta aberta pela barra inferior.
export async function leaveLibrary(page) {
  await page.locator(".sidebar nav").waitFor({ state: "attached" });
  const back = page.locator("[data-library-items] [data-library-main-menu]");
  if (!(await back.count())) return;
  if (!(await back.isVisible())) {
    await page.locator("#library-menu-toggle").click();
    await back.waitFor();
  }
  await back.click();
  await page.locator('.sidebar nav[aria-label="Menu principal"]').waitFor({ state: "attached" });
}

export async function portalMenu(page) {
  await leaveLibrary(page);
  return page.getByRole("navigation", { name: "Menu principal" });
}

async function academicMenu(page) {
  await leaveLibrary(page);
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
