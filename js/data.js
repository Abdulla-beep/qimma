// بيانات المسارات من جدول «مسارات الهايكنق الرسمية في الإمارات».
// الإحداثيات تقريبية لنقطة البداية، لازم تتأكد منها قبل الإطلاق.
// fields: id, name, emirate, area, diff, audience, dist, authority, fees, notes, src, lat, lng, family, guided, wadi

const T = (id, name, emirate, area, diff, audience, dist, authority, fees, notes, src, lat, lng, family, guided, wadi) =>
  ({ id, name, emirate, area, diff, audience, dist, authority, fees, notes, src, lat, lng, family, guided, wadi });

export const TRAILS = [
  T('hatta-green', 'مسارات حتّا الخضراء', 'دبي', 'حتّا – Hatta Wadi Hub', 'سهل', 'عائلي / مبتدئين', 'جزء من شبكة 33 كم مشي', 'بلدية دبي / Hatta Wadi Hub', 'مجانية – الموسم يبدأ أكتوبر', '17 مسار مشي مصنّفة بالألوان مثل التزلج. فيها مواقف ودورات مياه و14 نقطة استراحة.', 'https://www.dm.gov.ae/?p=352921', 24.8040, 56.1270, true, false, false),
  T('hatta-blue', 'مسارات حتّا الزرقاء', 'دبي', 'حتّا – Hatta Wadi Hub', 'سهل–متوسط', 'مبتدئين+', 'جزء من شبكة 33 كم', 'بلدية دبي / Hatta Wadi Hub', 'مجانية', 'خطوة فوق المستوى الأخضر.', 'https://www.dm.gov.ae/?p=352921', 24.8045, 56.1278, true, false, false),
  T('hatta-red', 'مسارات حتّا الحمراء', 'دبي', 'حتّا – Hatta Wadi Hub', 'صعب', 'متوسطين / لياقة جيدة', 'جزء من شبكة 33 كم', 'بلدية دبي / Hatta Wadi Hub', 'مجانية', 'مناسبة للمشّائين المتمرسين وعدّائي الترايل.', 'https://www.dm.gov.ae/?p=352921', 24.8052, 56.1286, false, false, false),
  T('hatta-black', 'مسارات حتّا السوداء', 'دبي', 'حتّا – Hatta Wadi Hub', 'صعب جداً', 'محترفين', 'جزء من شبكة 33 كم', 'بلدية دبي / Hatta Wadi Hub', 'مجانية', 'أصعب مستوى في حتّا.', 'https://www.dm.gov.ae/?p=352921', 24.8060, 56.1294, false, false, false),
  T('hatta-sign', 'مسار علامة حتّا', 'دبي', 'حتّا', 'متوسط', 'مبتدئين بلياقة متوسطة', '7 كم ذهاب وعودة – 1 إلى 2 ساعة', 'Hatta Wadi Hub', 'مجاني', 'يبدأ من خلف Wadi Hub، ارتفاع حوالي 200 م.', 'https://brokenbootstravel.com/hiking-the-hatta-sign/', 24.8020, 56.1305, false, false, false),
  T('jais-farfar', 'فرفر – الجزء السفلي', 'رأس الخيمة', 'جبل جيس', 'سهل', 'عائلي / أطفال', '0.7 كم – 20 إلى 30 دقيقة', 'RAKTDA', 'مجاني', 'أقصر مسار في جبل جيس. تأكد من حالة المسارات السفلية قبل الطلعة.', 'https://visitjebeljais.com/wp-content/uploads/2019/08/Lower-trail-map.pdf', 25.9330, 56.1140, true, false, false),
  T('jais-teen', 'التين – الجزء السفلي', 'رأس الخيمة', 'جبل جيس', 'سهل', 'عائلي (مع انتباه)', '1.2 كم', 'RAKTDA', 'مجاني', 'فيه حواف حادة قريبة من الشارع، امسك يد الأطفال.', 'https://visitjebeljais.com/wp-content/uploads/2019/08/Lower-trail-map.pdf', 25.9340, 56.1152, true, false, false),
  T('jais-sidir', 'السدر – الجزء السفلي', 'رأس الخيمة', 'جبل جيس', 'سهل', 'عائلي / مبتدئين', '1.6 كم', 'RAKTDA', 'مجاني', 'منحدرات خفيفة.', 'https://visitjebeljais.com/wp-content/uploads/2019/08/Lower-trail-map.pdf', 25.9350, 56.1164, true, false, false),
  T('jais-asbaq', 'الأصبق – الجزء السفلي', 'رأس الخيمة', 'جبل جيس', 'سهل', 'عائلي', '2.2 كم', 'RAKTDA', 'مجاني', 'مناسب للعوائل اللي تبغى مشي أطول شوي.', 'https://visitjebeljais.com/wp-content/uploads/2019/08/Lower-trail-map.pdf', 25.9360, 56.1176, true, false, false),
  T('jais-samar', 'السمر – الجزء السفلي', 'رأس الخيمة', 'جبل جيس', 'متوسط', 'مبتدئين إلى متوسطين', '6 كم دائري – 1.5 إلى 4 ساعات', 'RAKTDA', 'مجاني', 'أطول المسارات السفلية ويشمل أجزاء من الباقي. ارتفاع حوالي 500 م.', 'https://visitjebeljais.com/blog/hiking-trails-jebel-jais', 25.9370, 56.1188, false, false, false),
  T('jais-ghaf', 'قمة الغاف – الجزء العلوي', 'رأس الخيمة', 'جبل جيس', 'متوسط', 'متوسطين / عوائل بأطفال كبار', '8.6 كم ذهاب وعودة', 'RAKTDA', 'مجاني', 'فيه مظلات واستراحات، والجو أبرد بحوالي 10 درجات.', 'https://visitjebeljais.com/blog/hiking-trails-jebel-jais', 25.9550, 56.1330, false, false, false),
  T('bg-shepherd', 'Upper Shepherd Walk (مع مرشد)', 'رأس الخيمة', 'جبل جيس – Bear Grylls Explorers Camp', 'سهل', 'مبتدئين / عائلي (من 8 سنوات)', '2.5 كم – ساعتين', 'RAKTDA / Bear Grylls Camp', '125 درهم للبالغ، أسعار أقل للأطفال', 'أسهل خيار وارتفاعه أقل.', 'https://visitjebeljais.com/jais-hiking', 25.9570, 56.1360, true, true, false),
  T('bg-wadiloop', 'The Wadi Loop (مع مرشد)', 'رأس الخيمة', 'جبل جيس – Bear Grylls Explorers Camp', 'سهل–متوسط', 'مبتدئين إلى متوسطين', '7.5 كم – 3 إلى 3.5 ساعة', 'RAKTDA / Bear Grylls Camp', '200 درهم للبالغ', 'صعود أكثر ومناظر شلالات.', 'https://visitjebeljais.com/jais-hiking', 25.9576, 56.1366, false, true, true),
  T('bg-oasiswalk', 'Hidden Oasis Walk (مع مرشد)', 'رأس الخيمة', 'جبل جيس – Bear Grylls Explorers Camp', 'سهل–متوسط', 'لياقة متوسطة', '7 كم – 3.5 إلى 4 ساعات', 'RAKTDA / Bear Grylls Camp', '200 درهم للبالغ', 'أول مسار انفتح للعامة بدون مرشد أيضاً.', 'https://visitjebeljais.com/jais-hiking', 25.9582, 56.1372, false, true, false),
  T('bg-oasisloop', 'Hidden Oasis Loop (مع مرشد)', 'رأس الخيمة', 'جبل جيس – Bear Grylls Explorers Camp', 'صعب', 'خبرة', '9.6 كم – 5 إلى 6 ساعات', 'RAKTDA / Bear Grylls Camp', '250 درهم للبالغ', 'أعلى ارتفاع 1,044 م.', 'https://visitjebeljais.com/jais-hiking', 25.9588, 56.1378, false, true, false),
  T('bg-pond', 'Hidden Pond (مع مرشد)', 'رأس الخيمة', 'جبل جيس – Bear Grylls Explorers Camp', 'صعب', 'خبرة', '9 كم – 6 ساعات', 'RAKTDA / Bear Grylls Camp', '250 درهم للبالغ', 'أعلى ارتفاع 1,137 م.', 'https://visitjebeljais.com/jais-hiking', 25.9594, 56.1384, false, true, false),
  T('jais-viaferrata', 'فيا فيراتا جبل جيس', 'رأس الخيمة', 'جبل جيس', 'صعب', 'من 14 سنة فما فوق', 'حوالي 3.5 ساعة', 'Bear Grylls Explorers Camp', 'مدفوع – المعدات والمدرب ضمن السعر', 'تسلق بحبال وأحزمة أمان.', 'https://visitjebeljais.com/jais-hiking', 25.9600, 56.1392, false, true, false),
  T('shawka-dam', 'مسار سد وادي الشوكة', 'رأس الخيمة', 'وادي الشوكة', 'سهل', 'عائلي', 'مسار مطوّر 10 كم (تقدر تمشي جزء منه)', 'RAKTDA', 'مجاني', 'يبدأ بدرج عند السد ويمر ببرك طبيعية. فيه دراجات جبلية، خلك قريب من الأطفال.', 'https://raktda.com/?p=2212', 25.1030, 56.0400, true, false, true),
  T('wadi-naqab', 'وادي النقب', 'رأس الخيمة', 'وادي النقب', 'سهل–متوسط', 'عائلي (الجزء الأول) / محترفين (الأعلى)', 'متفاوت', 'Visit RAK', 'مجاني', 'الجزء الأول سهل وفيه كهف وصخور. المسارات الأعلى للمتمرسين بس. الشبكة تنقطع.', 'https://visitjebeljais.com/blog/out-and-back-hiking-trails-in-ras-al-khaimah', 25.8700, 56.0850, true, false, true),
  T('stairway', 'درج الجنة (Stairway to Heaven)', 'رأس الخيمة', 'وادي غليلة – جبل جيس', 'صعب جداً', 'محترفين فقط', 'حوالي 12 كم – 8 إلى 10 ساعات', 'غير ممهد رسمياً', 'يُنصح بمرشد مرخص', 'من أخطر المسارات في الدولة. الأرقام من مصدر غير رسمي.', 'https://wow-rak.com/hiking-trails-ras-al-khaimah', 25.9800, 56.1000, false, false, true),
  T('seven-summits', 'القمم السبع (Seven Summits)', 'الفجيرة', 'مدينة الفجيرة – حديقة العلم', 'سهل', 'عائلي / مبتدئين', '2 إلى 2.5 كم دائري – حوالي 30 دقيقة', 'Fujairah Adventures', 'مجاني، مواقف متوفرة', 'على كل قمة حصن. فيه درج حاد في الجزء العلوي.', 'https://glimpsesofuae.com/hiking/', 25.1220, 56.3300, true, false, false),
  T('wadi-abadilah', 'وادي العبادلة', 'الفجيرة', 'مسافي', 'سهل–متوسط', 'عائلي (فيه برك في البداية)', '5.5 كم (يوصل لحد 12 كم باتجاه واحد)', 'Fujairah Adventures', 'ما يحتاج تصريح مسبق', 'من أشهر المسارات العائلية ويزدحم بالويكند.', 'https://glimpsesofuae.com/hiking/', 25.3700, 56.1500, true, false, true),
  T('tayebah', 'مسار الطيبة التراثي (WP-3)', 'الفجيرة', 'الطيبة – مسافي', 'سهل–متوسط', 'عائلي / مبتدئين+', 'حوالي 4.8 كم', 'Fujairah Adventures', 'مجاني', 'يبدأ من حصن العلم بقرية الطيبة. فيه فلج قديم وبرك بعد المطر.', 'https://thenationalnews.com/news/uae/2024/12/21/where-are-fujairahs-new-hiking-trails-and-how-do-you-reach-them', 25.3720, 56.1800, true, false, true),
  T('ain-sharia', 'عين الشريعة (المسار الجيولوجي)', 'الفجيرة', 'الطويين', 'صعب', 'متوسطين+', '8.8 كم', 'Fujairah Adventures', 'تسجيل رقمي إلزامي عبر تطبيق Fujairah Adventures – يحتاج سيارة 4x4', 'نقوش صخرية قديمة ومعالم جيولوجية.', 'https://insurancemarket.ae/lifestyle/6-must-try-hiking-trails-in-the-uae', 25.5400, 56.0700, false, false, false),
  T('tawyeen', 'مسارات الطويين', 'الفجيرة', 'الطويين', 'متوسط', 'متوسطين / متسلقين', 'غير محدد', 'Fujairah Adventures', 'بعض المسارات فيها إضاءة بالطاقة الشمسية للمشي الليلي', 'تسلق صخور ونقوش أثرية وكهوف ونقاط مشاهدة.', 'https://tourism.fujairah.ae/destinations/hiking', 25.5500, 56.0800, false, false, false),
  T('hamri', 'جبل الحمري', 'الفجيرة', 'الفجيرة', 'غير محدد', 'خبرة', 'غير محدد', 'Fujairah Adventures', 'تسجيل رقمي إلزامي', 'منطقة خلفية (backcountry).', 'https://www.travelandtourworld.com/news/article/7sc4nxv17wmk/', 25.5000, 56.1000, false, false, false),
  T('bithnah-heritage', 'مسار البثنة للطبيعة والتراث', 'الفجيرة', 'البثنة', 'سهل', 'عائلي', 'غير محدد', 'Fujairah Adventures', 'مجاني', 'تاريخ عمره 3000 سنة قرب قلعة البثنة.', 'https://nukta.com/exploring-uaes-most-beautiful-and-underrated-hiking-trails', 25.1800, 56.2400, true, false, false),
  T('bithnah-hike', 'مسار البثنة للهايكنق', 'الفجيرة', 'البثنة', 'متوسط', 'مبتدئين+', 'غير محدد', 'Fujairah Adventures', 'مجاني', 'النسخة الأطول من مسار البثنة.', 'https://www.loc.wiki/hiking-trails/al-bitnah-hiking-trail-fujairah-163958354', 25.1810, 56.2420, false, false, false),
  T('bidiyah', 'مسار البدية', 'الفجيرة', 'البدية', 'سهل', 'عائلي / أطفال', 'قصير', 'Fujairah Adventures', 'مجاني', 'قصير وتقدر تجمعه مع نشاط ثاني قريب.', 'https://glimpsesofuae.com/?p=5006', 25.4400, 56.3500, true, false, false),
  T('dhaher', 'مسارات الظاهر (وادي وعب الحنا)', 'الفجيرة', 'الظاهر – طريق دبا', 'سهل–متوسط', 'عائلي', 'من مشي قصير لعدة كيلومترات', 'Fujairah Adventures', 'مجاني', 'برك كبريتية، من أشهر مناطق الهايكنق.', 'https://visitrasalkhaimah.com/blog/top-hiking-trails-with-kids-in-uae', 25.4000, 56.2800, true, false, true),
  T('fuj-adventure-park', 'مسارات حديقة الفجيرة للمغامرات', 'الفجيرة', 'مدينة الفجيرة', 'سهل', 'عائلي / مبتدئين / أصحاب الهمم', 'غير محدد', 'حكومة الفجيرة – السياحة', 'مجاني', 'بحيرة طبيعية واستراحات كثيرة. المسار الساحلي مشترك مع الدراجات.', 'https://tourism.fujairah.ae/destinations/hiking', 25.1400, 56.3000, true, false, false),
  T('sharia', 'مسارات الشرية', 'الفجيرة', 'الفجيرة', 'صعب', 'متوسطين بلياقة عالية', 'غير محدد', 'حكومة الفجيرة – السياحة', 'يُنصح تخطط مع خبير هايكنق', 'إطلالات على المزارع والقرى القديمة والمدينة.', 'https://tourism.fujairah.ae/destinations/hiking', 25.1600, 56.2800, false, false, false),
  T('wadi-maydaq', 'وادي ميدق', 'الفجيرة', 'الفجيرة', 'سهل', 'عائلي / مشي هادئ', 'غير محدد', 'حكومة الفجيرة – السياحة', 'مجاني', 'كهوف وأحافير.', 'https://tourism.fujairah.ae/destinations/hiking', 25.2700, 56.1500, true, false, true),
  T('wadi-khab', 'وادي خب إلى جبل يبر', 'الفجيرة', 'الفجيرة', 'صعب جداً', 'محترفين', 'غير محدد', 'حكومة الفجيرة – السياحة', 'يُنصح بمرشد', 'يوصل لجبل يبر.', 'https://tourism.fujairah.ae/destinations/hiking', 25.6000, 56.1200, false, false, true),
  T('fuj-2024', 'مسارات 2024: سال خيل، قفير، وادي الملح', 'الفجيرة', 'طريق دبا / طريق البيضاء', 'غير محدد', 'متفاوت (لكل المستويات)', 'غير محدد', 'Fujairah Adventures', 'مراقبة ذكية للمتنزهين ومفتشين عند البداية', 'مسارات تاريخية كانت طرق تجارة بين المدن.', 'https://thenationalnews.com/news/uae/2024/12/21/where-are-fujairahs-new-hiking-trails-and-how-do-you-reach-them', 25.4800, 56.2000, false, false, true),
  T('wadi-ghana', 'وادي الغنا', 'الفجيرة', 'طريق مسافي – دبا', 'متوسط', 'مبتدئين+ / متوسطين', 'حوالي 8 كم', 'غير مؤكد', 'مجاني', 'مسار معلّم وفيه تسلق صخور بسيط.', 'https://glimpsesofuae.com/hiking/', 25.4500, 56.2000, false, false, true),
  T('ahfara', 'الأحفرة', 'الفجيرة', 'الفجيرة', 'متوسط', 'مبتدئين+', 'حوالي ساعة مشي', 'غير مؤكد', 'مجاني', 'معلّم بوضوح وفيه عدة طلعات.', 'https://glimpsesofuae.com/hiking/', 25.3000, 56.2000, false, false, false),
  T('fuqait', 'مسار الفقيت الساحلي', 'الفجيرة', 'دبا', 'متوسط', 'مبتدئين+', '6.2 كم', 'Fujairah Adventures', 'غير محدد', 'مصدر واحد فقط، يحتاج تأكيد.', 'https://www.travelandtourworld.com/news/article/7sc4nxv17wmk/', 25.6100, 56.2700, false, false, false),
  T('rabi-tower', 'مسار برج الربي', 'الشارقة', 'خورفكان', 'سهل', 'عائلي / مبتدئين', '3.5 إلى 6 كم دائري – 1.5 إلى 3 ساعات', 'حكومة الشارقة', 'مجاني – مفتوح 24 ساعة', 'البرج مبني سنة 1915. فيه مقهى بإطلالة على الخليج.', 'https://kidzapp.com/kids-activities/sharjah/outdoor-nature/al-rabi-tower-and-hiking-trail-114073', 25.3430, 56.3350, true, false, false),
  T('rafisah', 'سد الرفيصة إلى استراحة السحب', 'الشارقة', 'خورفكان', 'سهل–متوسط', 'مبتدئين وخبرة', 'حوالي 7 كم – 1 إلى 1.5 ساعة لكل اتجاه', 'سياحة الشارقة (Visit Sharjah)', 'مجاني – مطعم في استراحة السحب', 'إطلالة على بحر العرب وخورفكان.', 'https://www.visitsharjah.com/al-rafisah-dam/experiences/the-walk/', 25.3100, 56.2700, false, false, false),
  T('wadi-shees', 'مسار وادي شيص الطبيعي', 'الشارقة', 'خورفكان – شيص', 'سهل', 'عائلي', 'غير محدد', 'حكومة الشارقة', 'مجاني', 'فلج ماء جاري وواحة نخيل. المواقف قليلة.', 'https://visitrasalkhaimah.com/blog/top-hiking-trails-with-kids-in-uae', 25.2800, 56.2500, true, false, true),
  T('ghail-dam', 'سد الغيل – كلباء', 'الشارقة', 'كلباء', 'غير محدد', 'مبتدئين+', '2 كم (قمة واحدة) أو 5.5 كم (مع اللفة)', 'غير مؤكد', 'مجاني', 'قمتين ولفة اختيارية حول السد.', 'https://glimpsesofuae.com/hiking/', 25.0300, 56.3000, false, false, false),
  T('buhais', 'مسار البحيص الجيولوجي', 'الشارقة', 'مليحة – المدام', 'سهل', 'عائلي', 'غير محدد', 'حكومة الشارقة', '10 دراهم لعمر 12 فما فوق', 'إطلالة على الجبال وقبور من العصر البرونزي.', 'https://glimpsesofuae.com/?p=2043', 25.1200, 55.8400, true, false, false),
  T('fossil-rock', 'صخرة الأحافير / جبل مليحة', 'الشارقة', 'مليحة', 'متوسط', 'متوسطين (فيه تسلق صخور)', 'غير محدد', 'حكومة الشارقة', 'مغلق للعامة إلا بإذن', 'أحافير بحرية عمرها أكثر من 80 مليون سنة.', 'https://glimpsesofuae.com/hiking/', 25.1300, 55.8800, false, false, false),
  T('masfout', 'مسار مصفوت (لفة جبل الأبيض)', 'عجمان', 'مصفوت', 'متوسط', 'عائلي مع الحذر', 'أعلى ارتفاع حوالي 600 م', 'حكومة عجمان – منتزه مصفوت', 'دورات مياه واستراحة (الجمعة إلى الأحد، 6 الصبح إلى 6 المسا)', 'يمر بمتحف مصفوت وحصن البومة وسد العويس. فيه نزول حاد بعد القمة الأولى.', 'https://no.wikiloc.com/hiking-trails/family-hike-jabal-alabyad-masfout-ajman-191205686', 24.8000, 56.1000, false, false, false),
  T('hafit-park', 'منتزه جبل حفيت الصحراوي (مع مرشد)', 'أبوظبي', 'العين', 'سهل–متوسط', 'عائلي', '2.5 إلى 5 كم', 'دائرة الثقافة والسياحة – أبوظبي', 'مفتوح يومياً من 8 الصبح إلى 6 المسا', 'مقابر أثرية ومنطقة تخييم واستراحات مظللة.', 'https://visitalain.ae/en/experiences/adventure/jebel-hafit-desert-park', 24.0900, 55.7800, true, true, false),
  T('hafit-summit', 'مسار قمة جبل حفيت', 'أبوظبي', 'العين – مبزرة الخضراء', 'صعب', 'متوسطين / خبرة', '8.4 كم – 3 إلى 4 ساعات', 'Visit Abu Dhabi', 'المشي على شارع الجبل الرئيسي غير مسموح', 'ثاني أعلى قمة في الإمارات، 1,249 م.', 'https://visitabudhabi.ae/en/things-to-do/sports-activities/walking', 24.0700, 55.7500, false, false, false),
];

