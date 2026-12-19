import fs from 'node:fs';
import path from 'node:path';

export function loadAxeSource(root) {
    return fs.readFileSync(path.join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
}

export async function runAxe(page) {
    const raw = await page.evalJs(`(async () => {
        if (!window.axe) return JSON.stringify([{ id: 'axe-missing', impact: 'critical', nodes: 1, help: 'axe-core not injected', samples: [] }]);
        const result = await axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
            resultTypes: ['violations'],
        });
        return JSON.stringify(result.violations.map(v => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.length,
            samples: v.nodes.slice(0, 3).map(n => ({
                target: n.target.join(' '),
                summary: (n.failureSummary || '').replace(/\\s+/g, ' ').slice(0, 190),
            })),
        })));
    })()`);
    return JSON.parse(raw);
}

export async function setLanguage(page, lang) {
    const activeLang = await page.evalJs(`(async () => {
        const btn = document.querySelector('.lang-option[data-lang="${lang}"]');
        if (!btn) return 'missing';
        if (!btn.classList.contains('is-active')) btn.click();
        await new Promise(r => setTimeout(r, 250));
        return document.documentElement.lang;
    })()`);
    if (activeLang !== lang) throw new Error(`Failed to switch language to ${lang}; document.lang=${activeLang}`);
}
