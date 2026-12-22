const SUPABASE_URL = "https://kdeipenudegjcmrmrvcu.supabase.co";
const SUPABASE_KEY = "sb_publishable_5iRCAo4Oxj-e9Ux93sOGpA_-xP91JOF";
const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

/* =========================
   SUPABASE GİRİŞ SİSTEMİ
   ========================= */

async function login() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const message = document.getElementById("loginMessage");

  message.textContent = "";

  if (!email || !password) {
    message.textContent = "E-posta ve şifreyi girin.";
    return;
  }

  message.textContent = "Giriş yapılıyor...";

  const { error } = await db.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    message.textContent = "E-posta veya şifre hatalı.";
    return;
  }

  message.textContent = "";
  document.getElementById("loginScreen").style.display = "none";
}


/* Oturum daha önce açılmışsa giriş ekranını gösterme */

async function checkSession() {
  const { data } = await db.auth.getSession();

  if (data.session) {
    document.getElementById("loginScreen").style.display = "none";
  } else {
    document.getElementById("loginScreen").style.display = "flex";
  }
}

checkSession();
/* =========================================================
   BAKIRÇAY KÜTÜPHANE YÖNETİM SİSTEMİ
   Dewey + Tür + Alt Tür + Benzersiz Kitap Kodu
   ========================================================= */

let books = [];
let students = [];
let loans = [];

const $ = id => document.getElementById(id);

/* =========================================================
   SUPABASE'DEN KİTAPLARI GETİR
   ========================================================= */

async function loadBooks() {
  const { data, error } = await db
    .from("kitaplar")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Kitaplar yüklenemedi:", error);
    alert("Kitaplar yüklenirken bir hata oluştu.");
    return;
  }

books = (data || [])
  .filter(book => book.arsivlendi !== true)
  .map(book => ({
    id: book.id,
    qr: book.qr_no,
    name: book.kitap_adi,
    author: book.yazar,
    type: book.tur,
    subtype: book.alt_tur || "",
    dewey: book.dewey || "",
    cab: book.dolap || "",
    shelf: book.raf || "",
    order: book.sira || ""
  }));

  render();
renderBookMovements();
  renderBookTypes();
}

function renderBookTypes() {
  const list = document.getElementById("turList");
  if (!list) return;

  const search = (
    document.getElementById("turSearch")?.value || ""
  ).toLocaleLowerCase("tr-TR").trim();

  const counts = {};

  books.forEach(book => {
    const type = book.type || "Belirtilmemiş";
    counts[type] = (counts[type] || 0) + 1;
  });

  const allTypes = [...new Set([
    ...Object.keys(categories),
    ...extraBookTypes,
    ...Object.keys(counts)
  ])];

  list.innerHTML = "";

  allTypes
    .filter(type =>
      type.toLocaleLowerCase("tr-TR").includes(search)
    )
    .sort((a, b) => a.localeCompare(b, "tr-TR"))
    .forEach(type => {
      const count = counts[type] || 0;

      const card = document.createElement("div");
      card.className = "item";
      card.textContent = `📚 ${type} — ${count} kitap`;

      card.style.cursor = "pointer";

card.onclick = () => {
  const bookPage = document.getElementById("kitaplar");
  const typeFilter = document.getElementById("bookTypeFilter");

  if (!bookPage || !typeFilter) return;

  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  bookPage.classList.add("active");
  if (![...typeFilter.options].some(option => option.value === type)) {
  const option = document.createElement("option");
  option.value = type;
  option.textContent = type;
  typeFilter.appendChild(option);
}
  render();

typeFilter.value = type;
render();

  window.scrollTo(0, 0);
};
      
      list.appendChild(card);
    });

  if (!list.children.length) {
    list.textContent = "Aradığınız tür bulunamadı.";
  }
}

/* =========================
   SUPABASE'DEN ÖĞRENCİLERİ GETİR
   ========================= */

async function loadStudents() {
  const { data, error } = await db
    .from("ogrenciler")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Öğrenciler yüklenirken hata:", error);
    alert("Öğrenciler yüklenirken bir hata oluştu.");
    return;
  }

  students = (data || []).map(student => ({
    id: student.id,
    name: student.ad_soyad,
    cls: student.sinif,
    branch: student.sube,
    no: student.okul_no
  }));

  render();
}
/* =========================================================
   SINIFLANDIRMA SİSTEMİ
   ========================================================= */

