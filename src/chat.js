// Rule-based helper: fixed questions per page, fixed answers from site content.

const GENERAL = {
  title: 'Elazığ',
  qa: [
    ['Elazığ\'ın eski adı neydi?', 'Yeni şehir 1 Ocak 1867\'de Sultan Abdülaziz\'e atfen Mamuretülaziz adını aldı. 1921\'de El-Aziz Vilayeti oldu; Aralık 1937\'de "Elazığ" yazımı kabul edildi.'],
    ['Elazığ nasıl kuruldu?', 'Kentin tarihi Harput\'ta başlar. 1834\'ten sonra valiler kalenin eteğindeki ovaya, Mezra\'ya yerleşti; devlet daireleri ovaya indikçe Harput halkı da göç etti ve bugünkü Elazığ büyüdü.'],
    ['Harput neden önemli?', 'Harput, Elazığ\'ın kurulduğu eski şehirdir. Kalesi MÖ 8. yüzyılda Urartular tarafından yapıldı; kentin kültürü ve musikisi köklerini buradan alır.'],
    ['Badem şekeri nedir?', 'Kavrulmuş bademin şeker şerbetiyle kaplanmasıyla yapılan, kentte Osmanlı döneminden beri bilinen bir şekerlemedir.'],
    ['Palu halıları neden önemli?', 'Halı, kilim ve cicim uzun süre evlerde çeyiz ve günlük kullanım için dokundu. Bugün Palu\'da kadınlar kurslarda yöreye özgü motifleri yeniden halılara işliyor.'],
    ['Vişne Mermeri nedir?', 'Alacakaya çevresindeki ocaklardan çıkan, vişne renginde, beyaz damarlı bir süsleme taşıdır. 2023\'te mahreç işareti olarak tescil edildi.'],
    ['Kürsübaşı nedir?', 'Sohbet edilen, Harput musikisi ve halk oyunlarının icra edildiği meclislerdir. Benzer geleneklerle birlikte 2010\'da UNESCO Somut Olmayan Kültürel Miras listesine alındı.'],
    ['Keban Barajı ne zaman yapıldı?', 'Yapımına 1965\'te başlandı; ilk dört türbini 1974\'te, diğer dördü 1981\'de çalışmaya başladı.'],
  ],
};