export const EMIRATES = ['دبي', 'رأس الخيمة', 'الفجيرة', 'الشارقة', 'عجمان', 'أبوظبي'];
export const DIFFS = ['سهل', 'سهل–متوسط', 'متوسط', 'صعب', 'صعب جداً', 'غير محدد'];

export const DIFF_STYLE = {
  'سهل': { c: '#1E6B3F', bg: '#E3F2E8', en: 'Easy' },
  'سهل–متوسط': { c: '#0B6B64', bg: '#DDF1EF', en: 'Easy–Moderate' },
  'متوسط': { c: '#8A5A00', bg: '#FFF1D6', en: 'Moderate' },
  'صعب': { c: '#B3400B', bg: '#FDE6D8', en: 'Hard' },
  'صعب جداً': { c: '#A11C1C', bg: '#FBE0E0', en: 'Very hard' },
  'غير محدد': { c: '#5B6660', bg: '#ECEEEC', en: 'Unrated' },
};

export const EMIRATE_EN = { 'أم القيوين': 'Umm Al Quwain', 'دبي': 'Dubai', 'رأس الخيمة': 'Ras Al Khaimah', 'الفجيرة': 'Fujairah', 'الشارقة': 'Sharjah', 'عجمان': 'Ajman', 'أبوظبي': 'Abu Dhabi' };

