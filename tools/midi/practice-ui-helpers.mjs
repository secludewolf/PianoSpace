export async function enablePractice(page){
  for(let i=0;i<3;i++){const tip=page.getByRole('button',{name:/知道了/});if(await tip.isVisible())await tip.click();}
  const toggle=page.locator('[data-practice-enabled]');
  if(await toggle.getAttribute('aria-pressed')!=='true'){
    if(!await page.locator('.practice-bar').isHidden())throw new Error('MIDI menus must be hidden before enabling');
    await toggle.click();
  }
}
export async function decide(page,action,accepted){
  await action();
  await page.locator(accepted?'.practice-confirm [data-confirm]':'.practice-confirm [data-cancel]').click();
}