const categories = {

  "Gastronomi": {
  dewey: "641",
  code: "GA"
},

  "Muhasebe": { dewey: "657", code: "MU" },
"Lojistik": { dewey: "658", code: "LO" },
"Ansiklopedi": { dewey: "030", code: "AN" },
"Dinî Ansiklopedi": { dewey: "200", code: "DA" },
"Dinî Kitaplar": { dewey: "200", code: "DK" },
"Atatürk": { dewey: "956.1", code: "AT" },
"Kişisel Gelişim": { dewey: "158", code: "KG" },

  "Bilim": { dewey: "500", code: "BI" },
"Bilim Kurgu": { dewey: "813", code: "BC" },
"Çocuk Kitapları": { dewey: "800", code: "CK" },
"Deneme": { dewey: "814", code: "DN" },
"Dergi": { dewey: "050", code: "DE" },
"Eğitim": { dewey: "370", code: "EG" },
"Fantastik": { dewey: "813", code: "FA" },
"Gençlik": { dewey: "800", code: "GN" },
"Hikâye": { dewey: "813", code: "HI" },
"Hobi": { dewey: "790", code: "HB" },
"Korku": { dewey: "813", code: "KO" },
"Macera": { dewey: "813", code: "MA" },
"Mitoloji": { dewey: "290", code: "MI" },
"Mizah": { dewey: "817", code: "MZ" },

  "Öykü": { dewey: "813", code: "OY" },
"Polisiye": { dewey: "813", code: "PL" },
"Psikoloji": { dewey: "150", code: "PS" },
"Referans": { dewey: "030", code: "RF" },
"Sanat": { dewey: "700", code: "SA" },
"Seyahat": { dewey: "910", code: "SY" },
"Şiir": { dewey: "811", code: "SI" },
"Sosyoloji": { dewey: "301", code: "SO" },
"Sözlük": { dewey: "403", code: "SZ" },
"Spor": { dewey: "796", code: "SP" },
"Tarih": { dewey: "900", code: "TA" },
"Tiyatro": { dewey: "812", code: "TI" },
"Yabancı Dil": { dewey: "400", code: "YD" },
"Yemek": { dewey: "641", code: "YE" },
"Felsefe": { dewey: "100", code: "FE" },
"Biyografi": { dewey: "920", code: "BY" },
"Coğrafya": { dewey: "910", code: "CO" },
"Matematik": { dewey: "510", code: "MT" },
  
  "Genel Eserler": {
    dewey: "000",
    code: "GE"
  },

  "Felsefe ve Psikoloji": {
    dewey: "100",
    code: "FP"
  },

  "Din": {
    dewey: "200",
    code: "Dİ"
  },

  "Sosyal Bilimler": {
    dewey: "300",
    code: "SB"
  },

  "Dil": {
    dewey: "400",
    code: "DİL"
  },

  "Fen Bilimleri": {
    dewey: "500",
    code: "FB"
  },

  "Teknoloji": {
    dewey: "600",
    code: "TE"
  },

  "Sanat ve Eğlence": {
    dewey: "700",
    code: "SE"
  },

  "Edebiyat": {
    dewey: "800",
    code: "ED"
  },

  "Tarih ve Coğrafya": {
    dewey: "900",
    code: "TC"
  },

  "Roman": {
    dewey: "813",
    code: "R",
    subtypes: {

      "Psikolojik Roman": "PR",
      "Polisiye Roman": "PO",
      "Çocuk Romanı": "ÇR",
      "Tarihi Roman": "TR",
      "Bilim Kurgu Romanı": "BK",
      "Fantastik Roman": "FR",
      "Macera Romanı": "MR",
      "Aşk Romanı": "AR",
      "Gerilim Romanı": "GR",
      "Distopya Romanı": "DR",
      "Biyografik Roman": "BR",
      "Toplumsal Roman": "SR",
      "Klasik Roman": "KR",
      "Diğer Roman": "R"
    }
  }

};
const extraBookTypes = [
  "Ansiklopedi",
  "Dinî Ansiklopedi",
  "Dinî Kitaplar",
  "Atatürk",
  "Gastronomi",
  "Muhasebe",
  "Lojistik",
  "Kişisel Gelişim",
  "Bilim",
  "Bilim Kurgu",
  "Çocuk Kitapları",
  "Deneme",
  "Dergi",
  "Eğitim",
  "Fantastik",
  "Gençlik",
  "Hikâye",
  "Hobi",
  "Korku",
  "Macera",
  "Mitoloji",
  "Mizah",
  "Öykü",
  "Polisiye",
  "Psikoloji",
  "Referans",
  "Sanat",
  "Seyahat",
  "Şiir",
  "Sosyoloji",
  "Sözlük",
  "Spor",
  "Tarih",
  "Teknoloji",
  "Tiyatro",
  "Yabancı Dil",
  "Yemek",
  "Felsefe",
  "Biyografi",
  "Coğrafya",
  "Matematik"
];

/* =========================================================
   KAYDET
   ========================================================= */

function save() {

  localStorage.setItem("books", JSON.stringify(books));
  localStorage.setItem("students", JSON.stringify(students));
  localStorage.setItem("loans", JSON.stringify(loans));

  render();
}


/* =========================================================
   MENÜ
   ========================================================= */

document.querySelectorAll("aside button").forEach(button => {

  button.onclick = () => {

    document.querySelectorAll(".page").forEach(page =>
      page.classList.remove("active")
    );

    $(button.dataset.page).classList.add("active");

    $("menu").classList.remove("open");

    render();
  };

});

$("menuBtn").onclick = () =>
  $("menu").classList.toggle("open");


/* =========================================================
   FORM
   ========================================================= */

function openForm(id) {

  $(id).showModal();

  if (id === "bookForm") {
    prepareBookForm();
  }
}

function closeForm(id) {
  $(id).close();
}


/* =========================================================
   KİTAP FORMU
   ========================================================= */

function prepareBookForm() {

  const typeSelect = $("bType");

  if (!typeSelect) return;

  typeSelect.innerHTML =
    '<option value="">Tür seçin</option>';

  Object.keys(categories).forEach(type => {

    const option = document.createElement("option");

    option.value = type;
    option.textContent = type;

    typeSelect.appendChild(option);
  });
extraBookTypes.forEach(type => {
  if (categories[type]) return;

  const option = document.createElement("option");
  option.value = type;
  option.textContent = type;
  typeSelect.appendChild(option);
});
  /* Manuel tür */

  const manual = document.createElement("option");

  manual.value = "__manual__";
  manual.textContent = "+ Listede olmayan tür";

  typeSelect.appendChild(manual);

  typeSelect.onchange = handleTypeChange;

  handleTypeChange();
}


/* =========================================================
   TÜR DEĞİŞTİRİLDİĞİNDE
   ========================================================= */