// مناطق الطقس: كل مسار يأخذ أقرب منطقة
export const WEATHER_ZONES = [
  { id: 'hatta', name: 'حتّا', lat: 24.80, lng: 56.12 },
  { id: 'jais', name: 'جبل جيس', lat: 25.94, lng: 56.12 },
  { id: 'rak-south', name: 'جنوب رأس الخيمة', lat: 25.10, lng: 56.04 },
  { id: 'fujairah', name: 'الفجيرة', lat: 25.13, lng: 56.30 },
  { id: 'masafi', name: 'مسافي والطيبة', lat: 25.36, lng: 56.17 },
  { id: 'north-east', name: 'دبا والطويين', lat: 25.55, lng: 56.15 },
  { id: 'khorfakkan', name: 'خورفكان', lat: 25.33, lng: 56.32 },
  { id: 'mleiha', name: 'مليحة', lat: 25.12, lng: 55.86 },
  { id: 'alain', name: 'العين – جبل حفيت', lat: 24.08, lng: 55.77 },
];

export const EMERGENCY = [
  { num: '999', name: 'الشرطة', en: 'Police', hint: 'أي خطر أو حادث', hintEn: 'Any danger or accident', urgent: true },
  { num: '998', name: 'الإسعاف', en: 'Ambulance', hint: 'إصابة، إغماء، ضربة شمس', hintEn: 'Injury, fainting, heatstroke', urgent: true },
  { num: '995', name: 'البحث والإنقاذ', en: 'Search & Rescue', hint: 'ضياع أو محتجز في الجبل', hintEn: 'Lost or stuck in the mountains', urgent: true },
  { num: '997', name: 'الدفاع المدني', en: 'Civil Defence', hint: 'حريق أو حادث خطر', hintEn: 'Fire or hazardous incident', urgent: true },
  { num: '996', name: 'خفر السواحل', en: 'Coast Guard', hint: 'المسارات الساحلية والبحر', hintEn: 'Coastal trails and sea', urgent: false },
  { num: '800424', name: 'معلومات السموم', en: 'Poison Info', hint: 'لدغة ثعبان أو عقرب', hintEn: 'Snake or scorpion bite', urgent: false },
];

