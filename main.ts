/**
 * Show and customize simple Arcade menus.
 */
//% color="#5B3CC4" weight=100 block="Easy Menu"
namespace easyMenu {
    let menuTitle = ""
    let menuOptions: string[] = []
    let selectedIndex = 0
    let selectionHandler: (index: number, option: string) => void = null
    let menuSprite: Sprite = null
    let isOpen = false

    let backgroundColor = 0
    let panelColor = 1
    let textColor = 15
    let selectionColor = 8
    let selectionTextColor = 1

    const overlayKind = SpriteKind.create("EasyMenuOverlay")

    function closeMenu() {
        isOpen = false
        selectionHandler = null
        if (menuSprite) {
            menuSprite.destroy()
            menuSprite = null
        }
    }

    function moveSelection(direction: number) {
        if (!isOpen || menuOptions.length == 0) return

        selectedIndex += direction
        if (selectedIndex < 0) selectedIndex = menuOptions.length - 1
        if (selectedIndex >= menuOptions.length) selectedIndex = 0
        drawMenu()
    }

    function fitText(text: string, maxCharacters: number): string {
        if (text.length <= maxCharacters) return text
        if (maxCharacters <= 3) return text.substr(0, maxCharacters)
        return text.substr(0, maxCharacters - 3) + "..."
    }

    function drawMenu() {
        if (!isOpen) return

        const width = scene.screenWidth()
        const height = scene.screenHeight()
        const canvas = image.create(width, height)
        const margin = 8
        const panelWidth = width - margin * 2
        const titleHeight = 20
        const rowHeight = 12
        const footerHeight = 12
        const panelTop = 8
        const panelHeight = height - panelTop * 2
        const panelLeft = margin
        const firstRowY = panelTop + titleHeight
        const visibleRows = Math.max(1, Math.idiv(panelHeight - titleHeight - footerHeight, rowHeight))
        const maxCharacters = Math.max(1, Math.idiv(panelWidth - 20, 6))
        let firstOption = 0

        if (menuOptions.length > visibleRows) {
            firstOption = Math.max(0, Math.min(
                selectedIndex - Math.idiv(visibleRows, 2),
                menuOptions.length - visibleRows
            ))
        }

        canvas.fill(backgroundColor)
        canvas.fillRect(panelLeft, panelTop, panelWidth, panelHeight, panelColor)
        canvas.drawRect(panelLeft, panelTop, panelWidth, panelHeight, textColor)
        canvas.print(fitText(menuTitle, maxCharacters), panelLeft + 8, panelTop + 6, textColor)

        if (menuOptions.length == 0) {
            canvas.print("No options", panelLeft + 8, firstRowY, textColor)
        } else {
            for (let row = 0; row < visibleRows; row++) {
                const optionIndex = firstOption + row
                if (optionIndex >= menuOptions.length) break

                const rowY = firstRowY + row * rowHeight
                const isSelected = optionIndex == selectedIndex
                if (isSelected) {
                    canvas.fillRect(panelLeft + 4, rowY - 1, panelWidth - 8, rowHeight, selectionColor)
                }
                canvas.print(
                    fitText(menuOptions[optionIndex], maxCharacters),
                    panelLeft + 8,
                    rowY + 1,
                    isSelected ? selectionTextColor : textColor
                )
            }
        }

        canvas.print("A: select  B: close", panelLeft + 8, panelTop + panelHeight - footerHeight, textColor)

        if (menuSprite) {
            menuSprite.setImage(canvas)
        } else {
            menuSprite = sprites.create(canvas, overlayKind)
            menuSprite.setFlag(SpriteFlag.RelativeToCamera, true)
            menuSprite.z = 1000
        }
        menuSprite.setPosition(Math.idiv(width, 2), Math.idiv(height, 2))
    }

    controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
        moveSelection(-1)
    })

    controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
        moveSelection(1)
    })

    controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
        if (!isOpen || menuOptions.length == 0) return

        const optionIndex = selectedIndex
        const option = menuOptions[optionIndex]
        const handler = selectionHandler
        closeMenu()
        if (handler) handler(optionIndex, option)
    })

    controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
        if (isOpen) closeMenu()
    })

    /**
     * Opens a menu. Press A to choose an option or B to close it.
     * @param onSelected called with the selected option's index and text
     */
    //% block="show menu $title with options $options|when selected index $index option $option"
    //% blockId=easy_menu_show
    //% draggableParameters="reporter"
    //% options.shadow="lists_create_with"
    //% title.defl="Main menu"
    //% weight=100
    export function show(
        title: string,
        options: string[],
        onSelected: (index: number, option: string) => void
    ) {
        menuTitle = title
        menuOptions = []
        for (let i = 0; i < options.length; i++) {
            menuOptions.push(options[i])
        }
        selectedIndex = 0
        selectionHandler = onSelected
        isOpen = true
        drawMenu()
    }

    /**
     * Sets the menu's background, panel, text, and selected-row colors.
     * Use Arcade palette numbers from 0 to 15.
     */
    //% block="set menu colors background $background panel $panel text $text selection $selection"
    //% blockId=easy_menu_set_colors
    //% background.min=0 background.max=15
    //% panel.min=0 panel.max=15
    //% text.min=0 text.max=15
    //% selection.min=0 selection.max=15
    //% weight=90
    export function setColors(
        background: number,
        panel: number,
        text: number,
        selection: number
    ) {
        backgroundColor = background
        panelColor = panel
        textColor = text
        selectionColor = selection
        drawMenu()
    }

    /**
     * Sets the text color used for the selected row.
     */
    //% block="set selected menu text color $color"
    //% blockId=easy_menu_set_selected_text_color
    //% color.min=0 color.max=15
    //% weight=80
    export function setSelectedTextColor(color: number) {
        selectionTextColor = color
        drawMenu()
    }
}
