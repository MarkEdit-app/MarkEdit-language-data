# MarkEdit-language-data

Syntax highlighting for Markdown code blocks and source files in [MarkEdit](https://github.com/MarkEdit-app/MarkEdit).

## Installation

Install this extension from the [MarkEdit Extension Registry](https://markedit-app.github.io/extensions/#markedit-language-data).

You can also run `yarn install && yarn build` to build and deploy the script.

## Source files

The extension selects a language by filename when you open a file, such as `styles.css`, `main.ts`, or `Dockerfile`. Markdown files, untitled documents, and files with unrecognized names keep MarkEdit's default Markdown highlighting.

If you rename a file or use Save As to change its extension, reopen it to refresh the highlighting and font.

## Settings

These are the defaults. To customize them, add the `extension.markeditLanguageData` entry to [settings.json](https://github.com/MarkEdit-app/MarkEdit/wiki/Customization#advanced-settings), change either value, and relaunch MarkEdit.

```json
{
  "extension.markeditLanguageData": {
    "highlightSourceFiles": true,
    "sourceFileFontFamily": "ui-monospace, monospace"
  }
}
```

- `highlightSourceFiles`: Set to `false` to disable source file highlighting without changing the source file font.
- `sourceFileFontFamily`: Source files use a monospace font by default. Set this to another CSS `font-family` value or to `null` to use the editor font. The font size stays the same.

Neither option changes Markdown editing commands or the font and highlighting of code blocks in Markdown.
