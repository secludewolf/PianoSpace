export async function enablePractice(page){
  for(let i=0;i<3;i++){const tip=page.getByRole('button',{name:/知道了/});if(await tip.isVisible())await tip.click();}
  const toggle=page.locator('[data-practice-enabled]');
  if(await page.locator('.topbar [data-practice-enabled]').count())throw new Error('MIDI toggle belongs in settings, not the topbar');
  if(!await toggle.isChecked()){
    if(!await page.locator('.practice-bar').isHidden())throw new Error('MIDI menus must be hidden before enabling');
    await openPracticeSettings(page);await toggle.click();
  }
  if(await page.locator('.panel').isVisible())await page.locator('.backdrop').click({position:{x:2,y:2}});
}
export async function decide(page,action,accepted){
  await action();
  await page.locator(accepted?'.practice-confirm [data-confirm]':'.practice-confirm [data-cancel]').click();
}

export async function openPracticeSettings(page){if(!await page.locator('.panel').isVisible())await page.getByRole('button',{name:'设置',exact:true}).click();}
