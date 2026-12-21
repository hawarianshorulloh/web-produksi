const KEY = "sistem_produksi_v1";
const NAMA_HARI = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

let state = JSON.parse(localStorage.getItem(KEY)) || {
  produksi: [],
  stokBahan: 0,
  totalProduksi: 0,
  totalReject: 0
};

function simpan() {
  localStorage.setItem(KEY, JSON.stringify(state));
  render();
}

document.getElementById("formProduksi").addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = document.getElementById("namaProduk").value.trim();
  const hari = Number(document.getElementById("hariProduksi").value);
  const jumlah = Number(document.getElementById("jumlahProduksi").value);
  const butuhBahan = jumlah * 2;

  if (!nama || jumlah <= 0) return alert("Input tidak valid!");
  if (butuhBahan > state.stokBahan) {
    return alert(`Bahan baku tidak cukup! Butuh ${butuhBahan}, stok ${state.stokBahan}`);
  }

  state.produksi.push({ nama, hari, jumlah });
  state.stokBahan -= butuhBahan;
  state.totalProduksi += jumlah;
  e.target.reset();
  simpan();
});

document.getElementById("formStok").addEventListener("submit", (e) => {
  e.preventDefault();
  const tambah = Number(document.getElementById("tambahStok").value);
  if (tambah <= 0) return alert("Jumlah tidak valid!");
  state.stokBahan += tambah;
  e.target.reset();
  simpan();
});

document.getElementById("formReject").addEventListener("submit", (e) => {
  e.preventDefault();
  const reject = Number(document.getElementById("inputReject").value);
  if (reject < 0 || state.totalReject + reject > state.totalProduksi) {
    return alert("Jumlah reject tidak valid!");
  }
  state.totalReject += reject;
  e.target.reset();
  simpan();
});

document.getElementById("btnExport").addEventListener("click", () => {
  let csv = "Nama,Hari,Jumlah\n";
  state.produksi.forEach((p) => { csv += `${p.nama},${p.hari},${p.jumlah}\n`; });
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "produksi.csv";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("btnReset").addEventListener("click", () => {
  if (!confirm("Hapus semua data?")) return;
  state = { produksi: [], stokBahan: 0, totalProduksi: 0, totalReject: 0 };
  simpan();
});

function render() {
  let htmlProd = "";
  for (let h = 1; h <= 5; h++) {
    const items = state.produksi.filter((p) => p.hari === h);
    htmlProd += `<strong>${NAMA_HARI[h]}</strong><ul>`;
    htmlProd += items.length
      ? items.map((p) => `<li>${p.nama} (${p.jumlah} unit)</li>`).join("")
      : "<li>(kosong)</li>";
    htmlProd += "</ul>";
  }
  document.getElementById("listProduksi").innerHTML = htmlProd;

  const statusStok = state.stokBahan === 0 ? "HABIS!" : state.stokBahan < 100 ? "Menipis" : "Aman";
  document.getElementById("statusStok").textContent = `Stok: ${state.stokBahan} unit | Status: ${statusStok}`;

  if (state.totalProduksi === 0) {
    document.getElementById("statusQC").textContent = "Belum ada produksi.";
  } else {
    const persen = Math.floor((state.totalReject * 100) / state.totalProduksi);
    const statusQC = persen < 5 ? "BAIK" : persen <= 10 ? "Perlu PERBAIKAN" : "BAHAYA";
    document.getElementById("statusQC").textContent =
      `Produksi: ${state.totalProduksi} | Reject: ${state.totalReject} | ${persen}% (${statusQC})`;
  }

  const layak = state.totalProduksi - state.totalReject;
  const biaya = state.totalProduksi * 30000;
  const pendapatan = layak * 50000;
  const laba = pendapatan - biaya;
  document.getElementById("laporan").innerHTML = `
    Total produksi: ${state.totalProduksi} unit<br>
    Reject: ${state.totalReject} unit | Layak jual: ${layak} unit<br>
    Biaya: Rp ${biaya.toLocaleString("id-ID")} | Pendapatan: Rp ${pendapatan.toLocaleString("id-ID")}<br>
    <strong>Laba / Rugi: Rp ${laba.toLocaleString("id-ID")}</strong>
  `;
}

render();