const $ = (q) => document.querySelector(q),
  dlg = $("dialog"),
  panel = $("#panel");
const fleet = [
  [
    "Excavator",
    "EX-350",
    "Bucket 1,8 m³",
    35,
    210,
    680,
    3,
    1,
    "Menggali tanah penutup dan memuat material ke truk angkut.",
  ],
  [
    "Rigid Dump Truck",
    "DT-090",
    "Muatan 90 ton",
    72,
    895,
    1550,
    5,
    2,
    "Mengangkut material dalam volume besar dari area galian menuju titik bongkar.",
  ],
  [
    "Bulldozer",
    "DZ-065",
    "Blade 5,6 m³",
    22,
    160,
    565,
    2,
    3,
    "Mendorong lapisan tanah dan meratakan area pembuangan.",
  ],
  [
    "Wheel Loader",
    "WL-500",
    "Bucket 4,5 m³",
    26,
    215,
    525,
    2,
    1,
    "Memindahkan material lepas di area penumpukan dan mengisi bak truk.",
  ],
  [
    "Motor Grader",
    "MG-140",
    "Blade 3,7 m",
    17,
    145,
    460,
    0,
    4,
    "Membentuk kemiringan permukaan dan meratakan alur roda di jalan angkut.",
  ],
  [
    "Vibratory Roller",
    "VR-120",
    "Drum 2,1 m",
    12,
    98,
    325,
    1,
    4,
    "Memadatkan lapisan dasar jalan dan area kerja.",
  ],
].map(([name, code, cap, weight, power, rate, stock, task, desc], id) => ({
  name,
  code,
  cap,
  weight,
  power,
  rate: rate * 1000,
  stock,
  task,
  desc,
  id,
}));
const money = (n) => "Rp" + n.toLocaleString("id-ID"),
  status = (u) => (u.stock ? u.stock + " tersedia" : "Disewa"),
  order = [0, 1, 2, 3, 4, 5];
let current = 0,
  compare = [],
  cart = {},
  cfg = { days: 14, hours: 8, transport: 0, operator: false },
  timer;