export const REPORT_TYPES = [
  { id: 'photo', ar: 'طلعتي (صورة)', en: 'My hike (photo)', icon: 'camera', status: null },
  { id: 'closed', ar: 'المسار مسكّر', en: 'Trail closed', icon: 'ban', status: 'closed' },
  { id: 'maintenance', ar: 'صيانة', en: 'Maintenance', icon: 'tool', status: 'maintenance' },
  { id: 'flood', ar: 'سيول أو ماء جاري', en: 'Flooding', icon: 'wave', status: 'flood' },
  { id: 'rocks', ar: 'صخور ساقطة', en: 'Fallen rocks', icon: 'rock', status: null },
  { id: 'signs', ar: 'علامات ناقصة', en: 'Missing signs', icon: 'sign', status: null },
  { id: 'crowded', ar: 'زحمة', en: 'Crowded', icon: 'people', status: null },
  { id: 'open', ar: 'المسار مفتوح وممتاز', en: 'Open & good', icon: 'check', status: 'open' },
  { id: 'suggestion', ar: 'اقتراح', en: 'Suggestion', icon: 'bulb', status: null },
  { id: 'tip', ar: 'نصيحة', en: 'Tip', icon: 'bulb', status: null, hidden: true },
];

export const POLICIES_URL = 'https://claude.ai/artifact/UfAZbwFfXns5SN7XDVG5By';