function handleTypeChange() {

  const type = $("bType")?.value;

  const subtype = $("bSubType");
  const manualType = $("bManualType");
  const dewey = $("bDewey");
  const codePreview = $("bCodePreview");

  if (subtype) {
    subtype.innerHTML =
      '<option value="">Alt tür seçin</option>';
  }

  if (manualType) {
    manualType.style.display = "none";
  }

  if (!type) {

    if (dewey) dewey.value = "";
    if (codePreview) codePreview.value = "";

    if (subtype) subtype.style.display = "none";

    return;
  }


  /* MANUEL TÜR */

  if (type === "__manual__") {

    if (manualType) {
      manualType.style.display = "block";
    }

    if (subtype) {
      subtype.style.display = "none";
    }

    if (dewey) {
      dewey.value = "";
      dewey.placeholder = "Dewey kodunu girin";
      dewey.readOnly = false;
    }

    if (codePreview) {
      codePreview.value = "";
    }

    return;
  }


  /* NORMAL TÜR */

  const data = categories[type] || { dewey: "" };

  if (dewey) {

    dewey.value = data.dewey;
    dewey.readOnly = Boolean(categories[type]);
  }


  /* ROMAN ALT TÜRLERİ */

  if (data.subtypes && subtype) {

    subtype.style.display = "block";

    Object.entries(data.subtypes).forEach(([name, code]) => {

      const option = document.createElement("option");

      option.value = name;
      option.dataset.code = code;
      option.textContent = `${name} [${code}]`;

      subtype.appendChild(option);
    });

    subtype.onchange = updateCodePreview;

  } else if (subtype) {

    subtype.style.display = "none";
  }

  updateCodePreview();
}


/* =========================================================
   TÜRKÇE HARFLERİ KOD İÇİN DÜZENLE
   ========================================================= */

function normalizeCode(text) {

  return String(text || "")
    .trim()
    .toLocaleUpperCase("tr-TR")
    .replace(/\s+/g, "")
    .replace(/[^A-ZÇĞİÖŞÜ0-9]/g, "");
}


/* =========================================================
   BENZERSİZ SIRA NUMARASI
   ========================================================= */

function nextNumber(prefix) {

  let max = 0;

  books.forEach(book => {

    if (!book.qr) return;

    const parts = String(book.qr).split("-");

    if (parts[0] === prefix) {

      const number = parseInt(parts[1], 10);

      if (!isNaN(number) && number > max) {
        max = number;
      }
    }
  });

  return max + 1;
}


/* =========================================================
   KİTAP KODU OLUŞTUR
   ========================================================= */

function createBookCode(type, subtype, manualType) {

  let prefix = "KT";

  if (type === "__manual__") {

    const cleaned = normalizeCode(manualType);

    prefix = cleaned.substring(0, 2) || "KT";

  } else {

    const data = categories[type];

    if (type === "Roman" && subtype) {

      prefix =
        data.subtypes[subtype] ||
        "R";

    } else {

      prefix = data?.code || normalizeCode(type).substring(0, 2) || "KT";
    }
  }

  const number = nextNumber(prefix);

  return `${prefix}-${String(number).padStart(6, "0")}`;
}


/* =========================================================
   KOD ÖNİZLEME
   ========================================================= */

function updateCodePreview() {

  const preview = $("bCodePreview");

  if (!preview) return;

  const type = $("bType")?.value || "";
  const subtype = $("bSubType")?.value || "";
  const manualType = $("bManualType")?.value || "";

  if (!type) {

    preview.value = "";
    return;
  }

  let prefix = "KT";

  if (type === "__manual__") {

    prefix =
      normalizeCode(manualType).substring(0, 2) ||
      "KT";

  } else if (type === "Roman") {

    prefix =
      categories.Roman.subtypes[subtype] ||
      "R";

  } else {

    prefix =
  categories[type]?.code ||
  normalizeCode(type).substring(0, 2) ||
  "KT";
  }

  preview.value =
    `${prefix}-${String(nextNumber(prefix)).padStart(6, "0")}`;
}


/* Manuel tür yazıldığında kodu güncelle */

if ($("bManualType")) {

  $("bManualType").addEventListener(
    "input",
    updateCodePreview
  );
}


/* =========================================================
   KİTAP KAYDET
   ========================================================= */

async function saveBook(event) {

  event.preventDefault();

  let type = $("bType")?.value || "";
  let subtype = $("bSubType")?.value || "";
  let manualType = $("bManualType")?.value.trim() || "";
  let dewey = categories[type]?.dewey || $("bDewey")?.value.trim() || "";


  if (!type) {

    alert("Lütfen kitap türünü seçin.");
    return;
  }


  if (type === "__manual__") {

    if (!manualType) {

      alert("Lütfen tür adını yazın.");
      return;
    }

    if (!dewey) {

      alert("Manuel tür için Dewey kodunu girin.");
      return;
    }
  }


  

  const finalType =
    type === "__manual__"
      ? manualType
      : type;


  const qr = createBookCode(
    type,
    subtype,
    manualType
  );


  /* Ek güvenlik: aynı kod varsa tekrar üret */

  if (books.some(book => book.qr === qr)) {

    alert("Kod çakışması oluştu. Lütfen tekrar deneyin.");
    return;
  }


 const { data: yeniKitap, error } = await db
  .from("kitaplar")
  .insert({
    kitap_adi: $("bName").value.trim(),
    yazar: $("bAuthor").value.trim(),
    tur: finalType,
    qr_no: qr,
    alt_tur: subtype || null,
    dewey: dewey || null,
    dolap: $("bCab").value.trim() || null,
    raf: $("bShelf").value.trim() || null,
    sira: $("bOrder").value.trim() || null
}).select().single();
if (error) {
  console.error("Kitap kaydedilemedi:", error);
  alert("Supabase hatası: " + error.message);
  return;
} 
  const { error: hareketHatasi } = await db.from("kitap_hareketleri").insert({
    kitap_id: yeniKitap.id,
    kitap_adi: yeniKitap.kitap_adi,
    islem_turu: "Eklendi",
yazar: yeniKitap.yazar,
qr_kod: yeniKitap.qr_no
  });
  
if (hareketHatasi) {
  alert("Kitap hareketi hatası: " + hareketHatasi.message);
}
  event.target.reset();
  closeForm("bookForm");

  await loadBooks();
}


