(function () {
  window.CampSeed.DATE_FORMATS = {
  "ko": {
    "pattern": "{year}년 {month} {day}일 {weekday}",
    "months": [
      "1월",
      "2월",
      "3월",
      "4월",
      "5월",
      "6월",
      "7월",
      "8월",
      "9월",
      "10월",
      "11월",
      "12월"
    ],
    "weekdays": [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "af": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "Januarie",
      "Februarie",
      "Maart",
      "April",
      "Mei",
      "Junie",
      "Julie",
      "Augustus",
      "September",
      "Oktober",
      "November",
      "Desember"
    ],
    "weekdays": [
      "Sondag",
      "Maandag",
      "Dinsdag",
      "Woensdag",
      "Donderdag",
      "Vrydag",
      "Saterdag"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sq": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "janar",
      "shkurt",
      "mars",
      "prill",
      "maj",
      "qershor",
      "korrik",
      "gusht",
      "shtator",
      "tetor",
      "nëntor",
      "dhjetor"
    ],
    "weekdays": [
      "e diel",
      "e hënë",
      "e martë",
      "e mërkurë",
      "e enjte",
      "e premte",
      "e shtunë"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "am": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "ጃንዋሪ",
      "ፌብሩዋሪ",
      "ማርች",
      "ኤፕሪል",
      "ሜይ",
      "ጁን",
      "ጁላይ",
      "ኦገስት",
      "ሴፕቴምበር",
      "ኦክቶበር",
      "ኖቬምበር",
      "ዲሴምበር"
    ],
    "weekdays": [
      "እሑድ",
      "ሰኞ",
      "ማክሰኞ",
      "ረቡዕ",
      "ሐሙስ",
      "ዓርብ",
      "ቅዳሜ"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ar": {
    "pattern": "{weekday}، {day} {month} {year}",
    "months": [
      "يناير",
      "فبراير",
      "مارس",
      "أبريل",
      "مايو",
      "يونيو",
      "يوليو",
      "أغسطس",
      "سبتمبر",
      "أكتوبر",
      "نوفمبر",
      "ديسمبر"
    ],
    "weekdays": [
      "الأحد",
      "الاثنين",
      "الثلاثاء",
      "الأربعاء",
      "الخميس",
      "الجمعة",
      "السبت"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "hy": {
    "pattern": "{year} թ. {month} {day}, {weekday}",
    "months": [
      "հունվարի",
      "փետրվարի",
      "մարտի",
      "ապրիլի",
      "մայիսի",
      "հունիսի",
      "հուլիսի",
      "օգոստոսի",
      "սեպտեմբերի",
      "հոկտեմբերի",
      "նոյեմբերի",
      "դեկտեմբերի"
    ],
    "weekdays": [
      "կիրակի",
      "երկուշաբթի",
      "երեքշաբթի",
      "չորեքշաբթի",
      "հինգշաբթի",
      "ուրբաթ",
      "շաբաթ"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "az": {
    "pattern": "{day} {month} {year}, {weekday}",
    "months": [
      "yanvar",
      "fevral",
      "mart",
      "aprel",
      "may",
      "iyun",
      "iyul",
      "avqust",
      "sentyabr",
      "oktyabr",
      "noyabr",
      "dekabr"
    ],
    "weekdays": [
      "bazar",
      "bazar ertəsi",
      "çərşənbə axşamı",
      "çərşənbə",
      "cümə axşamı",
      "cümə",
      "şənbə"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "eu": {
    "pattern": "{year}(e)ko {month}ren {day}(a), {weekday}",
    "months": [
      "urtarrila",
      "otsaila",
      "martxoa",
      "apirila",
      "maiatza",
      "ekaina",
      "uztaila",
      "abuztua",
      "iraila",
      "urria",
      "azaroa",
      "abendua"
    ],
    "weekdays": [
      "igandea",
      "astelehena",
      "asteartea",
      "asteazkena",
      "osteguna",
      "ostirala",
      "larunbata"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "be": {
    "pattern": "{weekday}, {day} {month} {year} г.",
    "months": [
      "студзеня",
      "лютага",
      "сакавіка",
      "красавіка",
      "мая",
      "чэрвеня",
      "ліпеня",
      "жніўня",
      "верасня",
      "кастрычніка",
      "лістапада",
      "снежня"
    ],
    "weekdays": [
      "нядзеля",
      "панядзелак",
      "аўторак",
      "серада",
      "чацвер",
      "пятніца",
      "субота"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "bn": {
    "pattern": "{weekday}, {day} {month}, {year}",
    "months": [
      "জানুয়ারি",
      "ফেব্রুয়ারি",
      "মার্চ",
      "এপ্রিল",
      "মে",
      "জুন",
      "জুলাই",
      "আগস্ট",
      "সেপ্টেম্বর",
      "অক্টোবর",
      "নভেম্বর",
      "ডিসেম্বর"
    ],
    "weekdays": [
      "রবিবার",
      "সোমবার",
      "মঙ্গলবার",
      "বুধবার",
      "বৃহস্পতিবার",
      "শুক্রবার",
      "শনিবার"
    ],
    "digits": [
      "০",
      "১",
      "২",
      "৩",
      "৪",
      "৫",
      "৬",
      "৭",
      "৮",
      "৯"
    ]
  },
  "bs": {
    "pattern": "{weekday}, {day}. {month} {year}.",
    "months": [
      "januar",
      "februar",
      "mart",
      "april",
      "maj",
      "juni",
      "juli",
      "august",
      "septembar",
      "oktobar",
      "novembar",
      "decembar"
    ],
    "weekdays": [
      "nedjelja",
      "ponedjeljak",
      "utorak",
      "srijeda",
      "četvrtak",
      "petak",
      "subota"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "bg": {
    "pattern": "{weekday}, {day} {month} {year} г.",
    "months": [
      "януари",
      "февруари",
      "март",
      "април",
      "май",
      "юни",
      "юли",
      "август",
      "септември",
      "октомври",
      "ноември",
      "декември"
    ],
    "weekdays": [
      "неделя",
      "понеделник",
      "вторник",
      "сряда",
      "четвъртък",
      "петък",
      "събота"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "my": {
    "pattern": "{year} {month} {day} {weekday}",
    "months": [
      "ဇန်နဝါရီ",
      "ဖေဖော်ဝါရီ",
      "မတ်",
      "ဧပြီ",
      "မေ",
      "ဇွန်",
      "ဇူလိုင်",
      "ဩဂုတ်",
      "စက်တင်ဘာ",
      "အောက်တိုဘာ",
      "နိုဝင်ဘာ",
      "ဒီဇင်ဘာ"
    ],
    "weekdays": [
      "တနင်္ဂနွေ",
      "တနင်္လာ",
      "အင်္ဂါ",
      "ဗုဒ္ဓဟူး",
      "ကြာသပတေး",
      "သောကြာ",
      "စနေ"
    ],
    "digits": [
      "၀",
      "၁",
      "၂",
      "၃",
      "၄",
      "၅",
      "၆",
      "၇",
      "၈",
      "၉"
    ]
  },
  "ca": {
    "pattern": "{weekday}, {day} {month} del {year}",
    "months": [
      "de gener",
      "de febrer",
      "de març",
      "d’abril",
      "de maig",
      "de juny",
      "de juliol",
      "d’agost",
      "de setembre",
      "d’octubre",
      "de novembre",
      "de desembre"
    ],
    "weekdays": [
      "diumenge",
      "dilluns",
      "dimarts",
      "dimecres",
      "dijous",
      "divendres",
      "dissabte"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ceb": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "Enero",
      "Pebrero",
      "Marso",
      "Abril",
      "Mayo",
      "Hunyo",
      "Hulyo",
      "Agosto",
      "Septiyembre",
      "Oktubre",
      "Nobyembre",
      "Disyembre"
    ],
    "weekdays": [
      "Domingo",
      "Lunes",
      "Martes",
      "Miyerkules",
      "Huwebes",
      "Biyernes",
      "Sabado"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ny": {
    "pattern": "{year}년 {month} {day}일 {weekday}",
    "months": [
      "1월",
      "2월",
      "3월",
      "4월",
      "5월",
      "6월",
      "7월",
      "8월",
      "9월",
      "10월",
      "11월",
      "12월"
    ],
    "weekdays": [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "zh": {
    "pattern": "{year}年{month}月{day}日{weekday}",
    "months": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "weekdays": [
      "星期日",
      "星期一",
      "星期二",
      "星期三",
      "星期四",
      "星期五",
      "星期六"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "zh-TW": {
    "pattern": "{year}年{month}月{day}日{weekday}",
    "months": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "weekdays": [
      "星期日",
      "星期一",
      "星期二",
      "星期三",
      "星期四",
      "星期五",
      "星期六"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "hr": {
    "pattern": "{weekday}, {day}. {month} {year}.",
    "months": [
      "siječnja",
      "veljače",
      "ožujka",
      "travnja",
      "svibnja",
      "lipnja",
      "srpnja",
      "kolovoza",
      "rujna",
      "listopada",
      "studenoga",
      "prosinca"
    ],
    "weekdays": [
      "nedjelja",
      "ponedjeljak",
      "utorak",
      "srijeda",
      "četvrtak",
      "petak",
      "subota"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "cs": {
    "pattern": "{weekday} {day}. {month} {year}",
    "months": [
      "ledna",
      "února",
      "března",
      "dubna",
      "května",
      "června",
      "července",
      "srpna",
      "září",
      "října",
      "listopadu",
      "prosince"
    ],
    "weekdays": [
      "neděle",
      "pondělí",
      "úterý",
      "středa",
      "čtvrtek",
      "pátek",
      "sobota"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "da": {
    "pattern": "{weekday} den {day}. {month} {year}",
    "months": [
      "januar",
      "februar",
      "marts",
      "april",
      "maj",
      "juni",
      "juli",
      "august",
      "september",
      "oktober",
      "november",
      "december"
    ],
    "weekdays": [
      "søndag",
      "mandag",
      "tirsdag",
      "onsdag",
      "torsdag",
      "fredag",
      "lørdag"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "nl": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "januari",
      "februari",
      "maart",
      "april",
      "mei",
      "juni",
      "juli",
      "augustus",
      "september",
      "oktober",
      "november",
      "december"
    ],
    "weekdays": [
      "zondag",
      "maandag",
      "dinsdag",
      "woensdag",
      "donderdag",
      "vrijdag",
      "zaterdag"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "eo": {
    "pattern": "{weekday}, la {day}-a de {month} {year}",
    "months": [
      "Januaro",
      "Februaro",
      "Marto",
      "Aprilo",
      "Majo",
      "Junio",
      "Julio",
      "Aŭgusto",
      "Septembro",
      "Oktobro",
      "Novembro",
      "Decembro"
    ],
    "weekdays": [
      "dimanĉo",
      "lundo",
      "mardo",
      "merkredo",
      "ĵaŭdo",
      "vendredo",
      "sabato"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "et": {
    "pattern": "{weekday}, {day}. {month} {year}",
    "months": [
      "jaanuar",
      "veebruar",
      "märts",
      "aprill",
      "mai",
      "juuni",
      "juuli",
      "august",
      "september",
      "oktoober",
      "november",
      "detsember"
    ],
    "weekdays": [
      "pühapäev",
      "esmaspäev",
      "teisipäev",
      "kolmapäev",
      "neljapäev",
      "reede",
      "laupäev"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "fi": {
    "pattern": "{weekday} {day}. {month} {year}",
    "months": [
      "tammikuuta",
      "helmikuuta",
      "maaliskuuta",
      "huhtikuuta",
      "toukokuuta",
      "kesäkuuta",
      "heinäkuuta",
      "elokuuta",
      "syyskuuta",
      "lokakuuta",
      "marraskuuta",
      "joulukuuta"
    ],
    "weekdays": [
      "sunnuntaina",
      "maanantaina",
      "tiistaina",
      "keskiviikkona",
      "torstaina",
      "perjantaina",
      "lauantaina"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "fr": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "janvier",
      "février",
      "mars",
      "avril",
      "mai",
      "juin",
      "juillet",
      "août",
      "septembre",
      "octobre",
      "novembre",
      "décembre"
    ],
    "weekdays": [
      "dimanche",
      "lundi",
      "mardi",
      "mercredi",
      "jeudi",
      "vendredi",
      "samedi"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "gl": {
    "pattern": "{weekday}, {day} de {month} de {year}",
    "months": [
      "xaneiro",
      "febreiro",
      "marzo",
      "abril",
      "maio",
      "xuño",
      "xullo",
      "agosto",
      "setembro",
      "outubro",
      "novembro",
      "decembro"
    ],
    "weekdays": [
      "domingo",
      "luns",
      "martes",
      "mércores",
      "xoves",
      "venres",
      "sábado"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ka": {
    "pattern": "{weekday}, {day} {month}, {year}",
    "months": [
      "იანვარი",
      "თებერვალი",
      "მარტი",
      "აპრილი",
      "მაისი",
      "ივნისი",
      "ივლისი",
      "აგვისტო",
      "სექტემბერი",
      "ოქტომბერი",
      "ნოემბერი",
      "დეკემბერი"
    ],
    "weekdays": [
      "კვირა",
      "ორშაბათი",
      "სამშაბათი",
      "ოთხშაბათი",
      "ხუთშაბათი",
      "პარასკევი",
      "შაბათი"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "de": {
    "pattern": "{weekday}, {day}. {month} {year}",
    "months": [
      "Januar",
      "Februar",
      "März",
      "April",
      "Mai",
      "Juni",
      "Juli",
      "August",
      "September",
      "Oktober",
      "November",
      "Dezember"
    ],
    "weekdays": [
      "Sonntag",
      "Montag",
      "Dienstag",
      "Mittwoch",
      "Donnerstag",
      "Freitag",
      "Samstag"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "el": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "Ιανουαρίου",
      "Φεβρουαρίου",
      "Μαρτίου",
      "Απριλίου",
      "Μαΐου",
      "Ιουνίου",
      "Ιουλίου",
      "Αυγούστου",
      "Σεπτεμβρίου",
      "Οκτωβρίου",
      "Νοεμβρίου",
      "Δεκεμβρίου"
    ],
    "weekdays": [
      "Κυριακή",
      "Δευτέρα",
      "Τρίτη",
      "Τετάρτη",
      "Πέμπτη",
      "Παρασκευή",
      "Σάββατο"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "gu": {
    "pattern": "{weekday}, {day} {month}, {year}",
    "months": [
      "જાન્યુઆરી",
      "ફેબ્રુઆરી",
      "માર્ચ",
      "એપ્રિલ",
      "મે",
      "જૂન",
      "જુલાઈ",
      "ઑગસ્ટ",
      "સપ્ટેમ્બર",
      "ઑક્ટોબર",
      "નવેમ્બર",
      "ડિસેમ્બર"
    ],
    "weekdays": [
      "રવિવાર",
      "સોમવાર",
      "મંગળવાર",
      "બુધવાર",
      "ગુરુવાર",
      "શુક્રવાર",
      "શનિવાર"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ht": {
    "pattern": "{year}년 {month} {day}일 {weekday}",
    "months": [
      "1월",
      "2월",
      "3월",
      "4월",
      "5월",
      "6월",
      "7월",
      "8월",
      "9월",
      "10월",
      "11월",
      "12월"
    ],
    "weekdays": [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ha": {
    "pattern": "{weekday} {day} {month}, {year}",
    "months": [
      "Janairu",
      "Faburairu",
      "Maris",
      "Afirilu",
      "Mayu",
      "Yuni",
      "Yuli",
      "Agusta",
      "Satumba",
      "Oktoba",
      "Nuwamba",
      "Disamba"
    ],
    "weekdays": [
      "Lahadi",
      "Litinin",
      "Talata",
      "Laraba",
      "Alhamis",
      "Jummaʼa",
      "Asabar"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "he": {
    "pattern": "{weekday}, {day} ב{month} {year}",
    "months": [
      "ינואר",
      "פברואר",
      "מרץ",
      "אפריל",
      "מאי",
      "יוני",
      "יולי",
      "אוגוסט",
      "ספטמבר",
      "אוקטובר",
      "נובמבר",
      "דצמבר"
    ],
    "weekdays": [
      "יום ראשון",
      "יום שני",
      "יום שלישי",
      "יום רביעי",
      "יום חמישי",
      "יום שישי",
      "יום שבת"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "hi": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "जनवरी",
      "फ़रवरी",
      "मार्च",
      "अप्रैल",
      "मई",
      "जून",
      "जुलाई",
      "अगस्त",
      "सितंबर",
      "अक्टूबर",
      "नवंबर",
      "दिसंबर"
    ],
    "weekdays": [
      "रविवार",
      "सोमवार",
      "मंगलवार",
      "बुधवार",
      "गुरुवार",
      "शुक्रवार",
      "शनिवार"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "hmn": {
    "pattern": "{year}년 {month} {day}일 {weekday}",
    "months": [
      "1월",
      "2월",
      "3월",
      "4월",
      "5월",
      "6월",
      "7월",
      "8월",
      "9월",
      "10월",
      "11월",
      "12월"
    ],
    "weekdays": [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "hu": {
    "pattern": "{year}. {month} {day}., {weekday}",
    "months": [
      "január",
      "február",
      "március",
      "április",
      "május",
      "június",
      "július",
      "augusztus",
      "szeptember",
      "október",
      "november",
      "december"
    ],
    "weekdays": [
      "vasárnap",
      "hétfő",
      "kedd",
      "szerda",
      "csütörtök",
      "péntek",
      "szombat"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "is": {
    "pattern": "{weekday}, {day}. {month} {year}",
    "months": [
      "janúar",
      "febrúar",
      "mars",
      "apríl",
      "maí",
      "júní",
      "júlí",
      "ágúst",
      "september",
      "október",
      "nóvember",
      "desember"
    ],
    "weekdays": [
      "sunnudagur",
      "mánudagur",
      "þriðjudagur",
      "miðvikudagur",
      "fimmtudagur",
      "föstudagur",
      "laugardagur"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ig": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Jenụwarị",
      "Febrụwarị",
      "Maachị",
      "Epreel",
      "Mee",
      "Jun",
      "Julaị",
      "Ọgọọst",
      "Septemba",
      "Ọktoba",
      "Novemba",
      "Disemba"
    ],
    "weekdays": [
      "Sọndee",
      "Mọnde",
      "Tiuzdee",
      "Wenezdee",
      "Tọọzdee",
      "Fraịdee",
      "Satọdee"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "id": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember"
    ],
    "weekdays": [
      "Minggu",
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ga": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "Eanáir",
      "Feabhra",
      "Márta",
      "Aibreán",
      "Bealtaine",
      "Meitheamh",
      "Iúil",
      "Lúnasa",
      "Meán Fómhair",
      "Deireadh Fómhair",
      "Samhain",
      "Nollaig"
    ],
    "weekdays": [
      "Dé Domhnaigh",
      "Dé Luain",
      "Dé Máirt",
      "Dé Céadaoin",
      "Déardaoin",
      "Dé hAoine",
      "Dé Sathairn"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "it": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "gennaio",
      "febbraio",
      "marzo",
      "aprile",
      "maggio",
      "giugno",
      "luglio",
      "agosto",
      "settembre",
      "ottobre",
      "novembre",
      "dicembre"
    ],
    "weekdays": [
      "domenica",
      "lunedì",
      "martedì",
      "mercoledì",
      "giovedì",
      "venerdì",
      "sabato"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ja": {
    "pattern": "{year}年{month}月{day}日{weekday}",
    "months": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "weekdays": [
      "日曜日",
      "月曜日",
      "火曜日",
      "水曜日",
      "木曜日",
      "金曜日",
      "土曜日"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "jv": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember"
    ],
    "weekdays": [
      "Ahad",
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "kn": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "ಜನವರಿ",
      "ಫೆಬ್ರವರಿ",
      "ಮಾರ್ಚ್",
      "ಏಪ್ರಿಲ್",
      "ಮೇ",
      "ಜೂನ್",
      "ಜುಲೈ",
      "ಆಗಸ್ಟ್",
      "ಸೆಪ್ಟೆಂಬರ್",
      "ಅಕ್ಟೋಬರ್",
      "ನವೆಂಬರ್",
      "ಡಿಸೆಂಬರ್"
    ],
    "weekdays": [
      "ಭಾನುವಾರ",
      "ಸೋಮವಾರ",
      "ಮಂಗಳವಾರ",
      "ಬುಧವಾರ",
      "ಗುರುವಾರ",
      "ಶುಕ್ರವಾರ",
      "ಶನಿವಾರ"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "kk": {
    "pattern": "{year} ж. {day} {month}, {weekday}",
    "months": [
      "қаңтар",
      "ақпан",
      "наурыз",
      "сәуір",
      "мамыр",
      "маусым",
      "шілде",
      "тамыз",
      "қыркүйек",
      "қазан",
      "қараша",
      "желтоқсан"
    ],
    "weekdays": [
      "жексенбі",
      "дүйсенбі",
      "сейсенбі",
      "сәрсенбі",
      "бейсенбі",
      "жұма",
      "сенбі"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "km": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "មករា",
      "កុម្ភៈ",
      "មីនា",
      "មេសា",
      "ឧសភា",
      "មិថុនា",
      "កក្កដា",
      "សីហា",
      "កញ្ញា",
      "តុលា",
      "វិច្ឆិកា",
      "ធ្នូ"
    ],
    "weekdays": [
      "អាទិត្យ",
      "ច័ន្ទ",
      "អង្គារ",
      "ពុធ",
      "ព្រហស្បតិ៍",
      "សុក្រ",
      "សៅរ៍"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "rw": {
    "pattern": "{year} {month} {day}, {weekday}",
    "months": [
      "Mutarama",
      "Gashyantare",
      "Werurwe",
      "Mata",
      "Gicurasi",
      "Kamena",
      "Nyakanga",
      "Kanama",
      "Nzeri",
      "Ukwakira",
      "Ugushyingo",
      "Ukuboza"
    ],
    "weekdays": [
      "Ku cyumweru",
      "Kuwa mbere",
      "Kuwa kabiri",
      "Kuwa gatatu",
      "Kuwa kane",
      "Kuwa gatanu",
      "Kuwa gatandatu"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ku": {
    "pattern": "{weekday}, {day}ê {month}a {year}an",
    "months": [
      "rêbendan",
      "sibat",
      "adar",
      "nîsan",
      "gulan",
      "hezîran",
      "tîrmeh",
      "tebax",
      "îlon",
      "cotmeh",
      "mijdar",
      "berfanbar"
    ],
    "weekdays": [
      "yekşem",
      "duşem",
      "sêşem",
      "çarşem",
      "pêncşem",
      "înî",
      "şemî"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ky": {
    "pattern": "{year}-ж., {day}-{month}, {weekday}",
    "months": [
      "январь",
      "февраль",
      "март",
      "апрель",
      "май",
      "июнь",
      "июль",
      "август",
      "сентябрь",
      "октябрь",
      "ноябрь",
      "декабрь"
    ],
    "weekdays": [
      "жекшемби",
      "дүйшөмбү",
      "шейшемби",
      "шаршемби",
      "бейшемби",
      "жума",
      "ишемби"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "lo": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "ມັງກອນ",
      "ກຸມພາ",
      "ມີນາ",
      "ເມສາ",
      "ພຶດສະພາ",
      "ມິຖຸນາ",
      "ກໍລະກົດ",
      "ສິງຫາ",
      "ກັນຍາ",
      "ຕຸລາ",
      "ພະຈິກ",
      "ທັນວາ"
    ],
    "weekdays": [
      "ວັນອາທິດ",
      "ວັນຈັນ",
      "ວັນອັງຄານ",
      "ວັນພຸດ",
      "ວັນພະຫັດ",
      "ວັນສຸກ",
      "ວັນເສົາ"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "la": {
    "pattern": "{year}년 {month} {day}일 {weekday}",
    "months": [
      "1월",
      "2월",
      "3월",
      "4월",
      "5월",
      "6월",
      "7월",
      "8월",
      "9월",
      "10월",
      "11월",
      "12월"
    ],
    "weekdays": [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "lv": {
    "pattern": "{weekday}, {year}. gada {day}. {month}",
    "months": [
      "janvāris",
      "februāris",
      "marts",
      "aprīlis",
      "maijs",
      "jūnijs",
      "jūlijs",
      "augusts",
      "septembris",
      "oktobris",
      "novembris",
      "decembris"
    ],
    "weekdays": [
      "svētdiena",
      "pirmdiena",
      "otrdiena",
      "trešdiena",
      "ceturtdiena",
      "piektdiena",
      "sestdiena"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "lt": {
    "pattern": "{year} m. {month} {day} d., {weekday}",
    "months": [
      "sausio",
      "vasario",
      "kovo",
      "balandžio",
      "gegužės",
      "birželio",
      "liepos",
      "rugpjūčio",
      "rugsėjo",
      "spalio",
      "lapkričio",
      "gruodžio"
    ],
    "weekdays": [
      "sekmadienis",
      "pirmadienis",
      "antradienis",
      "trečiadienis",
      "ketvirtadienis",
      "penktadienis",
      "šeštadienis"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "lb": {
    "pattern": "{weekday}, {day}. {month} {year}",
    "months": [
      "Januar",
      "Februar",
      "Mäerz",
      "Abrëll",
      "Mee",
      "Juni",
      "Juli",
      "August",
      "September",
      "Oktober",
      "November",
      "Dezember"
    ],
    "weekdays": [
      "Sonndeg",
      "Méindeg",
      "Dënschdeg",
      "Mëttwoch",
      "Donneschdeg",
      "Freideg",
      "Samschdeg"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "mk": {
    "pattern": "{weekday}, {day} {month} {year} г.",
    "months": [
      "јануари",
      "февруари",
      "март",
      "април",
      "мај",
      "јуни",
      "јули",
      "август",
      "септември",
      "октомври",
      "ноември",
      "декември"
    ],
    "weekdays": [
      "недела",
      "понеделник",
      "вторник",
      "среда",
      "четврток",
      "петок",
      "сабота"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "mg": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "Janoary",
      "Febroary",
      "Martsa",
      "Aprily",
      "Mey",
      "Jona",
      "Jolay",
      "Aogositra",
      "Septambra",
      "Oktobra",
      "Novambra",
      "Desambra"
    ],
    "weekdays": [
      "Alahady",
      "Alatsinainy",
      "Talata",
      "Alarobia",
      "Alakamisy",
      "Zoma",
      "Asabotsy"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ms": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Januari",
      "Februari",
      "Mac",
      "April",
      "Mei",
      "Jun",
      "Julai",
      "Ogos",
      "September",
      "Oktober",
      "November",
      "Disember"
    ],
    "weekdays": [
      "Ahad",
      "Isnin",
      "Selasa",
      "Rabu",
      "Khamis",
      "Jumaat",
      "Sabtu"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ml": {
    "pattern": "{year} {month} {day}, {weekday}",
    "months": [
      "ജനുവരി",
      "ഫെബ്രുവരി",
      "മാർച്ച്",
      "ഏപ്രിൽ",
      "മേയ്",
      "ജൂൺ",
      "ജൂലൈ",
      "ഓഗസ്റ്റ്",
      "സെപ്റ്റംബർ",
      "ഒക്‌ടോബർ",
      "നവംബർ",
      "ഡിസംബർ"
    ],
    "weekdays": [
      "ഞായറാഴ്‌ച",
      "തിങ്കളാഴ്‌ച",
      "ചൊവ്വാഴ്ച",
      "ബുധനാഴ്‌ച",
      "വ്യാഴാഴ്‌ച",
      "വെള്ളിയാഴ്‌ച",
      "ശനിയാഴ്‌ച"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "mt": {
    "pattern": "{weekday}, {day} ta’ {month} {year}",
    "months": [
      "Jannar",
      "Frar",
      "Marzu",
      "April",
      "Mejju",
      "Ġunju",
      "Lulju",
      "Awwissu",
      "Settembru",
      "Ottubru",
      "Novembru",
      "Diċembru"
    ],
    "weekdays": [
      "Il-Ħadd",
      "It-Tnejn",
      "It-Tlieta",
      "L-Erbgħa",
      "Il-Ħamis",
      "Il-Ġimgħa",
      "Is-Sibt"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "mi": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Hānuere",
      "Pēpuere",
      "Māehe",
      "Āpereira",
      "Mei",
      "Hune",
      "Hūrae",
      "Ākuhata",
      "Hepetema",
      "Oketopa",
      "Noema",
      "Tīhema"
    ],
    "weekdays": [
      "Rātapu",
      "Mane",
      "Tūrei",
      "Wenerei",
      "Tāite",
      "Paraire",
      "Rāhoroi"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "mr": {
    "pattern": "{weekday}, {day} {month}, {year}",
    "months": [
      "जानेवारी",
      "फेब्रुवारी",
      "मार्च",
      "एप्रिल",
      "मे",
      "जून",
      "जुलै",
      "ऑगस्ट",
      "सप्टेंबर",
      "ऑक्टोबर",
      "नोव्हेंबर",
      "डिसेंबर"
    ],
    "weekdays": [
      "रविवार",
      "सोमवार",
      "मंगळवार",
      "बुधवार",
      "गुरुवार",
      "शुक्रवार",
      "शनिवार"
    ],
    "digits": [
      "०",
      "१",
      "२",
      "३",
      "४",
      "५",
      "६",
      "७",
      "८",
      "९"
    ]
  },
  "mn": {
    "pattern": "{year} оны {month}ын {day}, {weekday} гараг",
    "months": [
      "нэгдүгээр сар",
      "хоёрдугаар сар",
      "гуравдугаар сар",
      "дөрөвдүгээр сар",
      "тавдугаар сар",
      "зургаадугаар сар",
      "долоодугаар сар",
      "наймдугаар сар",
      "есдүгээр сар",
      "аравдугаар сар",
      "арван нэгдүгээр сар",
      "арван хоёрдугаар сар"
    ],
    "weekdays": [
      "ням",
      "даваа",
      "мягмар",
      "лхагва",
      "пүрэв",
      "баасан",
      "бямба"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ne": {
    "pattern": "{year} {month} {day}, {weekday}",
    "months": [
      "जनवरी",
      "फेब्रुअरी",
      "मार्च",
      "अप्रिल",
      "मे",
      "जुन",
      "जुलाई",
      "अगस्ट",
      "सेप्टेम्बर",
      "अक्टोबर",
      "नोभेम्बर",
      "डिसेम्बर"
    ],
    "weekdays": [
      "आइतबार",
      "सोमबार",
      "मङ्गलबार",
      "बुधबार",
      "बिहिबार",
      "शुक्रबार",
      "शनिबार"
    ],
    "digits": [
      "०",
      "१",
      "२",
      "३",
      "४",
      "५",
      "६",
      "७",
      "८",
      "९"
    ]
  },
  "no": {
    "pattern": "{weekday} {day}. {month} {year}",
    "months": [
      "januar",
      "februar",
      "mars",
      "april",
      "mai",
      "juni",
      "juli",
      "august",
      "september",
      "oktober",
      "november",
      "desember"
    ],
    "weekdays": [
      "søndag",
      "mandag",
      "tirsdag",
      "onsdag",
      "torsdag",
      "fredag",
      "lørdag"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "or": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "ଜାନୁଆରୀ",
      "ଫେବୃଆରୀ",
      "ମାର୍ଚ୍ଚ",
      "ଅପ୍ରେଲ",
      "ମଇ",
      "ଜୁନ",
      "ଜୁଲାଇ",
      "ଅଗଷ୍ଟ",
      "ସେପ୍ଟେମ୍ବର",
      "ଅକ୍ଟୋବର",
      "ନଭେମ୍ବର",
      "ଡିସେମ୍ବର"
    ],
    "weekdays": [
      "ରବିବାର",
      "ସୋମବାର",
      "ମଙ୍ଗଳବାର",
      "ବୁଧବାର",
      "ଗୁରୁବାର",
      "ଶୁକ୍ରବାର",
      "ଶନିବାର"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ps": {
    "pattern": "{weekday} د {year} د {month} {day}",
    "months": [
      "جنوري",
      "فبروري",
      "مارچ",
      "اپریل",
      "مۍ",
      "جون",
      "جولای",
      "اګست",
      "سېپتمبر",
      "اکتوبر",
      "نومبر",
      "دسمبر"
    ],
    "weekdays": [
      "يونۍ",
      "دونۍ",
      "درېنۍ",
      "څلرنۍ",
      "پينځنۍ",
      "جمعه",
      "اونۍ"
    ],
    "digits": [
      "۰",
      "۱",
      "۲",
      "۳",
      "۴",
      "۵",
      "۶",
      "۷",
      "۸",
      "۹"
    ]
  },
  "fa": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "ژانویهٔ",
      "فوریهٔ",
      "مارس",
      "آوریل",
      "مهٔ",
      "ژوئن",
      "ژوئیهٔ",
      "اوت",
      "سپتامبر",
      "اکتبر",
      "نوامبر",
      "دسامبر"
    ],
    "weekdays": [
      "یکشنبه",
      "دوشنبه",
      "سه‌شنبه",
      "چهارشنبه",
      "پنجشنبه",
      "جمعه",
      "شنبه"
    ],
    "digits": [
      "۰",
      "۱",
      "۲",
      "۳",
      "۴",
      "۵",
      "۶",
      "۷",
      "۸",
      "۹"
    ]
  },
  "pl": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "stycznia",
      "lutego",
      "marca",
      "kwietnia",
      "maja",
      "czerwca",
      "lipca",
      "sierpnia",
      "września",
      "października",
      "listopada",
      "grudnia"
    ],
    "weekdays": [
      "niedziela",
      "poniedziałek",
      "wtorek",
      "środa",
      "czwartek",
      "piątek",
      "sobota"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "pt": {
    "pattern": "{weekday}, {day} de {month} de {year}",
    "months": [
      "janeiro",
      "fevereiro",
      "março",
      "abril",
      "maio",
      "junho",
      "julho",
      "agosto",
      "setembro",
      "outubro",
      "novembro",
      "dezembro"
    ],
    "weekdays": [
      "domingo",
      "segunda-feira",
      "terça-feira",
      "quarta-feira",
      "quinta-feira",
      "sexta-feira",
      "sábado"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "pa": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "ਜਨਵਰੀ",
      "ਫ਼ਰਵਰੀ",
      "ਮਾਰਚ",
      "ਅਪ੍ਰੈਲ",
      "ਮਈ",
      "ਜੂਨ",
      "ਜੁਲਾਈ",
      "ਅਗਸਤ",
      "ਸਤੰਬਰ",
      "ਅਕਤੂਬਰ",
      "ਨਵੰਬਰ",
      "ਦਸੰਬਰ"
    ],
    "weekdays": [
      "ਐਤਵਾਰ",
      "ਸੋਮਵਾਰ",
      "ਮੰਗਲਵਾਰ",
      "ਬੁੱਧਵਾਰ",
      "ਵੀਰਵਾਰ",
      "ਸ਼ੁੱਕਰਵਾਰ",
      "ਸ਼ਨੀਵਾਰ"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ro": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "ianuarie",
      "februarie",
      "martie",
      "aprilie",
      "mai",
      "iunie",
      "iulie",
      "august",
      "septembrie",
      "octombrie",
      "noiembrie",
      "decembrie"
    ],
    "weekdays": [
      "duminică",
      "luni",
      "marți",
      "miercuri",
      "joi",
      "vineri",
      "sâmbătă"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ru": {
    "pattern": "{weekday}, {day} {month} {year} г.",
    "months": [
      "января",
      "февраля",
      "марта",
      "апреля",
      "мая",
      "июня",
      "июля",
      "августа",
      "сентября",
      "октября",
      "ноября",
      "декабря"
    ],
    "weekdays": [
      "воскресенье",
      "понедельник",
      "вторник",
      "среда",
      "четверг",
      "пятница",
      "суббота"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sm": {
    "pattern": "{year}년 {month} {day}일 {weekday}",
    "months": [
      "1월",
      "2월",
      "3월",
      "4월",
      "5월",
      "6월",
      "7월",
      "8월",
      "9월",
      "10월",
      "11월",
      "12월"
    ],
    "weekdays": [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "gd": {
    "pattern": "{weekday}, {day}mh {month} {year}",
    "months": [
      "dhen Fhaoilleach",
      "dhen Ghearran",
      "dhen Mhàrt",
      "dhen Ghiblean",
      "dhen Chèitean",
      "dhen Ògmhios",
      "dhen Iuchar",
      "dhen Lùnastal",
      "dhen t-Sultain",
      "dhen Dàmhair",
      "dhen t-Samhain",
      "dhen Dùbhlachd"
    ],
    "weekdays": [
      "DiDòmhnaich",
      "DiLuain",
      "DiMàirt",
      "DiCiadain",
      "DiarDaoin",
      "DihAoine",
      "DiSathairne"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sr": {
    "pattern": "{weekday}, {day}. {month} {year}.",
    "months": [
      "јануар",
      "фебруар",
      "март",
      "април",
      "мај",
      "јун",
      "јул",
      "август",
      "септембар",
      "октобар",
      "новембар",
      "децембар"
    ],
    "weekdays": [
      "недеља",
      "понедељак",
      "уторак",
      "среда",
      "четвртак",
      "петак",
      "субота"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "st": {
    "pattern": "{year} {month} {day}, {weekday}",
    "months": [
      "Pherekgong",
      "Hlakola",
      "Hlakubele",
      "Mmesa",
      "Motsheanong",
      "Phupjane",
      "Phupu",
      "Phato",
      "Lwetse",
      "Mphalane",
      "Pudungwana",
      "Tshitwe"
    ],
    "weekdays": [
      "Sontaha",
      "Mantaha",
      "Labobedi",
      "Laboraro",
      "Labone",
      "Labohlano",
      "Moqebelo"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sn": {
    "pattern": "{year} {month} {day}, {weekday}",
    "months": [
      "Ndira",
      "Kukadzi",
      "Kurume",
      "Kubvumbi",
      "Chivabvu",
      "Chikumi",
      "Chikunguru",
      "Nyamavhuvhu",
      "Gunyana",
      "Gumiguru",
      "Mbudzi",
      "Zvita"
    ],
    "weekdays": [
      "Svondo",
      "Muvhuro",
      "Chipiri",
      "Chitatu",
      "China",
      "Chishanu",
      "Mugovera"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sd": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "جنوري",
      "فيبروري",
      "مارچ",
      "اپريل",
      "مئي",
      "جون",
      "جولاءِ",
      "آگسٽ",
      "سيپٽمبر",
      "آڪٽوبر",
      "نومبر",
      "ڊسمبر"
    ],
    "weekdays": [
      "آچر",
      "سومر",
      "اڱارو",
      "اربع",
      "خميس",
      "جمعو",
      "ڇنڇر"
    ],
    "digits": [
      "٠",
      "١",
      "٢",
      "٣",
      "٤",
      "٥",
      "٦",
      "٧",
      "٨",
      "٩"
    ]
  },
  "si": {
    "pattern": "{year} {month} {day}, {weekday}",
    "months": [
      "දුරුතු",
      "නවම්",
      "මැදින්",
      "බක්",
      "වෙසක්",
      "පොසොන්",
      "ඇසළ",
      "නිකිණි",
      "බිනර",
      "වප්",
      "ඉල්",
      "උඳුවප්"
    ],
    "weekdays": [
      "ඉරිදා",
      "සඳුදා",
      "අඟහරුවාදා",
      "බදාදා",
      "බ්‍රහස්පතින්දා",
      "සිකුරාදා",
      "සෙනසුරාදා"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sk": {
    "pattern": "{weekday} {day}. {month} {year}",
    "months": [
      "januára",
      "februára",
      "marca",
      "apríla",
      "mája",
      "júna",
      "júla",
      "augusta",
      "septembra",
      "októbra",
      "novembra",
      "decembra"
    ],
    "weekdays": [
      "nedeľa",
      "pondelok",
      "utorok",
      "streda",
      "štvrtok",
      "piatok",
      "sobota"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sl": {
    "pattern": "{weekday}, {day}. {month} {year}",
    "months": [
      "januar",
      "februar",
      "marec",
      "april",
      "maj",
      "junij",
      "julij",
      "avgust",
      "september",
      "oktober",
      "november",
      "december"
    ],
    "weekdays": [
      "nedelja",
      "ponedeljek",
      "torek",
      "sreda",
      "četrtek",
      "petek",
      "sobota"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "so": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "Janaayo",
      "Febraayo",
      "Maarso",
      "Abriil",
      "Maayo",
      "Juun",
      "Luulyo",
      "Agosto",
      "Sebtembar",
      "Oktoobar",
      "Noofeembar",
      "Diseembar"
    ],
    "weekdays": [
      "Axad",
      "Isniin",
      "Talaado",
      "Arbaco",
      "Khamiis",
      "Jimco",
      "Sabti"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "es": {
    "pattern": "{weekday}, {day} de {month} de {year}",
    "months": [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre"
    ],
    "weekdays": [
      "domingo",
      "lunes",
      "martes",
      "miércoles",
      "jueves",
      "viernes",
      "sábado"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "su": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Januari",
      "Pébruari",
      "Maret",
      "April",
      "Méi",
      "Juni",
      "Juli",
      "Agustus",
      "Séptémber",
      "Oktober",
      "Nopémber",
      "Désémber"
    ],
    "weekdays": [
      "Minggu",
      "Senén",
      "Salasa",
      "Rebo",
      "Kemis",
      "Jumaah",
      "Saptu"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sw": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Januari",
      "Februari",
      "Machi",
      "Aprili",
      "Mei",
      "Juni",
      "Julai",
      "Agosti",
      "Septemba",
      "Oktoba",
      "Novemba",
      "Desemba"
    ],
    "weekdays": [
      "Jumapili",
      "Jumatatu",
      "Jumanne",
      "Jumatano",
      "Alhamisi",
      "Ijumaa",
      "Jumamosi"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "sv": {
    "pattern": "{weekday} {day} {month} {year}",
    "months": [
      "januari",
      "februari",
      "mars",
      "april",
      "maj",
      "juni",
      "juli",
      "augusti",
      "september",
      "oktober",
      "november",
      "december"
    ],
    "weekdays": [
      "söndag",
      "måndag",
      "tisdag",
      "onsdag",
      "torsdag",
      "fredag",
      "lördag"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "tl": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "Enero",
      "Pebrero",
      "Marso",
      "Abril",
      "Mayo",
      "Hunyo",
      "Hulyo",
      "Agosto",
      "Setyembre",
      "Oktubre",
      "Nobyembre",
      "Disyembre"
    ],
    "weekdays": [
      "Linggo",
      "Lunes",
      "Martes",
      "Miyerkules",
      "Huwebes",
      "Biyernes",
      "Sabado"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "tg": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Январ",
      "Феврал",
      "Март",
      "Апрел",
      "Май",
      "Июн",
      "Июл",
      "Август",
      "Сентябр",
      "Октябр",
      "Ноябр",
      "Декабр"
    ],
    "weekdays": [
      "Якшанбе",
      "Душанбе",
      "Сешанбе",
      "Чоршанбе",
      "Панҷшанбе",
      "Ҷумъа",
      "Шанбе"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ta": {
    "pattern": "{weekday}, {day} {month}, {year}",
    "months": [
      "ஜனவரி",
      "பிப்ரவரி",
      "மார்ச்",
      "ஏப்ரல்",
      "மே",
      "ஜூன்",
      "ஜூலை",
      "ஆகஸ்ட்",
      "செப்டம்பர்",
      "அக்டோபர்",
      "நவம்பர்",
      "டிசம்பர்"
    ],
    "weekdays": [
      "ஞாயிறு",
      "திங்கள்",
      "செவ்வாய்",
      "புதன்",
      "வியாழன்",
      "வெள்ளி",
      "சனி"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "tt": {
    "pattern": "{day} {month}, {year} ел, {weekday}",
    "months": [
      "гыйнвар",
      "февраль",
      "март",
      "апрель",
      "май",
      "июнь",
      "июль",
      "август",
      "сентябрь",
      "октябрь",
      "ноябрь",
      "декабрь"
    ],
    "weekdays": [
      "якшәмбе",
      "дүшәмбе",
      "сишәмбе",
      "чәршәмбе",
      "пәнҗешәмбе",
      "җомга",
      "шимбә"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "te": {
    "pattern": "{day}, {month} {year}, {weekday}",
    "months": [
      "జనవరి",
      "ఫిబ్రవరి",
      "మార్చి",
      "ఏప్రిల్",
      "మే",
      "జూన్",
      "జులై",
      "ఆగస్టు",
      "సెప్టెంబర్",
      "అక్టోబర్",
      "నవంబర్",
      "డిసెంబర్"
    ],
    "weekdays": [
      "ఆదివారం",
      "సోమవారం",
      "మంగళవారం",
      "బుధవారం",
      "గురువారం",
      "శుక్రవారం",
      "శనివారం"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "th": {
    "pattern": "{weekday}ที่ {day} {month} {year}",
    "months": [
      "มกราคม",
      "กุมภาพันธ์",
      "มีนาคม",
      "เมษายน",
      "พฤษภาคม",
      "มิถุนายน",
      "กรกฎาคม",
      "สิงหาคม",
      "กันยายน",
      "ตุลาคม",
      "พฤศจิกายน",
      "ธันวาคม"
    ],
    "weekdays": [
      "วันอาทิตย์",
      "วันจันทร์",
      "วันอังคาร",
      "วันพุธ",
      "วันพฤหัสบดี",
      "วันศุกร์",
      "วันเสาร์"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "tr": {
    "pattern": "{day} {month} {year} {weekday}",
    "months": [
      "Ocak",
      "Şubat",
      "Mart",
      "Nisan",
      "Mayıs",
      "Haziran",
      "Temmuz",
      "Ağustos",
      "Eylül",
      "Ekim",
      "Kasım",
      "Aralık"
    ],
    "weekdays": [
      "Pazar",
      "Pazartesi",
      "Salı",
      "Çarşamba",
      "Perşembe",
      "Cuma",
      "Cumartesi"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "tk": {
    "pattern": "{day} {month} {year} {weekday}",
    "months": [
      "ýanwar",
      "fewral",
      "mart",
      "aprel",
      "maý",
      "iýun",
      "iýul",
      "awgust",
      "sentýabr",
      "oktýabr",
      "noýabr",
      "dekabr"
    ],
    "weekdays": [
      "ýekşenbe",
      "duşenbe",
      "sişenbe",
      "çarşenbe",
      "penşenbe",
      "anna",
      "şenbe"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "uk": {
    "pattern": "{weekday}, {day} {month} {year} р.",
    "months": [
      "січня",
      "лютого",
      "березня",
      "квітня",
      "травня",
      "червня",
      "липня",
      "серпня",
      "вересня",
      "жовтня",
      "листопада",
      "грудня"
    ],
    "weekdays": [
      "неділя",
      "понеділок",
      "вівторок",
      "середа",
      "четвер",
      "пʼятниця",
      "субота"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ur": {
    "pattern": "{weekday}، {day} {month}، {year}",
    "months": [
      "جنوری",
      "فروری",
      "مارچ",
      "اپریل",
      "مئی",
      "جون",
      "جولائی",
      "اگست",
      "ستمبر",
      "اکتوبر",
      "نومبر",
      "دسمبر"
    ],
    "weekdays": [
      "اتوار",
      "پیر",
      "منگل",
      "بدھ",
      "جمعرات",
      "جمعہ",
      "ہفتہ"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "ug": {
    "pattern": "{year} {day}-{month}، {weekday}",
    "months": [
      "يانۋار",
      "فېۋرال",
      "مارت",
      "ئاپرېل",
      "ماي",
      "ئىيۇن",
      "ئىيۇل",
      "ئاۋغۇست",
      "سېنتەبىر",
      "ئۆكتەبىر",
      "نويابىر",
      "دېكابىر"
    ],
    "weekdays": [
      "يەكشەنبە",
      "دۈشەنبە",
      "سەيشەنبە",
      "چارشەنبە",
      "پەيشەنبە",
      "جۈمە",
      "شەنبە"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "uz": {
    "pattern": "{weekday}, {day}-{month}, {year}",
    "months": [
      "yanvar",
      "fevral",
      "mart",
      "aprel",
      "may",
      "iyun",
      "iyul",
      "avgust",
      "sentabr",
      "oktabr",
      "noyabr",
      "dekabr"
    ],
    "weekdays": [
      "yakshanba",
      "dushanba",
      "seshanba",
      "chorshanba",
      "payshanba",
      "juma",
      "shanba"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "vi": {
    "pattern": "{weekday}, {day} {month}, {year}",
    "months": [
      "tháng 1",
      "tháng 2",
      "tháng 3",
      "tháng 4",
      "tháng 5",
      "tháng 6",
      "tháng 7",
      "tháng 8",
      "tháng 9",
      "tháng 10",
      "tháng 11",
      "tháng 12"
    ],
    "weekdays": [
      "Chủ Nhật",
      "Thứ Hai",
      "Thứ Ba",
      "Thứ Tư",
      "Thứ Năm",
      "Thứ Sáu",
      "Thứ Bảy"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "cy": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Ionawr",
      "Chwefror",
      "Mawrth",
      "Ebrill",
      "Mai",
      "Mehefin",
      "Gorffennaf",
      "Awst",
      "Medi",
      "Hydref",
      "Tachwedd",
      "Rhagfyr"
    ],
    "weekdays": [
      "Dydd Sul",
      "Dydd Llun",
      "Dydd Mawrth",
      "Dydd Mercher",
      "Dydd Iau",
      "Dydd Gwener",
      "Dydd Sadwrn"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "xh": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "Janyuwari",
      "Februwari",
      "Matshi",
      "Epreli",
      "Meyi",
      "Juni",
      "Julayi",
      "Agasti",
      "Septemba",
      "Okthobha",
      "Novemba",
      "Disemba"
    ],
    "weekdays": [
      "Cawe",
      "Mvulo",
      "Lwesibini",
      "Lwesithathu",
      "Lwesine",
      "Lwesihlanu",
      "Mgqibelo"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "yi": {
    "pattern": "{weekday}, {day}טן {month} {year}",
    "months": [
      "יאַנואַר",
      "פֿעברואַר",
      "מערץ",
      "אַפּריל",
      "מיי",
      "יוני",
      "יולי",
      "אויגוסט",
      "סעפּטעמבער",
      "אקטאבער",
      "נאוועמבער",
      "דעצעמבער"
    ],
    "weekdays": [
      "זונטיק",
      "מאָנטיק",
      "דינסטיק",
      "מיטוואך",
      "דאנערשטיק",
      "פֿרײַטיק",
      "שבת"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "yo": {
    "pattern": "{weekday}, {day} {month} {year}",
    "months": [
      "Oṣù Ṣẹ́rẹ́",
      "Oṣù Èrèlè",
      "Oṣù Ẹrẹ̀nà",
      "Oṣù Ìgbé",
      "Oṣù Ẹ̀bibi",
      "Oṣù Òkúdu",
      "Oṣù Agẹmọ",
      "Oṣù Ògún",
      "Oṣù Owewe",
      "Oṣù Ọ̀wàrà",
      "Oṣù Bélú",
      "Oṣù Ọ̀pẹ̀"
    ],
    "weekdays": [
      "Ọjọ́ Àìkú",
      "Ọjọ́ Ajé",
      "Ọjọ́ Ìsẹ́gun",
      "Ọjọ́rú",
      "Ọjọ́bọ",
      "Ọjọ́ Ẹtì",
      "Ọjọ́ Àbámẹ́ta"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "zu": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "Januwari",
      "Februwari",
      "Mashi",
      "Ephreli",
      "Meyi",
      "Juni",
      "Julayi",
      "Agasti",
      "Septhemba",
      "Okthoba",
      "Novemba",
      "Disemba"
    ],
    "weekdays": [
      "ISonto",
      "UMsombuluko",
      "ULwesibili",
      "ULwesithathu",
      "ULwesine",
      "ULwesihlanu",
      "UMgqibelo"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  },
  "en": {
    "pattern": "{weekday}, {month} {day}, {year}",
    "months": [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ],
    "weekdays": [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday"
    ],
    "digits": [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9"
    ]
  }
};
})();