const PAGES = {
  harput: {
    title: 'Harput Kalesi',
    qa: [
      ['Kaleyi kim yaptı?', 'İlk yapı MÖ 8. yüzyılda Urartular tarafından kuruldu. Urartular bölgeyi Supani adıyla andı. Kale sonra Pers, Roma, Bizans ve Arap yönetimleri altında kullanıldı.'],
      ['Neden "Süt Kalesi" denir?', 'Bir efsaneye göre kalenin yapımında harca su yerine süt katıldı. Halk arasındaki "Süt Kalesi" adı buradan gelir.'],
      ['Kale neden bu kadar önemliydi?', 'Fırat havzasına ve ovadaki yollara hakim konumu nedeniyle kale, bütün dönemlerde bölgenin savunma merkezi olarak kaldı.'],
      ['Kalenin kapıları hangileri?', 'Yapı İç Kale ile büyük bölümü yıkılmış dış surlardan oluşur; kuzeyde Meteris Kapısı, batıda Dağ Kapısı yer alır.'],
      ['Çubuk Bey kaleyi nasıl aldı?', '1071 Malazgirt Savaşı\'ndan sonra Emir Çubuk Bey, 1085\'te Harput\'u Bizans komutanı Philaretos\'tan aldı ve Sultan Melikşah tarafından buranın yöneticisi olarak tanındı.'],
      ['Belek Gazi burada ne yaptı?', 'Artuklu emiri Belek Gazi 1122\'de Urfa Kontu Joscelin\'i, 1123\'te Kudüs Kralı II. Baudouin\'i esir alıp bu kalede tuttu.'],
      ['Kale ne zaman Osmanlı\'ya geçti?', 'Çaldıran Savaşı\'ndan sonra Osmanlı kuvvetleri 1516\'da kaleyi kuşattı ve kale Osmanlı yönetimine girdi. Bu tarih 1515 olarak da verilir.'],
      ['Harput\'un en eski camisi hangisi?', 'Artuklu hükümdarı Fahrettin Karaaslan\'ın 1156-1157\'de yaptırdığı Harput Ulu Camii. Minaresi hafifçe eğik olduğu için "Eğri Minareli Cami" olarak da anılır.'],
      ['Harput\'ta başka hangi camiler var?', 'Alacalı Camii (1203), Akkoyunlu döneminden Sarahatun Camii (1465), Ağa Camii (1559) ve Kurşunlu Camii (18. yüzyıl).'],
      ['Kazılarda ne bulundu?', '2005\'te başlayan kazılarda İç Kale\'de mescit, dükkan, konut, işlik ve derin bir sarnıç ortaya çıkarıldı. Kazılar bugün de sürüyor.'],
    ],
  },
  tarihce: {
    title: 'Elazığ\'ın Tarihçesi',
    qa: [
      ['Harput\'un ilk sakinleri kimdi?', 'Harput\'un ilk sakinlerinin Hurriler olduğu ve yerleşimin yaklaşık dört bin yıl öncesine uzandığı belirtilir. Hititler bu çevreyi İşuva adıyla andı.'],
      ['Harput adı ne anlama gelir?', 'Adın kökeni üzerine farklı görüşler var. Bir yoruma göre ad "taş kale" anlamına gelir.'],
      ['Bizans ve Araplar Harput\'a ne ad verdi?', 'Bizans kaynaklarında Ziata Castellum ve Kharpete, Arap kaynaklarında Hısn-ı Ziyad adıyla geçer.'],
      ['Türk dönemi nasıl başladı?', 'Emir Çubuk Bey 1085\'te Harput\'u Bizans\'tan aldı. 1115\'te Belek Gazi ile Artuklu dönemi başladı; 1234\'te Harput Anadolu Selçuklu Devleti\'ne katıldı.'],
      ['Mezra\'ya iniş nasıl oldu?', 'Mart 1834\'te vali Mehmet Reşit Paşa, kalenin eteğindeki Ağavat Mezrası\'nda bir konağa yerleşti. Bu konak ilk hükümet konağı oldu; sonraki valiler de burada oturdu ve halk Mezra\'ya göç etti.'],
      ['Mamuretülaziz adı nereden geliyor?', 'Mezra\'da kurulan yeni şehir 1 Ocak 1867\'de Sultan Abdülaziz\'e atfen Mamuretülaziz adını aldı. Vali Ahmet İzzet Paşa döneminde resmi kurumların tamamı ovaya taşındı.'],
      ['Elazığ adı ne zaman kondu?', 'Kasım 1937\'de ad "azık diyarı" anlamında Elazık yapıldı. 10 Aralık 1937\'deki yeni kararla "Elazığ" yazımı kabul edildi.'],
      ['Keban Barajı kenti nasıl etkiledi?', 'Barajın gölü en az 212 köyü etkiledi ve 30 binden fazla kişinin yer değiştirmesine yol açtı; boşaltılan köylerden gelen göç kent nüfusunu artırdı.'],
      ['Fırat Üniversitesi ne zaman kuruldu?', 'Yükseköğretim 1967\'de Yüksek Teknik Okul ile başladı. 11 Nisan 1975\'te kentteki kurumlar Fırat Üniversitesi adıyla birleşti.'],
      ['2020 depremi ne zaman oldu?', '24 Ocak 2020 akşamı, merkez üssü Sivrice yakınında olan 6,5 - 6,8 büyüklüğünde bir deprem oldu; kırktan fazla kişi öldü ve kentte geniş hasar oluştu.'],
    ],
  },
  badem: {
    title: 'Badem Şekeri',
    qa: [
      ['Badem şekeri nedir?', 'Kavrulmuş bademin şeker şerbetiyle kaplanmasıyla yapılan bir şekerlemedir. Kentte Osmanlı döneminden beri yapıldığı bilinir.'],
      ['Nasıl yapılır?', 'Yapım iki aşamalıdır: bademler önce kavrulur, sonra şerbet içinde, özel kazanlarda karıştırılarak şekerlenir.'],
      ['Şerbet nasıl hazırlanır?', 'Şerbet, şekerin suyla eritilmesiyle hazırlanır.'],
      ['Pürüzlü kabuk nasıl oluşur?', 'Kazanda karıştırılırken şerbet koyulaşır ve bademin çevresinde pürüzlü bir şeker kabuğu oluşur.'],
      ['Ne zaman yenir?', 'En çok Ramazan aylarında, iftardan sonra çayla birlikte tüketilir.'],
      ['Nerede üretilir?', 'Köylerde değil, şehir merkezindeki şekerci işletmelerinde üretilir.'],
      ['Yeni çeşitleri var mı?', 'Son yıllarda bazı üreticiler vişneli ve limonlu gibi yeni çeşitler deniyor.'],
      ['Badem Elazığ\'da yetişir mi?', 'Evet. 2024\'te il genelinde yaklaşık 32 bin dekar alandaki 472 bin badem ağacından hasat yapıldı.'],
      ['Çatalharman neden önemli?', '2024 badem hasat töreni merkeze bağlı Çatalharman köyünde düzenlendi.'],
      ['Coğrafi işareti var mı?', 'Badem şekerinin tescilli coğrafi işareti yok. İldeki benzer bir şekerleme olan Elazığ Orciği ise 2018\'de coğrafi işaret aldı.'],
    ],
  },
  hali: {
    title: 'Halı ve Kilim',
    qa: [
      ['Halı ve kilim ne için dokunurdu?', 'Halı, kilim ve cicim uzun süre evlerde günlük kullanım ve çeyiz için dokundu.'],
      ['Şavak halıları nedir?', 'Yöreye özgü renk ve motifleriyle ayrılan bir halı grubudur.'],
      ['Hangi düğüm kullanılır?', 'İncelenen halılarda Türk (Gördes) düğümü kullanılmıştır.'],
      ['Hangi iplik ve boyalar kullanılır?', 'Yün iplik ve çoğunlukla doğal boyalar kullanılmıştır.'],
      ['Örnekler hangi döneme ait?', 'Müzedeki örnekler 18. yüzyıl sonu ile 20. yüzyıl başı arasına tarihlenir.'],
      ['Hepsi Elazığ\'da mı dokundu?', 'Müzedeki eşik ve seccade halıları üzerine bir araştırma, bir kısmının Elazığ ve yöresinde dokunduğunu, bir kısmının ise başka bölgelerden getirildiğini gösterir.'],
      ['Kilimden neler yapılırdı?', 'Kilim ve cicimden çuval ve heybeler yapılırdı; halılar yer, duvar, sedir ve yastık için dokunurdu.'],
      ['Eski örnekleri nerede görebilirim?', 'Elazığ Arkeoloji ve Etnografya Müzesi\'nin halı-kilim salonunda.'],
      ['Bugün hâlâ dokunuyor mu?', 'Sınırlı ölçüde, evet. Palu\'da Halk Eğitim Merkezi kurslarında yöreye özgü motifler yeniden halılara işleniyor.'],
      ['Tescilli bir Elazığ kilimi var mı?', 'Hayır, Elazığ adına tescilli bir halı ya da kilim coğrafi işareti yok.'],
    ],
  },
  motifler: {
    title: 'Kilim Motifleri',
    qa: [
      ['Elibelinde ne anlatır?', 'Analık, doğurganlık ve bolluk. Elleri belinde duran kadın figürüdür; Anadolu\'nun ana tanrıça simgesi olarak karnında çocuk taşıyan anneyi anlatır.'],
      ['Koçboynuzu ne demek?', 'Erkeklik, güç ve kahramanlık. Kıvrılan iki koç boynuzudur ve Elibelinde\'nin karşılığı olan eril motiftir.'],
      ['Bereket motifi nasıl oluşur?', 'Elibelinde ile Koçboynuzu ikişer kez çizilip ortada birleşir: kadınlık ve erkekliğin birliğinden doğan bolluk.'],
      ['Kurt Ağzı neden dokunur?', 'Sürüyü kurttan korumak için. Açık bir ağzı andıran dişli biçimdir; hayvancılıkla geçinen ailenin dileğini taşır.'],
      ['Akrep motifi ne anlama gelir?', 'Kötülükten korunma. Çengelli bacaklı baklava gövde, akrebin sokmasından ve dışarıdan gelen tehlikeden korur.'],
      ['Göz motifi ne işe yarar?', 'Nazardan korur. İç içe baklavaların ortasında bir noktadır; kem gözü geri çevirmek için dokunur.'],
      ['Muska motifi neyi simgeler?', 'Koruma ve uğur. Üçgen bir muskadır; dokuyan için kilime dokunan muska, muskanın kendisi gibi korur.'],
      ['Su Yolu neyi anlatır?', 'Su ve hayat. Kesintisiz akan zikzak bir şerit, hayatın kaynağı olan suyu resmeder.'],
      ['Yıldız motifi ne anlama gelir?', 'Mutluluk ve şans. Basamaklı baklavalardan sekiz kollu bir yıldızdır, Süleyman mührü olarak da anılır.'],
      ['Hayat Ağacı neyi simgeler?', 'Ölümsüzlük. Dalları simetrik açılan bir ağaçtır; nar gibi çok tohumlu meyvelerle bereketi de anlatır.'],
    ],
  },
  mermer: {
    title: 'Vişne Mermeri',
    qa: [
      ['Vişne Mermeri nedir?', 'Alacakaya çevresindeki ocaklardan çıkarılan, koyu kırmızı-mor renkli bir süsleme taşıdır.'],
      ['Rengi neden vişne?', 'Zemini vişneyi andıran grimsi kırmızı-mor tonlardadır.'],
      ['Beyaz damarlar nedir?', 'Taşın zeminini bölen beyaz damarlar kalsittir.'],
      ['Gerçekten mermer mi?', 'Ticari adı mermer, ama kayacın yaklaşık yüzde doksanı serpantin minerallerinden oluşur; kayaç serpantinittir.'],
      ['Nereden çıkarılır?', 'Bilinen ocaklar Altıoluk çevresi ve Maden sınırındaki Gölalan bölgesidir.'],
      ['Guleman ofiyolit kuşağı nedir?', 'Ocakların bulunduğu kuşaktır; adını Alacakaya\'nın eski adı olan Guleman\'dan alır.'],
      ['Taş doğada nasıl bulunur?', 'Fay zonları boyunca blok ve moloz hâlinde bulunur.'],
      ['Ocaktan nasıl çıkarılır?', 'Bloklar elmas tel ve sondaj makineleriyle kesilerek çıkarılır.'],
      ['Üretim ne zaman başladı?', 'Sanayi tipi üretim 1984\'te başladı.'],
      ['Tescilli mi?', 'Evet. 27 Aralık 2023\'te 1515 numaralı mahreç işareti olarak tescil edildi. Benzer görünümdeki İtalyan taşı Rosso Levanto ile birlikte anılır.'],
    ],
  },
  kadin: {
    title: 'Elazığ\'ın Kadınları',
    qa: [
      ['Elazığlı kadınlar ne yapıyor?', 'Dokuma tezgâhlarında bir geleneği yaşatıyor, el emeğiyle gelir kazanıyor ve aynı masanın etrafında dayanışmayı büyütüyorlar.'],
      ['Dokuma nerede öğretiliyor?', 'Elazığ El Sanatları Merkezi\'nde. Kadınlar ipliği boyamaktan son düğümü atmaya kadar dokumanın her aşamasını öğreniyor.'],
      ['Halının ilk dersi nedir?', 'İpliği boyamak. Kadınlar ilk düğümden önce dokuma araçlarını kullanmayı ve iplikleri ahşap tezgâha hazırlamayı öğreniyor.'],
      ['Funda Sarıkaya kimdir?', 'Elazığ El Sanatları Merkezi\'nde usta öğretici. Dokuma bilgisini gelecek kuşaklara aktarmak istiyor.'],
      ['Kursiyer usta olabilir mi?', 'Evet. Kursu tamamlayan kadınlar halk eğitimi merkezlerinde ders verebiliyor ya da kendi atölyelerini açabiliyor.'],
      ['"Birlikte Üretip Birlikte Kazanıyoruz" nedir?', 'Yaklaşık iki bin kadının el sanatları eğitimi aldığı bir proje.'],
      ['Kadınlar ürünlerini nasıl satıyor?', 'Evde ya da dernekte yaptıkları çanta, takı ve makrome işlerini Kırmızı Montlular Derneği aracılığıyla satıp kendi gelirlerini elde ediyorlar.'],
      ['KADEM kurslarında ne yapıldı?', 'Gönüllü eğitmen Fethiye Yurten\'in de destek verdiği kurslarda kadınlar örgüden seramiğe farklı alanlarda çalıştı.'],
      ['Sergi gelirleri nereye gitti?', 'Kadınlar ürünlerini sergilerde sattı; gelir yardım kuruluşları aracılığıyla Gazze halkına ulaştırıldı.'],
      ['Badem Şekeri Atışı nasıl oynanır?', 'Şekeri sola ve aşağı çekip bırak. Klavyede yukarı ve aşağı oklarla açıyı, sağ ve sol oklarla gücü ayarla, boşlukla at.'],
    ],
  },

};