/* =========================================================
   ÖĞRENCİ
   ========================================================= */

async function saveStudent(event) {
  event.preventDefault();

  const { error } = await db
    .from("ogrenciler")
    .insert({
      ad_soyad: $("sName").value.trim(),
      sinif: $("sClass").value.trim(),
      sube: $("sBranch").value.trim(),
      okul_no: $("sNo").value.trim()
    });

  if (error) {
    console.error("Öğrenci kaydedilemedi:", error);
    alert("Öğrenci kaydedilirken bir hata oluştu.");
    return;
  }

  event.target.reset();
  closeForm("studentForm");

  await loadStudents();
}


/* =========================================================
   ÖDÜNÇ
   ========================================================= */

async function lendBook() {

  const book = +$("loanBook").value;
  const student = +$("loanStudent").value;
  const due = $("dueDate").value;

  if (!book || !student || !due) {
    alert("Kitap, öğrenci ve son teslim tarihini seç.");
    return;
  }

  const today = new Date()
    .toISOString()
    .slice(0, 10);

  const { error } = await db
    .from("odunc_islemleri")
    .insert({
      kitap_id: book,
      ogrenci_id: student,
      odunc_tarihi: today,
      son_teslim_tarihi: due,
      iade_tarihi: null
    });

  if (error) {
    console.error("Ödünç işlemi kaydedilemedi:", error);
    alert("Supabase hatası: " + error.message);
    return;
  }

  await loadLoans();
  alert("Kitap başarıyla ödünç verildi.");
}


/* =========================================================
   İADE
   ========================================================= */


async function returnBook(id) {
  const loan = loans.find(item => String(item.id) === String(id));

  if (!loan) {
    alert("Ödünç kaydı bulunamadı.");
    return;
  }

  const today = new Date().toISOString().slice(0, 10);

  const { error } = await db
    .from("odunc_islemleri")
    .update({ iade_tarihi: today })
    .eq("id", id);

  if (error) {
    console.error("İade hatası:", error);
    alert("Kitap iade edilirken bir hata oluştu: " + error.message);
    return;
  }

  await loadLoans();
  alert("Kitap başarıyla iade alındı.");
}



/* =========================================================
   SİLME
   ========================================================= */



async function delBook(id) {
  const silinenKitap = books.find(book => String(book.id) === String(id));
  const activeLoan = loans.some(
    loan => String(loan.book) === String(id) && !loan.returned
  );

  if (activeLoan) {
    alert("Bu kitap şu anda ödünçte. İade alınmadan arşivlenemez.");
    return;
  }

  if (!confirm("Bu kitap arşivlensin mi?")) return;

  const { error } = await db
    .from("kitaplar")
    .update({
  arsivlendi: true,
  arsivlenme_tarihi: new Date().toISOString()
})
    .eq("id", id);

  if (error) {
    console.error("Kitap arşivleme hatası:", error);
    alert("Kitap arşivlenemedi: " + error.message);
    return;
  }
if (silinenKitap) {
  const { error: hareketHatasi } = await db
    .from("kitap_hareketleri")
    .insert({
      kitap_id: silinenKitap.id,
      kitap_adi: silinenKitap.kitap_adi || silinenKitap.name,
      islem_turu: "Silindi",
      yazar: silinenKitap.yazar || silinenKitap.author,
      qr_kod: silinenKitap.qr_no || silinenKitap.qr
    });

  if (hareketHatasi) {
    alert("Silme hareketi kaydedilemedi: " + hareketHatasi.message);
  }
}
  await loadBooks();
  alert("Kitap başarıyla arşivlendi.");
}




async function delStudent(id) {
  if (!confirm("Bu öğrenci silinsin mi?")) return;

  const hasLoans = loans.some(
    loan => String(loan.student) === String(id)
  );

  if (hasLoans) {
    alert("Bu öğrencinin ödünç geçmişi var. Kayıtların korunması için öğrenci silinemiyor.");
    return;
  }

  const { error } = await db
    .from("ogrenciler")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Öğrenci silme hatası:", error);
    alert("Öğrenci silinemedi: " + error.message);
    return;
  }

  await loadStudents();
  alert("Öğrenci başarıyla silindi.");
}

async function editBook(id) {
  const book = books.find(book => String(book.id) === String(id));

  if (!book) {
    alert("Kitap bulunamadı.");
    return;
  }

  const form = document.getElementById("editBookForm");

  if (!form) {
    alert("Kitap düzenleme penceresi bulunamadı.");
    return;
  }

  const setValue = (elementId, value = "") => {
    const element = document.getElementById(elementId);
    if (element) {
      element.value = value ?? "";
    }
  };

  setValue("editBookId", book.id);
  setValue("editBookName", book.kitap_adi || book.name);
  setValue("editBookAuthor", book.yazar || book.author);
  const editTypeSelect = document.getElementById("editBookType");

if (editTypeSelect) {
  const allTypes = [...new Set([
    ...Object.keys(categories),
    ...extraBookTypes,
    book.tur || book.type
  ].filter(Boolean))];

  editTypeSelect.innerHTML = '<option value="">Ana Tür Seç</option>';

  allTypes.forEach(type => {
    const option = document.createElement("option");
    option.value = type;
    option.textContent = type;
    editTypeSelect.appendChild(option);
  });
}
  setValue("editBookType", book.tur || book.type);
  toggleEditSubType();
  setValue("editBookSubType", book.alt_tur || book.subtype);
  setValue(
  "editBookDewey",
  book.dewey || categories[book.tur || book.type]?.dewey || ""
);
  setValue("editBookQr", book.qr_no || book.qr);
  setValue("editBookCab", book.dolap || book.cab);
  setValue("editBookShelf", book.raf || book.shelf);
  setValue("editBookOrder", book.sira || book.order);

  if (typeof form.showModal === "function") {
    form.showModal();
  } else {
    form.setAttribute("open", "");
  }
}

