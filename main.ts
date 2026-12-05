/**
 * Create and customize simple Arcade menus.
 */
//% color="#5B3CC4" weight=100 block="Easy Menu"
namespace easyMenu {
    /**
     * The layout used to display a menu's options.
     */
    export enum MenuType {
        //% block="list"
        List,
        //% block="big icons (4 x 2)"
        BigIcons
    }

    /**
     * A menu and its options, colors, images, and selection handlers.
     */
    export class Menu {
        options: string[]
        optionImages: Image[]
        optionHandlers: (() => void)[]
        primaryColor: number
        secondaryColor: number
        textColor: number
        type: MenuType

        constructor() {
            this.options = []
            this.optionImages = []
            this.optionHandlers = []
            this.primaryColor = 1
            this.secondaryColor = 8
            this.textColor = 15
            this.type = MenuType.List
        }
    }

    let activeMenu: Menu = null
    let selectedIndex = 0
    let menuSprite: Sprite = null
    let isOpen = false

    const overlayKind = SpriteKind.create("EasyMenuOverlay")

    function fitText(text: string, maxCharacters: number): string {
        if (text.length <= maxCharacters) return text
        if (maxCharacters <= 3) return text.substr(0, maxCharacters)
        return text.substr(0, maxCharacters - 3) + "..."
    }

    function ensureOption(menu: Menu, option: number) {
        while (menu.options.length < option) {
            menu.options.push("")
            menu.optionImages.push(null)
            menu.optionHandlers.push(null)
        }
    }

    function drawOptionImage(canvas: Image, source: Image, centerX: number, centerY: number) {
        const largestSide = Math.max(source.width, source.height)
        const drawWidth = Math.max(1, Math.min(16, Math.idiv(source.width * 16, largestSide)))
        const drawHeight = Math.max(1, Math.min(16, Math.idiv(source.height * 16, largestSide)))
        const left = centerX - Math.idiv(drawWidth, 2)
        const top = centerY - Math.idiv(drawHeight, 2)

        for (let y = 0; y < drawHeight; y++) {
            for (let x = 0; x < drawWidth; x++) {
                const sourceX = Math.idiv(x * source.width, drawWidth)
                const sourceY = Math.idiv(y * source.height, drawHeight)
                const color = source.getPixel(sourceX, sourceY)
                if (color != 0) canvas.setPixel(left + x, top + y, color)
            }
        }
    }

