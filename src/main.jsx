import React, { useEffect, useLayoutEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import "bootstrap/dist/js/bootstrap.bundle.min.js";

// Ikon dan scrollbar tidak bentrok antar tampilan, jadi dimuat sekali saja
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "overlayscrollbars/styles/overlayscrollbars.css";

// CSS berikut dimuat sebagai teks, lalu dipasang hanya saat tampilan terkait
// aktif, sehingga style AdminLTE (admin) dan style.css (pelanggan) tidak bentrok.
import bootstrapCss from "bootstrap/dist/css/bootstrap.min.css?inline";
import adminLteCss from "admin-lte/dist/css/adminlte.min.css?inline";
import pelangganCss from "../style.css?inline";
import loginCss from "./login/login.css?inline";
import adminCss from "./admin/admin.css?inline";

import App, { STORAGE_KEYS } from "./App.jsx";
import Login from "./login/Login.jsx";
import AdminPanel from "./admin/AdminPanel.jsx";

const gayaLogin = [bootstrapCss, loginCss];
const gayaPelanggan = [bootstrapCss, pelangganCss];
const gayaAdmin = [adminLteCss, adminCss];

// Memasang CSS + class body untuk satu tampilan, lalu membersihkannya saat berganti
function Tampilan({ gaya, kelasBody = "", judul, children }) {
  useLayoutEffect(() => {
    const elemen = gaya.map((css) => {
      const style = document.createElement("style");
      style.setAttribute("data-tampilan", "sahera");
      style.textContent = css;
      document.head.appendChild(style);
      return style;
    });

    const kelas = kelasBody.split(" ").filter(Boolean);
    document.body.classList.add(...kelas);

    return () => {
      elemen.forEach((style) => style.remove());
      document.body.classList.remove(...kelas);
    };
  }, [gaya, kelasBody]);

  useEffect(() => {
    if (judul) {
      document.title = judul;
    }
  }, [judul]);

  return children;
}

function bacaSesi() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.sesi) || "null");
  } catch {
    localStorage.removeItem(STORAGE_KEYS.sesi);
    return null;
  }
}

// Satu aplikasi (SPA): tampilan ditentukan oleh state sesi login
function Root() {
  const [sesi, setSesi] = useState(bacaSesi);
  // Halaman login hanya tampil jika pengunjung menekan tombol Login
  const [halamanLogin, setHalamanLogin] = useState(false);

  function masuk(dataSesi) {
    localStorage.setItem(STORAGE_KEYS.sesi, JSON.stringify(dataSesi));
    setSesi(dataSesi);
    setHalamanLogin(false);
    window.scrollTo(0, 0);
  }

  function keluar() {
    localStorage.removeItem(STORAGE_KEYS.sesi);
    setSesi(null);
    setHalamanLogin(false);
    window.scrollTo(0, 0);
  }

  function bukaLogin() {
    setHalamanLogin(true);
    window.scrollTo(0, 0);
  }

  if (sesi && sesi.role === "admin") {
    return (
      <Tampilan
        key="admin"
        gaya={gayaAdmin}
        kelasBody="layout-fixed sidebar-expand-lg bg-body-tertiary"
        judul="Dashboard Admin - Kantin Sahera Pak Kirno"
      >
        <AdminPanel session={sesi} onLogout={keluar} />
      </Tampilan>
    );
  }

  // Pengunjung yang menekan tombol Login
  if (!sesi && halamanLogin) {
    return (
      <Tampilan
        key="login"
        gaya={gayaLogin}
        judul="Login - Kantin Sahera Pak Kirno"
      >
        <Login onLogin={masuk} onBack={() => setHalamanLogin(false)} />
      </Tampilan>
    );
  }

  // Halaman awal: menu pelanggan. Tanpa login hanya bisa melihat menu,
  // untuk memesan pengunjung harus login (sesi = null berarti tamu).
  return (
    <Tampilan key="pelanggan" gaya={gayaPelanggan}>
      <App sesi={sesi} onLogin={bukaLogin} onLogout={keluar} />
    </Tampilan>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
