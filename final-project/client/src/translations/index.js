import { en } from './en';
import { ar } from './ar';

const dictionaries = { en, ar };

const resolvePath = (obj, path) =>
  path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);

export const translate = (language, key, vars = {}) => {
  const dict = dictionaries[language] || en;
  let value = resolvePath(dict, key) ?? resolvePath(en, key) ?? key;

  if (typeof value === 'string' && vars) {
    Object.entries(vars).forEach(([varKey, varVal]) => {
      value = value.replace(new RegExp(`{{\\s*${varKey}\\s*}}`, 'g'), String(varVal));
    });
  }

  return value;
};
