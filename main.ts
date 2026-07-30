import { languages as rawData } from '@codemirror/language-data';
import { html } from '@codemirror/lang-html';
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

function supportsMultiple(): boolean {
  if (typeof MarkEdit.runtimeInfo !== 'function') {
    return false;
  }

  const appVersion = MarkEdit.runtimeInfo().appVersion;
  return appVersion.localeCompare('1.34.0', undefined, { numeric: true }) >= 0;
}