    function drawMenu() {
        if (!isOpen || !activeMenu) return

        const width = scene.screenWidth()
        const height = scene.screenHeight()
        const canvas = image.create(width, height)
        const margin = 6
        const panelLeft = margin
        const panelTop = margin
        const panelWidth = width - margin * 2
        const panelHeight = height - margin * 2

        canvas.fill(0)
        canvas.fillRect(panelLeft, panelTop, panelWidth, panelHeight, activeMenu.primaryColor)
        canvas.drawRect(panelLeft, panelTop, panelWidth, panelHeight, activeMenu.secondaryColor)

        const title = "MENU"
        canvas.print(title, panelLeft + 5, panelTop + 4, activeMenu.textColor)
        canvas.print("A: select  B: close", panelLeft + 5, panelTop + panelHeight - 9, activeMenu.textColor)

        if (activeMenu.type == MenuType.BigIcons) {
            const columns = 4
            const cellWidth = Math.idiv(panelWidth - 8, columns)
            const cellHeight = Math.idiv(panelHeight - 22, 2)

            for (let i = 0; i < activeMenu.options.length && i < 8; i++) {
                const column = i % columns
                const row = Math.idiv(i, columns)
                const cellLeft = panelLeft + 4 + column * cellWidth
                const cellTop = panelTop + 17 + row * cellHeight
                const isSelected = i == selectedIndex
                const iconCenterX = cellLeft + Math.idiv(cellWidth, 2)
                const iconCenterY = cellTop + 10

                if (isSelected) {
                    canvas.drawRect(cellLeft + 1, cellTop, cellWidth - 2, cellHeight - 1, activeMenu.secondaryColor)
                }
                if (activeMenu.optionImages[i]) {
                    drawOptionImage(canvas, activeMenu.optionImages[i], iconCenterX, iconCenterY)
                } else {
                    canvas.fillRect(iconCenterX - 8, iconCenterY - 8, 16, 16, activeMenu.secondaryColor)
                }

                const label = fitText(activeMenu.options[i], Math.max(1, Math.idiv(cellWidth - 2, 6)))
                canvas.print(label, cellLeft + 1, iconCenterY + 10, activeMenu.textColor)
            }
        } else {
            const rowHeight = 16
            const firstRowY = panelTop + 17
            const visibleRows = Math.max(1, Math.idiv(panelHeight - 21, rowHeight))
            let firstOption = 0

            if (activeMenu.options.length > visibleRows) {
                firstOption = Math.max(0, Math.min(
                    selectedIndex - Math.idiv(visibleRows, 2),
                    activeMenu.options.length - visibleRows
                ))
            }

            const maxCharacters = Math.max(1, Math.idiv(panelWidth - 33, 6))
            for (let row = 0; row < visibleRows; row++) {
                const optionIndex = firstOption + row
                if (optionIndex >= activeMenu.options.length) break

                const rowY = firstRowY + row * rowHeight
                const isSelected = optionIndex == selectedIndex
                if (isSelected) {
                    canvas.fillRect(panelLeft + 3, rowY - 1, panelWidth - 6, rowHeight, activeMenu.secondaryColor)
                }
                if (activeMenu.optionImages[optionIndex]) {
                    drawOptionImage(canvas, activeMenu.optionImages[optionIndex], panelLeft + 13, rowY + 8)
                }
                canvas.print(
                    fitText(activeMenu.options[optionIndex], maxCharacters),
                    panelLeft + 26,
                    rowY + 2,
                    activeMenu.textColor
                )
            }
        }

        if (menuSprite) {
            menuSprite.setImage(canvas)
        } else {
            menuSprite = sprites.create(canvas, overlayKind)
            menuSprite.setFlag(SpriteFlag.RelativeToCamera, true)
            menuSprite.z = 1000
        }
        menuSprite.setPosition(Math.idiv(width, 2), Math.idiv(height, 2))
    }

    function moveSelection(direction: number) {
        if (!isOpen || !activeMenu || activeMenu.options.length == 0) return

        if (activeMenu.type == MenuType.List) {
            selectedIndex = (selectedIndex + direction + activeMenu.options.length) % activeMenu.options.length
        } else if (direction == 1 || direction == -1) {
            const rowStart = Math.idiv(selectedIndex, 4) * 4
            const rowLength = Math.min(4, activeMenu.options.length - rowStart)
            const column = selectedIndex - rowStart
            selectedIndex = rowStart + (column + direction + rowLength) % rowLength
        } else {
            const target = selectedIndex + direction
            if (target >= 0 && target < activeMenu.options.length) {
                selectedIndex = target
            }
        }

        drawMenu()
    }

    function closeActiveMenu(menu: Menu) {
        if (isOpen && activeMenu == menu) {
            isOpen = false
            activeMenu = null
            if (menuSprite) {
                menuSprite.destroy()
                menuSprite = null
            }
        }
    }

    controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
        moveSelection(activeMenu && activeMenu.type == MenuType.BigIcons ? -4 : -1)
    })

    controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
        moveSelection(activeMenu && activeMenu.type == MenuType.BigIcons ? 4 : 1)
    })

    controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
        if (activeMenu && activeMenu.type == MenuType.BigIcons) moveSelection(-1)
    })

    controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
        if (activeMenu && activeMenu.type == MenuType.BigIcons) moveSelection(1)
    })

    controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
        if (!isOpen || !activeMenu || selectedIndex >= activeMenu.options.length) return

        const handler = activeMenu.optionHandlers[selectedIndex]
        if (handler) handler()
    })

    controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
        if (isOpen && activeMenu) closeActiveMenu(activeMenu)
    })

    /**
     * Creates a menu. Store the result in a variable before configuring it.
     */
    //% block="set menu to"
    //% blockId=easy_menu_create
    //% blockSetVariable=menu
    //% weight=100
    export function createMenu(): Menu {
        return new Menu()
    }

    /**
     * Sets or replaces a numbered menu option. Option numbers start at 1.
     */
    //% block="set menu $menu option $option to $text"
    //% blockId=easy_menu_set_option
    //% option.min=1 option.max=99 option.defl=1
    //% text.shadowOptions.toString=true
    //% weight=95
    export function setOption(menu: Menu, option: number, text: string) {
        if (!menu || option < 1) return
        ensureOption(menu, option)
        menu.options[option - 1] = text
        if (isOpen && activeMenu == menu) drawMenu()
    }

    /**
     * Runs code when the specified menu option is selected with A.
     */
    //% block="when menu $menu option $option then"
    //% blockId=easy_menu_on_option
    //% option.min=1 option.max=99 option.defl=1
    //% weight=90
    export function onOptionSelected(menu: Menu, option: number, handler: () => void) {
        if (!menu || option < 1) return
        ensureOption(menu, option)
        menu.optionHandlers[option - 1] = handler
    }

    /**
     * Sets the main panel color. Arcade palette values range from 0 to 15.
     */
    //% block="set menu $menu primary color to $color"
    //% blockId=easy_menu_primary_color
    //% color.min=0 color.max=15 color.defl=1
    //% weight=80
    export function setPrimaryColor(menu: Menu, color: number) {
        if (!menu) return
        menu.primaryColor = color
        if (isOpen && activeMenu == menu) drawMenu()
    }

    /**
     * Sets the selected-option highlight and panel border color.
     */
    //% block="set menu $menu secondary color to $color"
    //% blockId=easy_menu_secondary_color
    //% color.min=0 color.max=15 color.defl=8
    //% weight=79
    export function setSecondaryColor(menu: Menu, color: number) {
        if (!menu) return
        menu.secondaryColor = color
        if (isOpen && activeMenu == menu) drawMenu()
    }

    /**
     * Sets the menu text color. Arcade palette values range from 0 to 15.
     */
    //% block="set menu $menu text color to $color"
    //% blockId=easy_menu_text_color
    //% color.min=0 color.max=15 color.defl=15
    //% weight=78
    export function setTextColor(menu: Menu, color: number) {
        if (!menu) return
        menu.textColor = color
        if (isOpen && activeMenu == menu) drawMenu()
    }

    /**
     * Sets an option image, scaled down to fit a 16 by 16 area. Option numbers start at 1.
     */
    //% block="set menu $menu option $option image to $optionImage"
    //% blockId=easy_menu_set_option_image
    //% option.min=1 option.max=99 option.defl=1
    //% optionImage.shadow="screen_image_picker"
    //% weight=77
    export function setOptionImage(menu: Menu, option: number, optionImage: Image) {
        if (!menu || option < 1) return
        ensureOption(menu, option)
        menu.optionImages[option - 1] = optionImage
        if (isOpen && activeMenu == menu) drawMenu()
    }

    /**
     * Chooses the list or fixed 4-column by 2-row icon layout.
     */
    //% block="set menu $menu type to $type"
    //% blockId=easy_menu_set_type
    //% weight=76
    export function setMenuType(menu: Menu, type: MenuType) {
        if (!menu) return
        menu.type = type
        if (isOpen && activeMenu == menu) {
            selectedIndex = Math.min(selectedIndex, Math.max(0, menu.options.length - 1))
            drawMenu()
        }
    }

    /**
     * Displays a configured menu. Use A to select and B to close.
     */
    //% block="show menu $menu"
    //% blockId=easy_menu_show
    //% weight=75
    export function showMenu(menu: Menu) {
        if (!menu) return
        if (menuSprite) {
            menuSprite.destroy()
            menuSprite = null
        }
        activeMenu = menu
        selectedIndex = 0
        isOpen = true
        drawMenu()
    }

    /**
     * Closes the specified menu if it is currently displayed.
     */
    //% block="close menu $menu"
    //% blockId=easy_menu_close
    //% weight=74
    export function closeMenu(menu: Menu) {
        if (menu) closeActiveMenu(menu)
    }
}
