# Easy Menu for MakeCode Arcade

An extension that adds a ready-to-use menu with controller navigation, selection callbacks, and color customization.

## Use

Add this extension to a MakeCode Arcade project, then call `easyMenu.show`:

```typescript
easyMenu.show("Main menu", ["Start", "Options", "Credits"], function (index, option) {
    if (option == "Start") {
        game.splash("Let's play!")
    } else if (option == "Options") {
        game.splash("Options selected")
    }
})
```

Use the directional buttons to move, **A** to select, and **B** to close. The selection handler receives both the selected option's index and its text.

## Customize colors

Set colors before showing a menu. Color values use the Arcade palette (`0` through `15`).

```typescript
easyMenu.setColors(0, 1, 15, 8)
easyMenu.setSelectedTextColor(1)
```

The arguments are background, panel, regular text, and highlighted row. The background defaults to transparent (`0`), and the selected-row text color defaults to white (`1`).

## Local development

This folder is a MakeCode Arcade extension project. Import it into Arcade using the extension workflow, or publish it in a GitHub repository named `pxt-...` to share it with other projects.

for PXT/arcade