function toggleEditSubType() {
  const type = document.getElementById("editBookType");
  const subtype = document.getElementById("editBookSubType");
  const label = document.getElementById("editBookSubTypeLabel");

  if (!type || !subtype) return;

  const deweyInput = document.getElementById("editBookDewey");

if (deweyInput) {
  deweyInput.value = categories[type.value]?.dewey || "";
}

  if (type.value === "Roman") {
    subtype.style.display = "block";
    if (label) label.style.display = "block";
  } else {
    subtype.style.display = "none";
    if (label) label.style.display = "none";
    subtype.value = "";
  }
}

async function saveEditedBook(event) {
  event.preventDefault();

  const id = document.getElementById("editBookId").value;

  const name = document.getElementById("editBookName").value.trim();
  const author = document.getElementById("editBookAuthor").value.trim();
  const type = document.getElementById("editBookType").value.trim();
  const subtype = document.getElementById("editBookSubType").value.trim();
  const dewey = document.getElementById("editBookDewey").value.trim();
  const cab = document.getElementById("editBookCab").value.trim();
  const shelf = document.getElementById("editBookShelf").value.trim();
  const order = document.getElementById("editBookOrder").value.trim();

  if (!name || !author) {
    alert("Kitap adı ve yazar boş bırakılamaz.");
    return;
  }

  const { error } = await db
    .from("kitaplar")
    .update({
      kitap_adi: name,
      yazar: author,
      tur: type,
      alt_tur: subtype,
      dewey: dewey,
      dolap: cab,
      raf: shelf,
      sira: order
    })
    .eq("id", id);

  if (error) {
    console.error(error);
    alert("Kitap güncellenirken bir hata oluştu.");
    return;
  }

  const editForm = document.getElementById("editBookForm");
if (editForm?.close) {
  editForm.close();
} else {
  editForm?.removeAttribute("open");
}

  await loadBooks();

  alert("Kitap bilgileri güncellendi.");
}

/* =========================================================
   EKRANI YENİLE
   ========================================================= */