const pageId = () => (location.hash.match(/^#\/([\w-]+)/) || [])[1] || '';
const topic = () => PAGES[pageId()] || GENERAL;

function h(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h16v10H9.5L5 19.5v-4H4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/></svg>';
const CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export function mountChat() {
  const root = h('div', 'chat');
  const launch = h('button', 'chat-launch');
  launch.type = 'button';
  launch.setAttribute('aria-expanded', 'false');
  launch.setAttribute('aria-controls', 'chat-panel');
  launch.innerHTML = ICON + '<span>Soru sor</span>';

  const panel = h('section', 'chat-panel');
  panel.id = 'chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Rehber');
  panel.hidden = true;

  const head = h('header', 'chat-head');
  const title = h('h2', 'chat-title');
  const sub = h('p', 'chat-sub', 'Bir soru seçin, bu sayfadan cevaplayayım.');
  const close = h('button', 'chat-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Rehberi kapat');
  close.innerHTML = CLOSE;
  const headText = h('div');
  headText.append(title, sub);
  head.append(headText, close);

  const log = h('div', 'chat-log');
  log.setAttribute('aria-live', 'polite');
  const chips = h('div', 'chat-chips');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Hazır sorular');

  panel.append(head, log, chips);
  root.append(panel, launch);
  document.body.append(root);

  let shownFor = null;

  function reset() {
    const t = topic();
    shownFor = pageId();
    title.textContent = t.title;
    log.replaceChildren(h('p', 'chat-msg bot', `Merhaba. ${t.title} hakkında merak ettiklerinizi aşağıdan seçin.`));
    renderChips();
  }

  function renderChips() {
    const asked = new Set([...log.querySelectorAll('.chat-msg.me')].map((n) => n.textContent));
    const rest = topic().qa.filter(([q]) => !asked.has(q));
    chips.replaceChildren(...rest.map(([q, a]) => {
      const b = h('button', 'chat-chip', q);
      b.type = 'button';
      b.addEventListener('click', () => ask(q, a));
      return b;
    }));
    if (!rest.length) {
      const b = h('button', 'chat-chip again', 'Baştan başla');
      b.type = 'button';
      b.addEventListener('click', () => { reset(); chips.querySelector('button')?.focus(); });
      chips.append(b);
    }
  }

  function ask(q, a) {
    log.append(h('p', 'chat-msg me', q), h('p', 'chat-msg bot', a));
    renderChips();
    log.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    chips.querySelector('button')?.focus({ preventScroll: true });
  }

  function setOpen(on) {
    if (on && shownFor !== pageId()) reset();
    root.classList.toggle('open', on);
    launch.setAttribute('aria-expanded', String(on));
    if (on) {
      panel.hidden = false;
      requestAnimationFrame(() => chips.querySelector('button')?.focus({ preventScroll: true }));
    } else {
      setTimeout(() => { if (!root.classList.contains('open')) panel.hidden = true; }, 420);
    }
  }

  launch.addEventListener('click', () => setOpen(!root.classList.contains('open')));
  close.addEventListener('click', () => { setOpen(false); launch.focus(); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('open')) { e.stopPropagation(); setOpen(false); launch.focus(); }
  }, true);
  addEventListener('hashchange', () => {
    root.dataset.page = pageId() || 'map';
    if (root.classList.contains('open')) reset();
  });
  root.dataset.page = pageId() || 'map';
  reset();
}
