export const sources = {
  iupac: ['IUPAC · Periyodik tablo', 'https://iupac.org/what-we-do/periodic-table-of-elements/'],
  nist: ['NIST ASD · Nötr atom verileri', 'https://physics.nist.gov/cgi-bin/ASD/ie.pl?at_num_out=on&el_name_out=on&sp_name_out=on&shells_out=on&spectra=H-Og+i&units=1&unc_out=on&biblio=on'],
  seaborg: ['Glenn T. Seaborg, 1969', 'https://doi.org/10.1021/ed046p626'],
  pyykko: ['Pekka Pyykkö, 2011 · Dirac–Fock', 'https://doi.org/10.1039/C0CP01575J'],
  dfs: ['Fricke ve Soff, 1977 · Dirac–Fock–Slater, Tablo I', 'https://kobra.uni-kassel.de/server/api/core/bitstreams/5794cd7d-b630-451c-bca6-29874414e6df/content#page=8'],
  review: ['Giuliani ve ark., 2019 · Oganesson and beyond', 'https://doi.org/10.1103/RevModPhys.91.011001'],
  relativity: ['Pekka Pyykkö, 1988 · Relativistik etkiler', 'https://doi.org/10.1021/cr00085a006'],
  lab: ['Berkeley Lab · Livermoryum deneyi', 'https://nuclearscience.lbl.gov/2024/10/01/towards-the-discovery-of-new-elements-production-of-livermorium-z116-with-50ti/'],
  flerovium: ['Yakushev ve ark. · Flerovyumun altınla etkileşimi', 'https://doi.org/10.3389/fchem.2022.976635'],
  flEnergy: ['Kaygorodov ve ark. · Fl iyonlaşma enerjisi hesabı', 'https://arxiv.org/abs/2202.08304'],
  smits: ['Smits ve ark., 2023 · Relativistik atom verileri, Tablo 2', 'https://doi.org/10.1016/j.physrep.2023.09.004'],
};

export const chapters = ['Atom ve orbitaller', 'Çekirdek ve sınırlar', 'Periyodik tabloyu genişletmek'];