// صور مرخّصة من Wikimedia Commons (تظهر مع اسم المصوّر والرخصة)
const C = 'https://upload.wikimedia.org/wikipedia/commons/';
const TH = (path, file, w = 1280) => `${C}thumb/${path}/${file}/${w}px-${file}`;
export const PHOTOS = {
  jais: { src: TH('8/8e', 'View_from_Jebel_Jais_-_panoramio.jpg'), by: 'wilhelmtittes', lic: 'CC BY 3.0', page: 'File:View_from_Jebel_Jais_-_panoramio.jpg', place: 'جبل جيس' },
  hatta: { src: TH('c/c7', 'Hiking_trail_by_the_artificial_flowing_water_troughs_used_by_farms_in_Hatta_Dubai.jpg'), by: 'Lu2aidris', lic: 'CC BY-SA 4.0', page: 'File:Hiking_trail_by_the_artificial_flowing_water_troughs_used_by_farms_in_Hatta_Dubai.jpg', place: 'حتّا' },
  hattaDam: { src: TH('d/d6', 'Hatta_Dam.png'), by: 'Sudipsahoo123', lic: 'CC BY 4.0', page: 'File:Hatta_Dam.png', place: 'سد حتّا' },
  masfout: { src: TH('d/dc', 'Masfut_and_Hatta_-_Panoramic_view_from_Al_Bomah_Tower.jpg'), by: 'IbrahimKumar', lic: 'CC BY-SA 4.0', page: 'File:Masfut_and_Hatta_-_Panoramic_view_from_Al_Bomah_Tower.jpg', place: 'مصفوت وحتّا' },
  hafit: { src: TH('b/b7', 'Jebel_Hafeet_-_Aerial_View.jpg'), by: 'Nicolascornet', lic: 'CC BY-SA 4.0', page: 'File:Jebel_Hafeet_-_Aerial_View.jpg', place: 'جبل حفيت' },
  khorfakkan: { src: C + 'b/b4/The_best_Hiking_path_in_UAE_02.jpg', by: 'Ashiq pang', lic: 'CC BY-SA 4.0', page: 'File:The_best_Hiking_path_in_UAE_02.jpg', place: 'خورفكان' },
  masafi: { src: TH('4/40', 'Masafi_Fort.jpg'), by: 'Alexandermcnabb', lic: 'CC BY-SA 3.0', page: 'File:Masafi_Fort.jpg', place: 'مسافي' },
  fujairah: { src: TH('8/8e', 'Fujairah_Fort_Side_View%2C_Fujairah%2C_UAE.jpg'), by: 'Mike Che', lic: 'CC BY-SA 3.0', page: 'File:Fujairah_Fort_Side_View,_Fujairah,_UAE.jpg', place: 'الفجيرة' },
  bithnah: { src: TH('7/71', 'Al_Bithnah_Fort.jpg'), by: 'Marko', lic: 'CC BY-SA 4.0', page: 'File:Al_Bithnah_Fort.jpg', place: 'البثنة' },
  bidiyah: { src: TH('6/66', '2011-0209-Al_Badiyah_Mosque.jpg'), by: "Bobak Ha'Eri", lic: 'CC BY 3.0', page: 'File:2011-0209-Al_Badiyah_Mosque.jpg', place: 'البدية' },
  dibba: { src: TH('6/66', 'Dibba_09.jpg'), by: 'Bjoertvedt', lic: 'CC BY-SA 3.0', page: 'File:Dibba_09.jpg', place: 'دبا' },
  mleiha: { src: TH('6/65', 'Fossil_Rock%2C_UAE.jpg'), by: 'Johnhpbarlow', lic: 'CC BY-SA 4.0', page: 'File:Fossil_Rock,_UAE.jpg', place: 'مليحة' },
  shawka: { src: TH('5/59', 'Mountains_of_Wadi_Shawka_denoised.jpg'), by: 'Florian Kriechbaumer / Aristeas', lic: 'CC BY-SA 4.0', page: 'File:Mountains_of_Wadi_Shawka_denoised.jpg', place: 'وادي الشوكة' },
};