try {
  let saved = JSON.parse(localStorage.getItem("ks-rent-v1"));
  if (saved) {
    cart = saved.cart;
    cfg = saved.cfg;
  }
} catch {}
function save() {
  $("#count").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
  try {
    localStorage.setItem("ks-rent-v1", JSON.stringify({ cart, cfg }));
  } catch {}
}
function slide(step) {
  current = (current + step + 6) % 6;
  const u = fleet[order[current]],
    img = $("#cover");
  $("#beranda").classList.toggle("alt", !!current);
  img.src = [
    "excavator.webp",
    "mine.webp",
    "u2.webp",
    "u3.webp",
    "u4.webp",
    "u5.webp",
  ][current];
  img.alt = u.name + " di area pertambangan";
  if (step && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    img.animate(
      [
        { opacity: 0.45, transform: "scale(1.025)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 500 },
    );
  $("#num").textContent = "0" + (current + 1);
  $(".track").style.setProperty("--pct", ((current + 1) * 100) / 6 + "%");
  $("#caption").innerHTML =
    "<div><small>" +
    u.code +
    " &nbsp; / &nbsp; " +
    u.weight +
    " ton</small><strong>" +
    u.name +
    "</strong></div><div><small>" +
    u.cap.split(" ")[0] +
    "</small><strong>" +
    u.cap.split(" ").slice(1).join(" ") +
    "</strong></div><span>+</span>";
}
const menu = $("#menu"),
  nav = $("nav");
function toggle(on) {
  nav.classList.toggle("show", on);
  menu.setAttribute("aria-expanded", on);
  menu.textContent = on ? "×" : "☰";
}
menu.onclick = () => toggle(!nav.classList.contains("show"));
nav.onclick = () => toggle(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
});
function show(title, html) {
  toggle(false);
  $("#heading").textContent = title;
  panel.innerHTML = html;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function notify(msg) {
  clearTimeout(timer);
  $("#toast").textContent = msg;
  timer = setTimeout(() => ($("#toast").textContent = ""), 2400);
}
function render() {
  let list = fleet.filter(
    (u) =>
      (u.name + " " + u.code + " " + u.cap)
        .toLowerCase()
        .includes($("#search").value.trim().toLowerCase()) &&
      (!$("#job").selectedIndex || u.task == $("#job").selectedIndex) &&
      (!$("#ready").checked || u.stock),
  );
  const sort = $("#sort").selectedIndex;
  if (sort) list.sort((a, b) => (sort === 1 ? 1 : -1) * (a.rate - b.rate));
  $("#cc").textContent = compare.length;
  $("#units").innerHTML =
    list
      .map(
        (
          u,
        ) => `<article class="unit"><button onclick="detail(${u.id})"><img loading="lazy" src="u${u.id}.webp" alt="Lihat ${u.name}"></button>
 <div><button class="name" onclick="detail(${u.id})">${u.name}</button><small>${u.code}</small></div><div>${u.cap}<small>${u.weight} ton berat operasi</small></div>
 <div><strong>${money(u.rate)}</strong> / jam<small>Min. 100 jam</small></div><div class="status">${status(u)}</div>
 <label title="Bandingkan"><input type="checkbox" aria-label="Bandingkan ${u.name}" onchange="pick(${u.id},this)" ${compare.includes(u.id) ? "checked" : ""}></label>
 <button class="circle" aria-label="Detail ${u.name}" onclick="detail(${u.id})">+</button></article>`,
      )
      .join("") ||
    '<p>Tidak ada unit yang sesuai.</p><button class="outline" onclick="reset()">Hapus filter</button>';
}
function reset() {
  $("#search").value = "";
  $("#job").selectedIndex = $("#sort").selectedIndex = 0;
  $("#ready").checked = false;
  render();
}
$(".filters").oninput = render;
function pick(id, box) {
  if (box.checked && compare.length === 3) {
    box.checked = false;
    notify("Maksimal tiga unit");
    return;
  }
  compare = box.checked ? [...compare, id] : compare.filter((i) => i !== id);
  $("#cc").textContent = compare.length;
}
const addBtn = (u) =>
  u.stock
    ? `<button class="primary" onclick="add(${u.id})">${cart[u.id] ? "Lihat daftar" : "Tambah ke daftar"}</button>`
    : "<small>Belum tersedia</small>";
function detail(id) {
  const u = fleet[id];
  show(
    u.name,
    `<img src="u${id}.webp" alt="${u.name}"><p>${u.desc}</p>${[
      ["Kode unit", u.code],
      ["Kapasitas / ukuran", u.cap],
      ["Berat operasi", u.weight + " ton"],
      ["Daya mesin", u.power + " kW"],
      ["Stok simulasi", status(u)],
      ["Tarif per jam", money(u.rate)],
    ]
      .map(
        ([k, v]) =>
          '<div class="row">' + k + "<strong>" + v + "</strong></div>",
      )
      .join(
        "",
      )}<p class="note">Data ilustrasi · Minimum 100 jam per unit. BBM dan operator terpisah.</p><div class="actions">${addBtn(u)}<button class="outline" onclick="comparison(${id})">Bandingkan unit</button></div>`,
  );
}
function comparison(id) {
  if (id !== undefined && !compare.includes(id)) {
    compare = [id, ...compare].slice(0, 3);
    render();
  }
  let group = compare.map((i) => fleet[i]);
  show(
    "Perbandingan unit",
    `<p class="note">Pilih hingga tiga unit untuk membandingkan spesifikasi dan tarif simulasi.</p>` +
      fleet
        .map(
          (u) =>
            `<label style="display:inline-block;padding:10px"><input type="checkbox" ${compare.includes(u.id) ? "checked" : ""} ${compare.length === 3 && !compare.includes(u.id) ? "disabled" : ""} onchange="pick(${u.id},this);render();comparison()">${u.name}</label>`,
        )
        .join("") +
      (group.length
        ? `<div class="scroll"><table>${[
            ["Unit", (u) => u.name],
            ["Fungsi", (u) => $("#job").options[u.task].text],
            ["Kapasitas", (u) => u.cap],
            ["Berat", (u) => u.weight + " ton"],
            ["Daya", (u) => u.power + " kW"],
            ["Tarif / jam", (u) => money(u.rate)],
            ["Stok", status],
            ["", addBtn],
          ]
            .map(
              ([k, f]) =>
                "<tr><th>" +
                k +
                "</th>" +
                group.map((u) => "<td>" + f(u) + "</td>").join("") +
                "</tr>",
            )
            .join("")}</table></div>`
        : ""),
  );
}
function add(id) {
  cart[id] = cart[id] || 1;
  save();
  plan();
}
function chosen() {
  return fleet.filter((u) => cart[u.id]);
}
function bill() {
  let actual = cfg.hours * cfg.days,
    h = Math.max(actual, 100),
    base = 0,
    crew = 0;
  for (let u of chosen()) {
    base += u.rate * h * cart[u.id];
    crew += cfg.operator ? actual * 60000 * cart[u.id] : 0;
  }
  return { actual, h, base, crew, total: base + crew + cfg.transport };
}
function calc() {
  const { actual, h, base, crew, total } = bill();
  $("#total").innerHTML =
    `<p class="note">${actual} jam kerja per unit. ${actual < 100 ? "Minimum 100 jam berlaku untuk tarif alat." : "Tarif alat mengikuti jam kerja."}</p><div class="row">Sewa alat · ${h} jam per unit<strong>${money(base)}</strong></div><div class="row">Operator<strong>${money(crew)}</strong></div><div class="row">Angkutan pulang pergi<strong>${money(cfg.transport)}</strong></div><div class="row sum">Total estimasi<strong>${money(total)}</strong></div><p class="note">Belum termasuk BBM, akomodasi, pajak, dan izin. ${cfg.transport ? "" : "Angkutan belum diperhitungkan."}</p>`;
}
function change(id, n) {
  cart[id] += n;
  if (!cart[id]) delete cart[id];
  save();
  plan();
}
function plan() {
  let list = chosen();
  show(
    "Estimasi sewa",
    `<p class="note">Simulasi proyek · Tarif dan stok contoh. Daftar tersimpan di peramban ini.</p>
 ${list.map((u) => `<div class="row"><div><strong>${u.name}</strong><br><small>${money(u.rate)} / jam</small></div><div class="actions" style="margin:0"><button class="outline" aria-label="Kurangi ${u.name}" onclick="change(${u.id},-1)">${cart[u.id] === 1 ? "Hapus" : "−"}</button>${cart[u.id]}<button class="outline" aria-label="Tambah ${u.name}" ${cart[u.id] >= u.stock ? "disabled" : ""} onclick="change(${u.id},1)">+</button></div></div>`).join("")}
 <select aria-label="Pilih unit" style="margin-top:14px;width:100%" onchange="if(this.value)add(Number(this.value))"><option value="">${list.length ? "+ Tambah jenis alat" : "Pilih alat untuk menghitung biaya"}</option>${fleet
   .filter((u) => !cart[u.id] && u.stock)
   .map(
     (u) => `<option value="${u.id}">${u.name} · ${money(u.rate)}/jam</option>`,
   )
   .join("")}</select>
 ${
   list.length
     ? `<form id="estimate"><div class="fields"><label>Durasi (hari)<input name="days" type="number" min="1" max="365" value="${cfg.days}" required></label><label>Jam kerja per hari<input type="number" name="hours" min="1" max="24" value="${cfg.hours}" required></label></div>
 <label><input type="checkbox" name="operator" ${cfg.operator ? "checked" : ""}>Operator · Rp60.000 per jam kerja per unit</label><p><label>Angkutan seluruh unit pulang pergi (Rp)<input name="transport" type="number" min="0" max="99999999999" value="${cfg.transport}" required></label></p>
 <div id="total" aria-live="polite"></div><div class="actions"><button class="primary">Buat permintaan penawaran</button><button type="button" onclick="dlg.close();location.hash='armada'">Kembali ke katalog</button></div></form>`
     : '<p>Atau <a href="#armada" onclick="dlg.close()"><u>lihat spesifikasi di katalog</u></a>.</p>'
 }`,
  );
  if (!list.length) return;
  const f = $("#estimate");
  f.oninput = () => {
    if (!f.checkValidity()) {
      $("#total").textContent =
        "Periksa durasi, jam kerja, dan biaya angkutan.";
      return;
    }
    cfg = {
      days: +f.days.value,
      hours: +f.hours.value,
      operator: f.operator.checked,
      transport: +f.transport.value,
    };
    save();
    calc();
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    request();
  };
  calc();
}
let draft = {};
function request() {
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Makassar",
  }).format(new Date());
  show(
    "Permintaan penawaran",
    `<p>Estimasi sewa <strong>${money(bill().total)}</strong></p><form id="rfq"><div class="fields"><label>Perusahaan<input required name="company" maxlength="100"></label><label>Nama penanggung jawab<input required name="person" maxlength="80"></label><label>Email<input required type="email" name="email"></label><label>Lokasi proyek<input required name="site" maxlength="150"></label><label>Tanggal mulai (WITA)<input required type="date" name="start" min="${today}"></label></div><label>Catatan proyek (opsional)<textarea name="notes" rows="3" maxlength="1500" placeholder="Jenis material, akses lokasi, dan pola kerja"></textarea></label><p class="note">Gunakan data contoh. Dokumen dibuat di perangkat Anda dan tidak dikirim otomatis.</p><div class="actions"><button class="primary">Cetak / Simpan PDF</button><button type="submit" value="text" class="outline">Unduh TXT</button><button type="button" onclick="plan()">Ubah estimasi</button></div><p id="result" role="status"></p></form>`,
  );
  const f = $("#rfq");
  for (let k in draft) f.elements[k].value = draft[k];
  f.oninput = () => {
    draft = Object.fromEntries(new FormData(f));
    $("#result").textContent = "";
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)),
      b = bill();
    if (![d.company, d.person, d.site].every((v) => v.trim())) {
      $("#result").textContent =
        "Lengkapi nama, perusahaan, dan lokasi proyek.";
      return;
    }
    const txt = [
      "KSYNCODE | PERMINTAAN PENAWARAN SEWA (SIMULASI)",
      d.company,
      d.person + " · " + d.email,
      "Lokasi proyek: " + d.site,
      "Mulai: " + d.start + " WITA",
      cfg.days + " hari × " + cfg.hours + " jam/hari",
      "",
      ...chosen().map(
        (u) =>
          cart[u.id] +
          " × " +
          u.name +
          " " +
          u.code +
          " × " +
          b.h +
          " jam × " +
          money(u.rate) +
          " = " +
          money(u.rate * b.h * cart[u.id]),
      ),
      "Sewa alat: " + money(b.base),
      "Operator: " + money(b.crew),
      "Angkutan PP: " +
        (cfg.transport ? money(cfg.transport) : "belum dihitung"),
      "Total estimasi: " + money(b.total),
      "Di luar BBM, pajak, akomodasi dan izin.",
      "Catatan: " + d.notes,
      "Mohon konfirmasi ketersediaan unit dan penawaran resmi.",
    ].join("\r\n");
    if (e.submitter?.value !== "text") {
      const paper = $("#paper");
      paper.innerHTML =
        "<header><strong>ksyncode</strong><span>SIMULASI SEWA</span></header><h2>Permintaan penawaran</h2><p></p><table><thead><tr><th>Alat</th><th>Unit</th><th>Jam sewa</th><th>Tarif / jam</th><th>Subtotal</th></tr></thead><tbody></tbody></table><section></section><aside></aside><footer>Dokumen simulasi · Belum termasuk BBM, akomodasi, pajak, dan izin.</footer>";
      paper.querySelector("p").textContent = [
        d.company,
        d.person + " · " + d.email,
        "Lokasi proyek: " + d.site,
        "Mulai " +
          d.start +
          " (WITA) · " +
          cfg.days +
          " hari × " +
          cfg.hours +
          " jam kerja per hari",
      ].join("\n");
      for (let u of chosen()) {
        let tr = paper.querySelector("tbody").insertRow();
        for (let n of [
          u.name + " " + u.code,
          cart[u.id],
          b.h,
          money(u.rate),
          money(u.rate * b.h * cart[u.id]),
        ])
          tr.insertCell().textContent = n;
      }
      paper.querySelector("section").innerHTML = $("#total").innerHTML;
      paper.querySelector("aside").textContent =
        "Catatan proyek\n" +
        (d.notes || "Tidak ada catatan tambahan.") +
        "\n\nMohon konfirmasi jadwal, ketersediaan unit, dan harga resmi.";
      window.print();
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([txt], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "ksyncode-RFQ-" + d.start + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    $("#result").textContent =
      "Dokumen siap dibagikan. Belum ada pesanan yang dikirim.";
  };
}
save();
slide(0);
render();
