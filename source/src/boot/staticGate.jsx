/**
 * Build time only (see staticGate() in vite.config.js): the opening doors rendered ONCE in HTML,
 * paired with a tiny translation dictionary so gate-boot.js updates labels in-place before paint
 * and React hydrateRoot adopts the existing DOM with zero double-rendering.
 */
import { renderToString } from 'react-dom/server';
import OpeningGate from '../components/intro/OpeningGate';
import { LanguageProvider } from '../i18n';
import { AudioProvider } from '../audio';
import { LANGUAGES, strings } from '../strings';
import { wedding } from '../config/wedding';
import { localizeWedding } from '../config/wedding.i18n';

const noop = () => {};

export function renderStaticGate() {
  const first = LANGUAGES[0].code;
  const w = localizeWedding(wedding, first);
  return renderToString(
    <LanguageProvider initial={first}>
      <AudioProvider src={wedding.music.src} volume={wedding.music.volume} title={wedding.music.credit?.title} artist={wedding.music.credit?.artist}>
        <OpeningGate wedding={w} guest={{ to: '' }} onOpen={noop} onEnter={noop} onDone={noop} onQuickDetails={noop} />
      </AudioProvider>
    </LanguageProvider>,
  );
}

export function getGateI18n() {
  const out = {};
  for (const { code, dir } of LANGUAGES) {
    const w = localizeWedding(wedding, code);
    const s = strings[code];
    out[code] = {
      dir,
      languageLabel: s.languageLabel,
      gateDialog: s.gateDialog,
      gateFamily: w.gateFamily,
      gateDear: s.gateDear,
      gateFromFamily: s.gateFromFamily.replace('{family}', w.gateFamily),
      gateOpen: s.gateOpen,
      gateSilent: s.gateSilent,
      quickDetails: s.quickDetails,
    };
  }
  return out;
}
