// Kilim motifs page, opened from the halı page. Meanings follow the English Wikipedia article "Kilim motifs".
export const MOTIFS_PAGE = {
  id: 'motifler',
  parent: 'hali',
  name: 'Kilim Motifleri',
  lede: 'Anadolu kilimlerinde dokuyan kadın, dileğini ve korkusunu motiflerle anlatır. En bilinen on motif ve anlamları.',
  motifs: [
    ['elibelinde', 'Elibelinde', 'Analık, doğurganlık ve bolluk', 'Elleri belinde duran kadın figürü. Anadolu\'nun ana tanrıça simgesidir; karnında çocuk taşıyan anneyi anlatır.'],
    ['kocboynuzu', 'Koçboynuzu', 'Erkeklik, güç ve kahramanlık', 'Kıvrılan iki koç boynuzu. Elibelinde\'nin karşılığı olan eril motiftir.'],
    ['bereket', 'Bereket', 'Bolluk ve kutsal birlik', 'Elibelinde ile koçboynuzu ikişer kez çizilip ortada birleşir: kadınlık ve erkekliğin birliğinden doğan bereket.'],
    ['kurtagzi', 'Kurt Ağzı', 'Sürüyü kurttan korumak', 'Açık bir ağzı andıran dişli biçim. Hayvancılıkla geçinen ailenin sürüsünü kurtlardan koruma dileği.'],
    ['akrep', 'Akrep', 'Kötülükten korunma', 'Çengelli bacakları olan baklava gövde. Akrebin sokmasından ve dışarıdan gelen tehlikeden korur.'],
    ['goz', 'Göz', 'Nazardan korunma', 'İç içe baklavaların ortasında bir nokta. Kem gözü geri çevirmek için dokunur.'],
    ['muska', 'Muska', 'Koruma, uğur', 'Üçgen bir muska. Dokuyan için yalnızca resim değildir; kilime dokunan muska, muskanın kendisi gibi korur.'],
    ['suyolu', 'Su Yolu', 'Su ve hayat', 'Kesintisiz akan zikzak bir şerit. Hayatın kaynağı olan suyu doğrudan resmeder.'],
    ['yildiz', 'Yıldız', 'Mutluluk ve şans', 'Basamaklı baklavalardan sekiz kollu yıldız. Süleyman mührü olarak da anılır.'],
    ['hayatagaci', 'Hayat Ağacı', 'Ölümsüzlük', 'Dalları simetrik açılan bir ağaç. Ölümsüzlük dileğini taşır; çok tohumlu nar gibi meyvelerle bereketi de anlatır.'],
  ],
};

export function buildMotifs(el, topbarFor) {
  const P = MOTIFS_PAGE;
  const entries = P.motifs.map(([file, name, meaning, text]) => el('section', { class: 'motif', id: `motif-${file}` },
    el('figure', {}, el('img', { src: `assets/motifler/${file}.jpg`, alt: `${name} motifi, dokunmuş kilim üzerinde`, loading: 'lazy', decoding: 'async' })),
    el('div', { class: 'motif-text' },
      el('h3', {}, name),
      el('p', { class: 'motif-meaning' }, meaning),
      el('p', { class: 'motif-desc' }, text))));
  const index = el('nav', { class: 'motif-index', 'aria-label': 'Motifler' },
    P.motifs.map(([file, name]) => el('a', { href: `#motif-${file}` }, name)));
  // in-page jumps must not change the router hash
  index.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  return el('article', { class: 'page motifs-page', id: `page-${P.id}`, 'aria-label': P.name, tabindex: '-1' },
    topbarFor(P),
    el('header', { class: 'motifs-head' }, el('h2', {}, P.name), el('p', {}, P.lede), index),
    el('div', { class: 'motif-list' }, entries));
}