export const TRAIL_PHOTO = {
  'hatta-green': 'hatta', 'hatta-blue': 'hattaDam', 'hatta-red': 'masfout', 'hatta-black': 'hatta', 'hatta-sign': 'masfout',
  'shawka-dam': 'shawka', 'wadi-naqab': 'shawka', 'stairway': 'jais',
  'seven-summits': 'fujairah', 'fuj-adventure-park': 'fujairah', 'sharia': 'fujairah',
  'wadi-abadilah': 'masafi', 'tayebah': 'masafi', 'wadi-maydaq': 'masafi', 'ahfara': 'masafi', 'wadi-ghana': 'masafi',
  'ain-sharia': 'dibba', 'tawyeen': 'dibba', 'hamri': 'dibba', 'wadi-khab': 'dibba', 'fuj-2024': 'dibba', 'fuqait': 'dibba', 'dhaher': 'dibba',
  'bithnah-heritage': 'bithnah', 'bithnah-hike': 'bithnah', 'bidiyah': 'bidiyah',
  'rabi-tower': 'khorfakkan', 'rafisah': 'khorfakkan', 'wadi-shees': 'khorfakkan', 'ghail-dam': 'khorfakkan',
  'buhais': 'mleiha', 'fossil-rock': 'mleiha', 'masfout': 'masfout', 'hafit-park': 'hafit', 'hafit-summit': 'hafit',
};
export const photoFor = (t) => PHOTOS[TRAIL_PHOTO[t.id] || (t.emirate === 'رأس الخيمة' ? 'jais' : 'jais')];

