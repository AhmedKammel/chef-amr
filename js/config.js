/* ===== كل اللي محتاج تعدّله موجود هنا ===== */
window.CHEF = {
  // رقم الواتساب بكود الدولة ومن غير + أو أصفار، مثال: "201001234567"
  whatsapp: "201273842248",

  // سيب اللينك فاضي "" ومش هيظهر في الموقع
  social: {
    "إنستجرام": "",
    "فيسبوك": "",
    "تيك توك": "",
    "يوتيوب": ""
  },

  // الأطباق: عدّل الاسم والوصف والمكونات (أسماء المكونات من القايمة اللي تحت)
  dishes: [
    { name: "شكشوكة", note: "بيض على صلصة طماطم متسبّكة بالفلفل الحامي", items: ["egg", "tomato", "onion", "hot_pepper"] },
    { name: "ملوخية بالفراخ", note: "بالطشّة على الترابيزة، وجنبها رز أبيض", items: ["leafy_green", "garlic", "poultry_leg", "cooked_rice"] },
    { name: "مسقعة باللحمة", note: "بتنجان وفلفل ولحمة مفرومة في صينية واحدة", items: ["tomato", "cut_of_meat", "bell_pepper", "garlic"] },
    { name: "صينية بطاطس", note: "بالفراخ، ووشّها محمّر من الفرن", items: ["potato", "poultry_leg", "tomato", "onion"] },
    { name: "محشي فلفل", note: "رز بخلطة الطماطم والبصل والخضرة", items: ["bell_pepper", "cooked_rice", "tomato", "onion", "herb"] },
    { name: "فتة لحمة", note: "عيش محمّص ورز وتقلية توم بالخل", items: ["cut_of_meat", "cooked_rice", "bread", "garlic"] },
    { name: "سمك سنجاري", note: "مفتوح ومشوي بالخضار والليمون", items: ["fish", "tomato", "bell_pepper", "lemon", "garlic"] },
    { name: "جمبري بالزبدة", note: "توم وليمون، وعيش عشان الصوص", items: ["shrimp", "butter", "garlic", "lemon", "bread"] },
    { name: "مكرونة بولونيز", note: "صلصة لحمة على نار هادية", items: ["spaghetti", "cut_of_meat", "tomato", "onion"] }
  ],

  ingredients: {
    tomato: "طماطم", onion: "بصل", garlic: "توم", bell_pepper: "فلفل",
    hot_pepper: "فلفل حامي", potato: "بطاطس", leafy_green: "ملوخية",
    lemon: "ليمون", herb: "خضرة", egg: "بيض", cut_of_meat: "لحمة", poultry_leg: "فراخ",
    fish: "سمك", shrimp: "جمبري", cooked_rice: "رز", spaghetti: "مكرونة", bread: "عيش", butter: "زبدة"
  }
};