export const lessons = [
  {
    id: 'modeller', chapter: 0, title: 'Seaborg ve Pyykkö modelleri', icon: 'grid',
    intro: 'Periyodik tablonun nereye kadar uzanabileceği, elektronların hangi orbitalleri doldurduğuna bağlıdır.',
    sections: [
      ['Tabloyu nasıl okuruz?', 'Atom numarası Z, çekirdekteki proton sayısıdır. Nötr bir atomun elektron sayısı da Z’dir. Elektron dizilimi bu elektronların hangi alt kabuklarda bulunduğunu özetler. Orbital ise bir elektronun uzaydaki olasılık dağılımını tanımlayan kuantum durumudur.'],
      ['İki genişletme önerisi', 'Periyodik tablonun satırlarına periyot, sütunlarına grup denir. s, p, d, f ve g blokları alt kabuklarla ilişkilidir. Seaborg, bilinen tablonun ötesinde 5g ve 6f alt kabuklarının dolacağı bir süperaktinit serisi önerdi. Pyykkö, atom ve iyon hesaplarından yararlanarak 172’ye kadar farklı bir yerleşim geliştirdi.'],
    ],
    visual: ['İki tablo, iki yaklaşım', ['Seaborg · Süperaktinit serisi', 'Pyykkö · Atom ve iyon hesapları', 'Ortak soru · Yeni element hangi gruba benzer?']],
    detail: 'Pyykkö’nün şemasında 5g dizisi 121–138’e yerleşir, ancak serinin başındaki nötr atomların 8p₁/₂, 7d veya 6f orbitalleri dolu olabilir.',
    question: ['Bir elementin tablodaki bloğu, nötr atomun elektron dizilimini tek başına verir mi?', 'Yerleşim kuralı modele bağlıdır. Pyykkö bazı blok atamalarında iyon hesaplarını kullanır.'],
    refs: ['seaborg', 'pyykko'], link: ['#/veri/bloklar', 'Blok şemasını aç'],
  },
  {
    id: 'relativistik-etkiler', chapter: 0, title: 'Relativistik etkiler', icon: 'wave',
    intro: 'Çekirdek yükü büyüdükçe özellikle çekirdeğe yakın elektronların davranışını açıklamak için özel görelilik gerekir.',
    sections: [
      ['Yük neden önemli?', 'Daha çok proton, elektrona uygulanan elektrostatik çekimi artırır. Çekirdek çevresinde elektronun momentumunun büyümesiyle relativistik katkılar belirginleşir. Bu katkılar orbital boyutlarını ve enerji sırasını değiştirebilir.'],
      ['p düzeyi neden ayrılır?', 'Elektronun spin açısal momentumu ile orbital açısal momentumu birbirine bağlanır. Bu etkileşim p₁/₂ ve p₃/₂ alt düzeylerini farklı enerjilere taşır. Büyük bir ayrılma, hangi elektronların bağ yapmaya uygun olduğunu değiştirebilir.'],
    ],
    visual: ['Spin-yörünge ayrılması · şematik'], diagram: 'spin',
    detail: 'p orbitalleri için yörüngesel açısal momentum kuantum sayısı ℓ=1’dir. Elektron spini s=½ ile birleşince toplam j, ½ veya 3/2 olur. Kapasiteleri sırasıyla 2 ve 4’tür.',
    question: ['p₁/₂ ile p₃/₂ arasında büyük enerji farkı varsa bağlar neden değişebilir?', 'Daha sıkı bağlı alt düzeydeki elektronların kimyasal bağa katılması bazı durumlarda daha zor olur.'],
    refs: ['relativity', 'review'], link: ['#/laboratuvar/p12', 'p₁/₂ orbitalini incele'],
  },
  {
    id: 'dogrudan-etki', chapter: 0, title: 'Doğrudan etki ve orbital büzülmesi', icon: 'in',
    intro: 'Bazı orbitallerde elektron bulma olasılığı çekirdeğe daha yakın bölgelerde yoğunlaşır.',
    sections: [
      ['Büzülme ne demek?', 's orbitalleri çekirdeğe yakın bölgede önemlidir. Relativistik hesap aynı atomda bu orbitallerin dağılımının içeri kaydığını ve enerjilerinin düşebildiğini gösterir. Büzülme, çekirdekten uzaklığa göre olasılık dağılımındaki değişimdir.'],
      ['p orbitallerinde aynı etki mi var?', 'Relativistik p₁/₂ bileşeni çekirdeğe yakın bölgeyi p₃/₂ bileşeninden daha fazla örnekleyebilir. Bu fark, spin-yörünge ayrılmasıyla birlikte p₁/₂’nin bazı ağır atomlarda daha güçlü kararlılaşmasına yol açar.'],
    ],
    visual: ['Aynı ölçekte orbital karşılaştırması'], orbital: 's',
    detail: 'Dirac dalga fonksiyonunda büyük ve küçük bileşenler bulunur. p₁/₂ durumunun küçük bileşeni s benzeri açısal davranış gösterir. Laboratuvardaki şekiller bu mekanizmayı nitel olarak temsil eder.',
    question: ['Olasılık eğrisinin tepe noktası sola kayarsa ne anlam çıkarırsın?', 'En olası uzaklık azalır. Elektronun radyal olasılık dağılımı daha iç bölgeye kaymıştır.'],
    refs: ['relativity', 'review'], link: ['#/laboratuvar/s', 'Büzülmeyi 3B incele'],
  },
  {
    id: 'dolayli-etki', chapter: 0, title: 'Dolaylı etki ve perdeleme', icon: 'out',
    intro: 'İç orbitallerin değişimi, aynı atomdaki dış orbitallerin boyutunu da etkiler.',
    sections: [
      ['Perdeleme nasıl çalışır?', 'İç elektronlar ile dış elektronlar birbirini iter. Bu yüzden dış elektron, çekirdeğin tam pozitif yükünün etkisini hissetmez. İç elektron dağılımı çekirdeğe doğru büzüldüğünde dış bölgelerdeki perdeleme artabilir.'],
      ['d ve f neden genişleyebilir?', 'Etkin çekirdek çekimi azaldığında bazı d ve f orbitalleri daha geniş bir alana yayılır ve daha zayıf bağlanabilir. Bu dolaylı katkının büyüklüğü atoma, orbitale ve diğer relativistik katkılara bağlıdır.'],
    ],
    visual: ['Perdeleme ve d orbitali'], orbital: 'd',
    detail: 'Çok elektronlu sistemlerde dolaylı katkıyı görmek için relativistik ve relativistik olmayan hesapları aynı atom ve aynı yöntem koşullarında karşılaştırmak gerekir.',
    question: ['İç orbital büzülürken dış orbital nasıl genişleyebilir?', 'İç elektronların dağılımı ve dış elektronun hissettiği etkin çekim birlikte değişir.'],
    refs: ['relativity'], link: ['#/laboratuvar/d', 'Genişlemeyi 3B incele'],
  },
  {
    id: 'dirac-fock', chapter: 0, title: 'Dirac–Fock hesaplamaları', icon: 'loop',
    intro: 'Dirac–Fock yöntemi göreliliği ve elektronların birbirini nasıl etkilediğini aynı atom modeline taşır.',
    sections: [
      ['İki fikir birleşiyor', 'Dirac denklemi tek elektronun relativistik davranışını tanımlar. Çok elektronlu bir atomda her elektron, çekirdek ile diğer elektronların oluşturduğu ortalama alan içinde ele alınır. Fock yaklaşımı aynı tür elektronların değiş-tokuş etkisini de hesaba katar.'],
      ['Hesap nasıl ilerler?', 'İlk orbital tahminiyle ortalama alan oluşturulur. Bu alanda denklemler çözülür, orbitaller güncellenir ve yeni alan hesaplanır. Değişim yeterince küçülünce enerji düzeyleri ve olası dizilimler karşılaştırılır.'],
    ],
    visual: ['Kendiyle tutarlı alan', ['İlk orbital tahmini', 'Ortalama alanı hesapla', 'Orbitalleri güncelle', 'Değişim küçükse sonucu kaydet']],
    detail: 'Fricke ve Soff’un Dirac–Fock–Slater yöntemi değiş-tokuş terimini Slater yaklaşımıyla ele alır. Pyykkö’nün yayımladığı Dirac–Fock değerleri farklı bir hesap yaklaşımıdır.',
    question: ['Neden ilk orbital tahminiyle yetinilmez?', 'Orbitaller değişince diğer elektronların hissettiği alan da değişir. Sonuç bu alanla tutarlı olana kadar güncellenir.'],
    refs: ['pyykko', 'dfs'], link: ['#/veri/matris', 'Hesaplanmış dizilimleri aç'],
  },
  {
    id: 'kararlilik-adasi', chapter: 1, title: 'Kararlılık adası', icon: 'island',
    intro: 'Bazı proton ve nötron birleşimleri, çevresindeki süperağır izotoplardan daha uzun süre var olabilir.',
    sections: [
      ['Aynı element, farklı ömür', 'İzotoplar aynı proton sayısına, farklı nötron sayılarına sahiptir. Yarı ömür, çok sayıda benzer çekirdeğin yarısının bozunması için geçen süredir. Dolayısıyla Z tek başına bir çekirdeğin yarı ömrünü belirlemez.'],
      ['Ada fikri nereden geliyor?', 'Çekirdek kabuk modellerinde bazı proton ve nötron sayılarında kabuklar dolar. Bu durum fisyona karşı daha fazla direnç ve görece uzun yarı ömür sağlayabilir. N=184 sık çalışılan bir nötron sayısıdır. Önerilen proton sayıları ve ömürler modele göre değişir.'],
    ],
    visual: ['Proton–nötron haritası · şematik'], diagram: 'island',
    detail: 'Model çalışmalarında örneğin Z=114, 120 ve 126 civarında proton kabuk kapanmaları tartışılır. Kesin bir ada merkezi veya nihai yarı ömür için deney gerekir.',
    question: ['Aynı elementin iki izotopu niçin farklı yarı ömre sahip olabilir?', 'Nötron sayısı değiştiğinde çekirdeğin yapısı ve bozunma olasılıkları değişebilir.'],
    refs: ['review'],
  },
  {
    id: 'uretim', chapter: 1, title: 'Süperağır element üretimi neden zor?', icon: 'collision',
    intro: 'Başarılı bir çarpışma, hayatta kalan bir çekirdek ve onu tanımlayan bir sinyal gerekir.',
    sections: [
      ['Çarpışmadan çekirdeğe', 'Pozitif yüklü iki çekirdek birbirini iter. Yaklaşsalar bile füzyonun gerçekleşmesi seyrektir. Oluşan uyarılmış çekirdek soğurken fisyonla parçalanabilir.'],
      ['Bir atomu nasıl tanırız?', 'Az sayıdaki ürünün yarı ömrü kısa olabilir. Araştırmacılar ayırıcı ve algılayıcı kullanarak ürünün bozunmalarını kaydeder. Beklenen enerji ve zaman örüntüsü, bozunma zincirini tanımalarına yardımcı olur. Berkeley Lab ekibi bir deneyde 22 günde yalnızca iki livermoryum olayı bildirdi.'],
    ],
    visual: ['Nadir olayın izi', ['Çekirdekler yaklaşır', 'Füzyon olursa yeni çekirdek doğar', 'Hayatta kalırsa bozunma zinciri kaydedilir']],
    detail: 'Tepkime tesir kesiti, belirli bir tepkimenin ne kadar olası olduğunu ifade eden bir ölçüdür. Süperağır elementlerin üretiminde çok küçük olabilir.',
    question: ['Bir deneyde neden uzun süre veri toplanır?', 'Çok az sayıda çekirdek üretilir ve bunların güvenilir biçimde tanımlanması için yeterli olay kaydı gerekir.'],
    refs: ['lab', 'review'],
  },
  {
    id: 'z172', chapter: 1, title: 'Z = 172 ve kritik çekirdek yükü', icon: 'limit',
    intro: 'Periyodik tablo önerisinin kapsamı ile relativistik atom modelindeki kritik eşik iki ayrı kavramdır.',
    sections: [
      ['172 nereden geliyor?', 'Pyykkö’nün önerisi 172’ye kadar uzanır. Sonlu boyutlu bir çekirdeğin elektrik alanını kullanan relativistik modellerde 1s enerji düzeyi yaklaşık Z=172–173 civarında negatif enerji sürekliliğinin sınırına ulaşabilir.'],
      ['Eşikte fizik nasıl değişir?', 'Elektronun en düşük düzeyi çok şiddetli elektrik alanında olağan bağlı durum tanımının dışına çıkar. Bu bölgede kuantum elektrodinamiği gerekir. Kritik değer çekirdek boyutu ve model kabulleriyle değişir. Çekirdeğin oluşup oluşmayacağı veya yarı ömrü ayrı nükleer hesaplar gerektirir.'],
    ],
    visual: ['1s düzeyi ve kritik eşik · şematik'], diagram: 'limit',
    detail: 'Enerjinin işaretine durgun kütle enerjisi dahil edildiğinde alt sürekliliğin kenarı E = −mₑc² olur. Şema bir enerji hesabından sayısal değer üretmez.',
    question: ['Z=173 civarında hesaplanan elektronik eşik, o çekirdeğin yarı ömrünü belirler mi?', 'Yarı ömür, çekirdeğin proton ve nötron yapısına ve bozunma süreçlerine bağlıdır.'],
    refs: ['review', 'pyykko'],
  },
  {
    id: 'bloklar', chapter: 2, title: '119–172 dizilimleri ve yeni bloklar', icon: 'grid',
    intro: 'Aynı Z için nötr elektron dizilimini ve tahmini tablo yerleşimini ayrı ayrı okuyabilirsin.',
    sections: [
      ['Veri matrisi nasıl okunur?', 'Z değerini seçtiğinde Fricke ve Soff’un nötr atom hesabını, Pyykkö’nün önerdiği konumu ve varsa ayrı iyon hesaplarını görürsün. Her iyonun yükü, nötr atomdan kaç elektron eksildiğini gösterir.'],
      ['Neden sıra değişiyor?', 'Pyykkö’nün kompakt şeması 8. periyotta bazı 8p₃/₂ hücrelerini, 9s ve 9p₁/₂ hücrelerinden daha büyük Z değerleriyle gösterir. Bunun nedeni tablonun hücreleri seçilmiş orbital ve grup benzerliklerine göre yerleştirmesidir.'],
    ],
    visual: ['Pyykkö’nün önerdiği alt kabuklar', ['8. periyot · 8s, 5g, 8p₁/₂, 6f, 7d, 8p₃/₂', '9. periyot · 9s ve 9p₁/₂']],
    detail: 'Örneğin Z=121, Pyykkö’nün 5g dizisine yerleşir. Fricke ve Soff’un nötr temel hâl hesabı [Og] 8s² 8p₁/₂¹ verir.',
    question: ['Z=121’in 5g bloğuna konması nötr atomunda 5g elektronu olduğunu gösterir mi?', 'Blok bir model yerleşimidir. Nötr atom için ayrıca hesaplanan dizilimi kontrol et.'],
    refs: ['pyykko', 'dfs'], link: ['#/veri/bloklar', '8. ve 9. periyotları aç'],
  },
  {
    id: 'grup-benzerligi', chapter: 2, title: 'Grup benzerliği ve relativistik sapma', icon: 'compare',
    intro: 'Bir elementin grubu kimyasal davranışı hakkında ipucu verir. Ağır atomlarda orbital enerjileri bu beklentiyi değiştirebilir.',
    sections: [
      ['Kurşun ve flerovyum', 'Pb ve Fl, 14. gruptadır. Klasik benzerlik, dış kabukta s²p² düzeninden gelir. Fl’de 7p₁/₂ alt düzeyi güçlü biçimde kararlılaşır ve dolabilir. Teori böylece Pb ile aynı grupta olsa da bazı bağlanma özelliklerinin farklı olabileceğini öngörür.'],
      ['Deney bize ne söylüyor?', 'Atom bazında yapılan deneyler, Fl’nin altın yüzeyle etkileşimini ve uçuculuğuyla ilgili davranışı inceler. Bu gözlem tek başına saf flerovyumun kaynama noktasını vermez. İyonlaşma enerjisi karşılaştırmasında Pb’nin değerlendirilmiş değeriyle Fl için mevcut kaydın türünü birlikte kontrol et.'],
    ],
    visual: ['Aynı grup, farklı kanıt', ['Pb · 6p²', 'Fl · 7p₁/₂² teorik yorumu', 'Deney · Altın yüzeyle etkileşim']],
    detail: 'Grup 14 için +2 ve +4 yükseltgenme basamakları tanıdıktır. Relativistik kararlılaşmanın hangi bağlanma durumunu destekleyeceği ilgili atom ve molekül hesabına bağlıdır.',
    question: ['Fl’nin altın yüzeye tutunması hangi iddiayı doğrudan sınar?', 'Ölçüm belirli bir yüzeyle etkileşimi sınar. Saf maddenin tüm fiziksel ve kimyasal özellikleri için başka kanıtlar gerekir.'],
    refs: ['flerovium', 'flEnergy', 'review', 'nist'], link: ['#/veri/karsilastir/82/114', 'Pb ve Fl’yi karşılaştır'],
  },
];
