import { languages as rawData } from '@codemirror/language-data';
import { html } from '@codemirror/lang-html';
import { LanguageDescription } from '@codemirror/language';
import { Compartment, Prec } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { MarkEdit } from 'markedit-api';

// MarkEdit bundles a lightweight HTML language, override it with the full version
if (typeof MarkEdit.overrideHTMLLanguage === 'function') {
  MarkEdit.overrideHTMLLanguage(html);
}

const languages = rawData.filter(language => {
  // HTML and Markdown are built-in languages
  return !['HTML', 'Markdown'].includes(language.name);
});

if (supportsMultiple()) {
  MarkEdit.addCodeLanguage(languages);
} else {
  languages.forEach(language => MarkEdit.addCodeLanguage(language));
}

const options = MarkEdit.userSettings?.['extension.markeditLanguageData'];
const settings = typeof options === 'object' && options !== null && !Array.isArray(options) ? options : {};
const highlightSourceFiles = settings.highlightSourceFiles !== false;
const sourceFont = sourceFileFontTheme(settings.sourceFileFontFamily);
if ((highlightSourceFiles || sourceFont) && typeof MarkEdit.getFileInfo === 'function') {
  configureSourceFiles();
}

function sourceFileFontTheme(fontFamily: unknown = 'ui-monospace, monospace') {
  if (fontFamily === null) {
    return undefined;
  }

  if (typeof fontFamily !== 'string' || !CSS.supports('font-family', fontFamily)) {
    console.warn('MarkEdit-language-data: sourceFileFontFamily must be a valid CSS font-family. Using the editor font.');
    return undefined;
  }

  return EditorView.theme({ '.cm-content': { fontFamily } });
}

function configureSourceFiles() {
  // Keep MarkEdit's Markdown, Quarto and R Markdown files on the built-in parser
  const markdownFilename = /\.(md|markdown|mdown|mdwn|mkdn|mkd|mdoc|mdtext|mdtxt|mdx|qmd|rmd)$/i;
  const sourceFile = new Compartment();
  MarkEdit.addExtension(sourceFile.of([]));
  MarkEdit.onEditorReady(async editor => {
    try {
      const fileInfo = await MarkEdit.getFileInfo();
      const filename = fileInfo?.filePath.split('/').pop();
      if (!filename || editor !== MarkEdit.editorView || markdownFilename.test(filename)) {
        return;
      }

      // Preserve exact matches like Dockerfile before trying uppercase extensions
      const description = LanguageDescription.matchFilename(rawData, filename)
        ?? LanguageDescription.matchFilename(rawData, filename.toLowerCase());
      if (description === null || description.name === 'Markdown') {
        return;
      }

      // Prioritize the parser over Markdown without installing language-specific keymaps
      const language = highlightSourceFiles ? Prec.high((await description.load()).language) : [];
      if (editor === MarkEdit.editorView) {
        editor.dispatch({ effects: sourceFile.reconfigure([language, sourceFont ?? []]) });
      }
    } catch (error) {
      console.error('Failed to configure source file:', error);
    }
  });
}

function supportsMultiple(): boolean {
  if (typeof MarkEdit.runtimeInfo !== 'function') {
    return false;
  }

  const appVersion = MarkEdit.runtimeInfo().appVersion;
  return appVersion.localeCompare('1.34.0', undefined, { numeric: true }) >= 0;
}