export const REGIONS = [
  { emirate: 'رأس الخيمة', photo: 'jais', tag: 'سقف الإمارات', tagEn: 'Roof of the UAE' },
  { emirate: 'الفجيرة', photo: 'fujairah', tag: 'حصون وأودية', tagEn: 'Forts & wadis' },
  { emirate: 'دبي', photo: 'hatta', tag: 'حتّا والسدود', tagEn: 'Hatta & dams' },
  { emirate: 'الشارقة', photo: 'khorfakkan', tag: 'خورفكان ومليحة', tagEn: 'Khor Fakkan & Mleiha' },
  { emirate: 'أبوظبي', photo: 'hafit', tag: 'جبل حفيت', tagEn: 'Jebel Hafeet' },
  { emirate: 'عجمان', photo: 'masfout', tag: 'مصفوت', tagEn: 'Masfout' },
];

// منشورات أمثلة من فريق التطبيق (مب من جهات رسمية)
export const SEED_POSTS = [
  { id: 'seed-1', team: true, author: 'فريق قِمّة', trailId: 'wadi-abadilah', type: 'tip', text: 'نصيحة الويكند: وادي العبادلة يزدحم بعد 8 الصبح. ابدأ بدري وخذ ماي زيادة، البرك تكون حلوة بعد المطر.', hoursAgo: 5, confirms: 12, photo: 'masafi', reacts: { fire: 9, clap: 14, heart: 6 } },
  { id: 'seed-2', team: true, author: 'فريق قِمّة', trailId: 'jais-ghaf', type: 'photo', text: '📸 صورة الأسبوع: الإطلالة من جبل جيس. الجو فوق أبرد بحوالي 10 درجات، لا تنسى جاكيت خفيف.', hoursAgo: 9, confirms: 21, photo: 'jais', reacts: { fire: 31, clap: 12, heart: 40 } },
  { id: 'seed-3', team: true, example: true, author: 'مثال: بلاغ من هايكر', trailId: 'jais-samar', type: 'signs', text: 'علامة ناقصة عند التقاطع الثاني. هذا مثال على شكل البلاغ لما الناس يبلّغون عن مساراتهم.', hoursAgo: 26, confirms: 7, reacts: { clap: 5 } },
  { id: 'seed-4', team: true, author: 'فريق قِمّة', trailId: 'rabi-tower', type: 'photo', text: '📸 مسار برج الربي في خورفكان: من أجمل المسارات العائلية، والبرج مبني سنة 1915.', hoursAgo: 48, confirms: 15, photo: 'khorfakkan', reacts: { fire: 8, heart: 22 } },
];