function render() {

  const active =
    loans.filter(loan => !loan.returned);

  const today =
    new Date()
      .toISOString()
      .slice(0, 10);

  const late =
    active.filter(
      loan => loan.due < today
    );


  $("sKitap").textContent =
    books.length;

  $("sOgr").textContent =
    students.length;

  $("sOdunc").textContent =
    active.length;

  $("sGec").textContent =
    late.length;


  const completed = loans.filter(loan => loan.returned);

  $("sOkuma").textContent = completed.length;

  const studentCounts = {};
  const bookCounts = {};

  completed.forEach(loan => {
    const studentId = String(loan.student);
    const bookId = String(loan.book);

    studentCounts[studentId] = (studentCounts[studentId] || 0) + 1;
    bookCounts[bookId] = (bookCounts[bookId] || 0) + 1;
  });

  const leaders = Object.entries(studentCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  $("leaderList").innerHTML = leaders.map(([id, count], index) => {
    const student = students.find(s => String(s.id) === id);
    return `<div class="item"><span style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#DCEFE2;color:#286846;font-weight:bold;margin-right:12px;">${index + 1}</span> ${student?.name || "Öğrenci"} — ${count} kitap</div>`;
  }).join("") || "Henüz tamamlanmış okuma yok.";

  const popular = Object.entries(bookCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  $("popularBooks").innerHTML = popular.map(([id, count], index) => {
    const book = books.find(b => String(b.id) === id);
    return `<div class="item"><span style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:${index === 0 ? '#DDEBFA' : '#FBE8D6'};color:${index === 0 ? '#285B80' : '#9A5726'};font-weight:bold;margin-right:12px;">${index + 1}</span> ${book?.name || "Kitap"} — ${count} kez</div>`;
  }).join("") || "Henüz tamamlanmış okuma yok.";

  
  /* =====================================================
     KİTAP LİSTESİ
     ===================================================== */

  $("bookList").innerHTML =

    books
  .filter(book => {
    const selectedType =
      document.getElementById("bookTypeFilter")?.value || "";

    return !selectedType || book.type === selectedType;
  })
  .map(book => {

      const subtypeText =
        book.subtype
          ? ` · ${book.subtype}`
          : "";

      const deweyText =
        book.dewey
          ? ` · Dewey: ${book.dewey}`
          : "";

      return `

        <div class="item">

          <div>

            <b>${book.name}</b>

            <small>
              ${book.author}
              · ${book.type || "-"}
              ${subtypeText}
              ${deweyText}
              · ${book.qr}
              · Dolap ${book.cab || "-"}
              / Raf ${book.shelf || "-"}

              / Sıra ${book.order || "-"}
              <br>
            </small>
            
<span style="display:inline-block;padding:8px 12px;border-radius:8px;color:white;font-weight:bold;background:${loans.some(loan => String(loan.book) === String(book.id) && !loan.returned) ? '#dc3545' : '#198754'}">${loans.some(loan => String(loan.book) === String(book.id) && !loan.returned) ? 'Müsait değil' : 'Müsait'}</span>
          </div>

          <div class="buttons">

<button
  onclick="showBookQR('${book.qr}')"
>
  QR Kod
</button>

          

<button
  onclick="editBook('${book.id}')"
>
  Düzenle
</button>

            <button
              class="muted"
              onclick="delBook(${book.id})"
            >
              Sil
            </button>

          </div>

        </div>

      `;

    }).join("") ||

    '<div class="box">Henüz kitap eklenmedi.</div>';


  /* =====================================================
     ÖĞRENCİ LİSTESİ
     ===================================================== */

  $("studentList").innerHTML =

    students.map(student => {

      const count =
        active.filter(
          loan => loan.student === student.id
        ).length;

      return `

        <div class="item">

          <div>

            <b>${student.name}</b>

            <small>
              ${student.cls}/${student.branch}
              · No: ${student.no}
            </small>

          </div>

          <div class="buttons">

            <button
              onclick="alert('${count} ödünç kitap var.')"
            >
              Ödünç Kitap Bilgisi
            </button>

            <button
              class="muted"
              onclick="delStudent(${student.id})"
            >
              Sil
            </button>

          </div>

        </div>

      `;

    }).join("") ||

    '<div class="box">Henüz öğrenci eklenmedi.</div>';


  /* =====================================================
     ÖDÜNÇ SEÇENEKLERİ
     ===================================================== */

  const available =

    books.filter(book =>

      !active.some(
        loan => loan.book === book.id
      )
    );


  $("loanBook").innerHTML =

    '<option value="">Kitap seçin</option>' +

    available.map(book =>

      `<option value="${book.id}">
        ${book.name} (${book.qr})
      </option>`

    ).join("");


  $("loanStudent").innerHTML =

    '<option value="">Öğrenci seçin</option>' +

    students.map(student =>

      `<option value="${student.id}">
        ${student.name} - ${student.no}
      </option>`

    ).join("");


  /* =====================================================
     AKTİF ÖDÜNÇLER
     ===================================================== */

  const loanHTML =

    active.map(loan => {

      const book =
        books.find(
         item => String(item.id) === String(loan.book) 
        );

      const student =
        students.find(
          item => String(item.id) === String(loan.student)
        );

      return `

        <div class="item">

          <div>

            <b>${book?.name || "Kitap"}</b>

            <small>
              ${student?.name || "Öğrenci"}
              · Ödünç: ${loan.start}
              · Son teslim: ${loan.due}
            </small>

          </div>

          <button
            onclick="returnBook(${loan.id})"
          >
            Geri Al
          </button>

        </div>

      `;

    }).join("");


  $("loanList").innerHTML =
    loanHTML;

 $("sonIslem").innerHTML =
  loans.slice().reverse().slice(0, 10).map(loan => {
    const book = books.find(b => String(b.id) === String(loan.book));
    const student = students.find(s => String(s.id) === String(loan.student));

    return `
      <div class="item" style="border-left:6px solid ${loan.returned ? '#65A87C' : (loan.due && new Date(loan.due) < new Date() ? '#D96B6B' : '#E5A84B')};padding-left:16px;">
        <b>${book?.name || "Kitap"}</b>
        <div>${student?.name || "Öğrenci"}</div>
        <small>
          ${loan.returned ? "İade edildi: " + loan.returned : "Ödünçte"}
        </small>
      </div>
    `;
  }).join("") || "Henüz işlem yok.";


  /* =====================================================
     GECİKENLER
     ===================================================== */

  $("lateList").innerHTML =

    late.map(loan => {

      const book =
        books.find(
          item => String(item.id) === String(loan.book)
        );

      const student =
        students.find(
          item => String(item.id) === String(loan.student)
        );

      const days =
        Math.ceil(
          (
            new Date(today) -
            new Date(loan.due)
          ) / 86400000
        );

      return `

        <div class="item">

          <div>

            <b>${book?.name || "Kitap"}</b>

            <small>
              ${student?.name || "Öğrenci"}
              · ${loan.due}
              · ${days} gün gecikti
            </small>

          </div>

          <button
            onclick="returnBook(${loan.id})"
          >
            Geri Al
          </button>

        </div>

      `;

    }).join("") ||

    '<div class="box">Geciken kitap yok. 🎉</div>';

const dashboardLate = document.getElementById("dashboardLateList");
if (dashboardLate) {
  dashboardLate.innerHTML =
    document.getElementById("lateList").innerHTML;
}

}


/* =========================================================
   ARAMA
   ========================================================= */

$("bookSearch").oninput = event => {

  const query =
    event.target.value
      .toLocaleLowerCase("tr-TR");

  document
    .querySelectorAll("#bookList .item")
    .forEach(item => {

      item.style.display =
        item.innerText
          .toLocaleLowerCase("tr-TR")
          .includes(query)
          ? "flex"
          : "none";
    });
};


$("studentSearch").oninput = event => {

  const query =
    event.target.value
      .toLocaleLowerCase("tr-TR");

  document
    .querySelectorAll("#studentList .item")
    .forEach(item => {

      item.style.display =
        item.innerText
          .toLocaleLowerCase("tr-TR")
          .includes(query)
          ? "flex"
          : "none";
    });
};


/* =========================================================
   BAŞLAT
   ========================================================= */

function renderAnalysis() {
  const yearSelect = document.getElementById("analysisYear");
  const monthSelect = document.getElementById("analysisMonth");
  const chart = document.getElementById("weeklyBooksChart");

  if (!yearSelect || !monthSelect || !chart) return;

  if (!yearSelect.options.length) {
    const currentYear = new Date().getFullYear();
    const years = new Set([currentYear]);

    loans.forEach(loan => {
      if (loan.returned) {
        years.add(Number(loan.returned.slice(0, 4)));
      }
    });

    [...years].sort((a, b) => b - a).forEach(year => {
      yearSelect.add(new Option(year, year));
    });

    monthSelect.value = String(new Date().getMonth());
    yearSelect.onchange = renderAnalysis;
    monthSelect.onchange = renderAnalysis;
  }

  const year = Number(yearSelect.value);
  const month = Number(monthSelect.value);

  const counts = [0, 0, 0, 0, 0];

  loans.forEach(loan => {
    if (!loan.returned) return;

    const [y, m, d] = loan.returned
      .slice(0, 10)
      .split("-")
      .map(Number);

    if (y === year && m === month + 1) {
      const week = Math.floor((d - 1) / 7);
      counts[week]++;
    }
  });

  
  const maxBooks = Math.max(1, ...counts);

  chart.innerHTML = `
    <div style="display:flex;align-items:flex-end;gap:10px;height:200px;padding-top:15px">
      ${counts.map((count, index) => `
        <div style="flex:1;min-width:0;text-align:center">
          <div style="font-size:14px;font-weight:bold">${count}</div>
          <div style="height:140px;display:flex;align-items:flex-end;justify-content:center">
            <div style="
              width:70%;
              height:${count / maxBooks * 100}%;
              background:#41865c;
              border-radius:6px 6px 0 0">
            </div>
          </div>
          <div style="font-size:12px;margin-top:8px">${index + 1}. Hafta</div>
        </div>
      `).join("")}
    </div>
  `;

  
  // HAFTALIK AKTİF OKUYUCU SAYISI
  const readersChart = document.getElementById("weeklyReadersChart");
  const weeklyReaders = Array.from({ length: 5 }, () => new Set());

  loans.forEach(loan => {
    if (!loan.returned || loan.student == null) return;

    const [y, m, d] = loan.returned
      .slice(0, 10)
      .split("-")
      .map(Number);

    if (y === year && m === month + 1) {
      const week = Math.floor((d - 1) / 7);
      weeklyReaders[week].add(String(loan.student));
    }
  });

  if (readersChart) {
    const readerCounts = weeklyReaders.map(set => set.size);
    const maxReaders = Math.max(1, ...readerCounts);

 
  readersChart.innerHTML = `
    <div style="display:flex;align-items:flex-end;gap:10px;height:200px;padding-top:15px">
      ${readerCounts.map((count, index) => `
        <div style="flex:1;min-width:0;text-align:center">
          <div style="font-size:14px;font-weight:bold">${count}</div>
          <div style="height:140px;display:flex;align-items:flex-end;justify-content:center">
            <div style="
              width:70%;
              height:${count / maxReaders * 100}%;
              background:#7886c7;
              border-radius:6px 6px 0 0">
            </div>
          </div>
          <div style="font-size:12px;margin-top:8px">${index + 1}. Hafta</div>
        </div>
      `).join("")}
    </div>
  `;

  }
 
  // HAFTALIK OKUNAN KİTAP TÜRLERİ
  const typesChart = document.getElementById("weeklyTypesChart");
  const weeklyTypes = Array.from({ length: 5 }, () => ({}));

  loans.forEach(loan => {
    if (!loan.returned) return;

    const [y, m, d] = loan.returned
      .slice(0, 10)
      .split("-")
      .map(Number);

    if (y !== year || m !== month + 1) return;

    const week = Math.floor((d - 1) / 7);
    const book = books.find(b => String(b.id) === String(loan.book));
    const type = book?.type || "Bilinmeyen Tür";

    weeklyTypes[week][type] = (weeklyTypes[week][type] || 0) + 1;
  });

  if (typesChart) {
    typesChart.innerHTML = weeklyTypes.map((types, index) => {
      const entries = Object.entries(types)
        .sort((a, b) => b[1] - a[1]);

      return `
        <div style="margin:16px 0">
          <strong>${index + 1}. Hafta</strong>
          ${entries.length
            ? entries.map(([type, count]) =>
                `<div style="padding:6px 0">📚 ${type}: ${count} kitap</div>`
              ).join("")
            : '<div style="color:#888">Okunan kitap yok</div>'
          }
        </div>
      `;
    }).join("");
  }
 

  // AYLARA GÖRE OKUNAN KİTAP SAYISI
  const monthlyChart = document.getElementById("monthlyBooksChart");

  const monthNames = [
    "Oca", "Şub", "Mar", "Nis",
    "May", "Haz", "Tem", "Ağu",
    "Eyl", "Eki", "Kas", "Ara"
  ];

  const monthlyCounts = Array(12).fill(0);

  loans.forEach(loan => {
    if (!loan.returned) return;

    const [y, m] = loan.returned
      .slice(0, 10)
      .split("-")
      .map(Number);

    if (y === year && m >= 1 && m <= 12) {
      monthlyCounts[m - 1]++;
    }
  });

  if (monthlyChart) {
    const maxCount = Math.max(1, ...monthlyCounts);

    monthlyChart.innerHTML = `
      <div style="display:flex;align-items:flex-end;gap:6px;height:190px;overflow-x:auto;padding-top:20px">
        ${monthlyCounts.map((count, index) => `
          <div style="flex:1;min-width:35px;text-align:center">
            <div style="font-size:12px">${count}</div>
            <div style="height:140px;display:flex;align-items:flex-end;justify-content:center">
              <div style="
                width:75%;
                height:${count / maxCount * 100}%;
                background:#41865c;
                border-radius:5px 5px 0 0">
              </div>
            </div>
            <div style="font-size:11px;margin-top:6px">${monthNames[index]}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // AYLARA GÖRE AKTİF OKUYUCU SAYISI
  const monthlyReadersChart =
    document.getElementById("monthlyReadersChart");

  const monthlyReaders = Array.from(
    { length: 12 },
    () => new Set()
  );

  loans.forEach(loan => {
    if (!loan.returned || loan.student == null) return;

    const [y, m] = loan.returned
      .slice(0, 10)
      .split("-")
      .map(Number);

    if (y === year && m >= 1 && m <= 12) {
      monthlyReaders[m - 1].add(String(loan.student));
    }
  });

  if (monthlyReadersChart) {
    const readerCounts = monthlyReaders.map(set => set.size);
    const maxReaders = Math.max(1, ...readerCounts);

    monthlyReadersChart.innerHTML = `
      <div style="display:flex;align-items:flex-end;gap:6px;height:190px;overflow-x:auto;padding-top:20px">
        ${readerCounts.map((count, index) => `
          <div style="flex:1;min-width:35px;text-align:center">
            <div style="font-size:12px">${count}</div>
            <div style="height:140px;display:flex;align-items:flex-end;justify-content:center">
              <div style="
                width:75%;
                height:${count / maxReaders * 100}%;
                background:#7886c7;
                border-radius:5px 5px 0 0">
              </div>
            </div>
            <div style="font-size:11px;margin-top:6px">${monthNames[index]}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

}

async function loadLoans() {

  const { data, error } = await db
    .from("odunc_islemleri")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Ödünç işlemleri yüklenemedi:", error);
    alert("Ödünç işlemleri yüklenirken bir hata oluştu.");
    return;
  }

  loans = (data || []).map(loan => ({
    id: loan.id,
    book: loan.kitap_id,
    student: loan.ogrenci_id,
    start: loan.odunc_tarihi,
    due: loan.son_teslim_tarihi,
    returned: loan.iade_tarihi
  }));
  
  render();
  renderAnalysis();
  renderBookMovements();
}
async function renderBookMovements() {
  const list = document.getElementById("hareketList");
  if (!list) return;
  const { data: hareketler, error } = await db
  .from("kitap_hareketleri")
  .select("*")
  .order("created_at", { ascending: false });

if (error) {
  console.error("Kitap hareketleri yüklenemedi:", error);
  return;
}

  const search = (
    document.getElementById("hareketSearch")?.value || ""
  ).toLocaleLowerCase("tr");

  const filtered = (hareketler || []).filter(book =>
    [book.kitap_adi, book.yazar, book.qr_kod].some(value =>
      String(value || "").toLocaleLowerCase("tr").includes(search)
    )
).sort((a, b) => Number(b.id) - Number(a.id));

  list.innerHTML = filtered.length
    ? filtered.map(book => `
        <div class="item">
          <strong>${book.islem_turu === "Eklendi" ? "📗" : "📋"} ${book.islem_turu || "Kitap Hareketi"}</strong>
          <div>${book.kitap_adi}</div>
       <small>${book.yazar || "Yazar belirtilmemiş"} · ${book.qr_kod || "QR kodu yok"}</small>
       <small>📅 ${new Date(book.created_at).toLocaleString("tr-TR")}</small>
        </div>
      `).join("")
    : "<p>Gösterilecek kitap kaydı bulunamadı.</p>";
}

loadBooks();
loadStudents();
loadLoans();

window.addEventListener("load", () => {
  setTimeout(openBookFromQR, 1000);
});
function openBookFromQR() {
  const code = new URLSearchParams(window.location.search).get("kitap");

  if (!code) return;

  const search = document.getElementById("bookSearch");
  if (!search) return;

  const bookPage = document.getElementById("kitaplar");
  if (bookPage) {
    document.querySelectorAll(".page").forEach(page => {
      page.classList.remove("active");
    });
    bookPage.classList.add("active");
  }

  search.value = code;
  search.dispatchEvent(new Event("input"));
}

function showBookQR(code) {
  if (!code) {
    alert("Bu kitabın kodu bulunamadı.");
    return;
  }
  const bookLink =
 "https://bakircay-kutuphane-sistemi.github.io/bakircay-kutuphane-/?kitap=" +
  encodeURIComponent(code.trim());

  const qrUrl =
    "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=" +
    encodeURIComponent(bookLink);

  const popup = window.open("", "_blank");

  if (!popup) {
    alert("QR kod penceresi açılamadı.");
    return;
  }

  popup.document.write(`
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Kitap QR Kodu</title>
      </head>
      <body style="text-align:center;font-family:Arial;padding:25px;">
        <h2>Kitap QR Kodu</h2>
        <img src="${qrUrl}" alt="QR Kod" width="250" height="250">
        <p>${code}</p>
        <button onclick="window.print()">Yazdır</button>
      </body>
    </html>
  `);
  popup.document.close();
}


function downloadAnalysisPDF() {
  const year = document.getElementById("analysisYear")?.value;
  const monthSelect = document.getElementById("analysisMonth");
  const month = monthSelect?.selectedOptions[0]?.textContent || "";

  const sections = [
    ["Haftalık Okunan Kitap Sayısı", "weeklyBooksChart"],
    ["Haftalık Aktif Okuyucu Sayısı", "weeklyReadersChart"],
    ["Haftalık Okunan Kitap Türleri", "weeklyTypesChart"],
    ["Aylara Göre Okunan Kitap Sayısı", "monthlyBooksChart"],
    ["Aylara Göre Aktif Okuyucu Sayısı", "monthlyReadersChart"]
  ];

  const report = sections.map(([title, id]) => {
    const content = document.getElementById(id)?.innerHTML || "";
    return `<section class="report-section">
      <h2>${title}</h2>
      ${content || "<p>Veri bulunmuyor.</p>"}
    </section>`;
  }).join("");

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("PDF penceresi açılamadı. Açılır pencerelere izin verin.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <title>Kütüphane Analiz Raporu - ${year}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: Arial, sans-serif; color: #24352d; }
        h1 { font-size: 23px; }
        h2 { font-size: 17px; margin-top: 24px; }
        .report-section {
          padding: 15px;
          margin-bottom: 15px;
          border: 1px solid #ddd;
          border-radius: 10px;
          break-inside: avoid;
        }
        * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      </style>
    </head>
    <body>
      <h1>📚 Bakırçay Kütüphane Analiz Raporu</h1>
      <p><strong>Yıl:</strong> ${year} &nbsp; <strong>Ay:</strong> ${month}</p>
      ${report}
    </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}
