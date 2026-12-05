# Easy Menu for MakeCode Arcade

Create reusable menus with blocks for list or icon-grid layouts, option selection, images, and colors.

## Blocks

1. Use **set menu to** and store the result in a menu variable.
2. Add options with **set menu _menu_ option _1_ to _Start_**. Option numbers start at 1.
3. Add a **when menu _menu_ option _1_ selected** event and place the option's actions inside it.
4. Optionally set its primary, secondary, and text colors; add option images; or choose a menu type.
5. Use **show menu _menu_** to display it and **close menu _menu_** to close it.

The player navigates with the D-pad and presses **A** to trigger the selected option. **B** also closes the visible menu. Selecting an option does not close the menu automatically, so the event can decide when to close it.

The **list** layout scrolls through options. **Big icons (4 x 2)** shows up to eight options in a 4-column by 2-row grid. Images are scaled down to fit a 16 by 16 area while keeping their proportions. Colors use Arcade palette values from `0` to `15`.

## TypeScript example

```typescript
let mainMenu = easyMenu.createMenu()

easyMenu.setOption(mainMenu, 1, "Start")
easyMenu.setOption(mainMenu, 2, "Options")
easyMenu.setPrimaryColor(mainMenu, 1)
easyMenu.setSecondaryColor(mainMenu, 8)
easyMenu.setTextColor(mainMenu, 15)
easyMenu.setMenuType(mainMenu, easyMenu.MenuType.List)

easyMenu.onOptionSelected(mainMenu, 1, function () {
    easyMenu.closeMenu(mainMenu)
    game.splash("Let's play!")
})

easyMenu.showMenu(mainMenu)
```

## Local development

This folder is a MakeCode Arcade extension project. Import it into Arcade using the extension workflow, or publish it in a GitHub repository named `pxt-...` to share it with other projects.

for PXT/arcade
