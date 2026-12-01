import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import HearoLogo from '../components/HearoLogo';
import StudentMateriView from '../components/StudentMateriView';
import StudentQuizView from '../components/StudentQuizView';
import StudentRiwayatView from '../components/StudentRiwayatView';
import StudentProfilView from '../components/StudentProfilView';
import { apiRequest } from '../services/api';
import {
  adaptLearningHistory,
  adaptMaterial,
  adaptQuiz,
} from '../services/adapters';

const sibiAssets = import.meta.glob('../assets/sibi/*.png', {
  eager: true,
  import: 'default',
});

const getSibiImageSrc = (char) => {
  const lower = String(char).toLowerCase();
  return sibiAssets[`../assets/sibi/${lower}.png`] || `/sibi/${lower}.png`;
};

const SIBI_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const SIBI_NUMBERS = '0123456789'.split('');
const SPOK_TAG_COLORS = {
  S: 'bg-[#007EDA]',
  P: 'bg-[#16A34A]',
  O: 'bg-[#EA580C]',
  K: 'bg-[#9333EA]',
};

const SIBI_DESCRIPTIONS = {
  A: 'Kepalkan tangan dengan ibu jari menempel tegak di sisi samping jari telunjuk.',
  B: 'Rapatkan keempat jari lurus ke atas dan lipat ibu jari melintang di depan telapak tangan.',
  C: 'Lengkungkan seluruh jari dan ibu jari membentuk huruf C menghadap ke samping.',
  D: 'Acungkan jari telunjuk lurus ke atas, sementara ujung jari lainnya menyentuh ibu jari membentuk lingkaran.',
  E: 'Tekuk semua ujung jari ke arah telapak tangan dengan ibu jari terlipat di bawah jari-jari.',
  F: 'Temukan ujung jari telunjuk dan ibu jari membentuk lingkaran, sementara tiga jari lainnya lurus ke atas.',
  G: 'Arahkan jari telunjuk dan ibu jari sejajar mendatar ke samping dengan jari lainnya mengepal.',
  H: 'Arahkan jari telunjuk dan jari tengah sejajar mendatar ke samping, jari lainnya mengepal.',
  I: 'Acungkan jari kelingking lurus ke atas, sementara jari lainnya mengepal rapat.',
  J: 'Acungkan jari kelingking seperti huruf I lalu gerakkan melengkung membentuk huruf J di udara.',
  K: 'Acungkan jari telunjuk dan jari tengah membentuk huruf V dengan ibu jari berada di pangkal keduanya.',
  L: 'Acungkan jari telunjuk ke atas dan ibu jari ke samping membentuk sudut siku-siku (huruf L).',
  M: 'Selipkan ibu jari di bawah tiga jari (telunjuk, tengah, manis) yang terlipat ke depan.',
  N: 'Selipkan ibu jari di bawah dua jari (telunjuk dan tengah) yang terlipat ke depan.',
  O: 'Temukan semua ujung jari dengan ujung ibu jari membentuk lingkaran penuh seperti huruf O.',
  P: 'Bentuk posisi seperti huruf K namun arahkan jari telunjuk dan jari tengah menunjuk ke bawah.',
  Q: 'Bentuk posisi seperti huruf G namun arahkan jari telunjuk dan ibu jari menunjuk ke bawah.',
  R: 'Silangkan jari tengah di belakang jari telunjuk dengan kedua jari mengarah lurus ke atas.',
  S: 'Kepalkan tangan erat dengan ibu jari melintang di bagian depan jari-jari yang mengepal.',
  T: 'Selipkan ibu jari di antara jari telunjuk dan jari tengah pada tangan yang mengepal.',
  U: 'Acungkan jari telunjuk dan jari tengah rapat lurus ke atas, sementara jari lainnya mengepal.',
  V: 'Acungkan jari telunjuk dan jari tengah lurus ke atas membentuk huruf V.',
  W: 'Acungkan jari telunjuk, tengah, dan manis lurus ke atas membentuk tiga cabang huruf W.',
  X: 'Acungkan jari telunjuk lalu tekuk ruas tengahnya menyerupai kait.',
  Y: 'Rentangkan ibu jari dan jari kelingking ke luar, sementara tiga jari tengah terlipat ke telapak.',
  Z: 'Acungkan jari telunjuk lalu gerakkan membentuk pola garis zig-zag huruf Z di udara.',
  0: 'Temukan ujung seluruh jari dengan ibu jari membentuk bulatan angka nol.',
  1: 'Acungkan jari telunjuk lurus ke atas dengan telapak menghadap ke depan.',
  2: 'Acungkan jari telunjuk dan jari tengah membentuk huruf V menghadap ke depan.',
  3: 'Acungkan ibu jari, jari telunjuk, dan jari tengah secara bersamaan.',
  4: 'Acungkan keempat jari lurus ke atas dengan ibu jari terlipat ke telapak tangan.',
  5: 'Rentangkan kelima jari terbuka menghadap ke depan.',
  6: 'Temukan ujung jari kelingking dengan ibu jari, sementara tiga jari lainnya lurus ke atas.',
  7: 'Temukan ujung jari manis dengan ibu jari, sementara tiga jari lainnya lurus ke atas.',
  8: 'Temukan ujung jari tengah dengan ibu jari, sementara tiga jari lainnya lurus ke atas.',
  9: 'Temukan ujung jari telunjuk dengan ibu jari, sementara tiga jari lainnya lurus ke atas.',
};

export default function StudentDashboard({ user, onLogout }) {
  const [activeMenu, setActiveMenu] = useState('beranda');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [learningHistory, setLearningHistory] = useState([]);
  const [dictionaryEntries, setDictionaryEntries] = useState([]);
  const [connectedParents, setConnectedParents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [classTab, setClassTab] = useState('stream');
  const [classCode, setClassCode] = useState('');
  const [isJoiningClass, setIsJoiningClass] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest('/kelas'),
      apiRequest('/materi'),
      apiRequest('/kuis'),
      apiRequest('/riwayat-belajar'),
      apiRequest('/kamus'),
      apiRequest('/siswa/orang-tua'),
    ])
      .then(([classesResponse, materiResponse, quizResponse, historyResponse, dictionaryResponse, parentResponse]) => {
        if (!active) return;
        setClasses(classesResponse.data || []);
        setMaterials((materiResponse.data || []).map(adaptMaterial));
        const history = (historyResponse.data || []).map(adaptLearningHistory);
        const latestScoreByQuiz = new Map();
        history.forEach((attempt) => {
          if (!latestScoreByQuiz.has(attempt.quizId)) {
            latestScoreByQuiz.set(attempt.quizId, attempt);
          }
        });
        setQuizzes(
          (quizResponse.data || [])
            .map(adaptQuiz)
            .filter((quiz) => quiz.questions.length > 0)
            .map((quiz) => {
              const latestAttempt = latestScoreByQuiz.get(quiz.id);
              return latestAttempt
                ? {
                    ...quiz,
                    lastScore: latestAttempt.score,
                    status: latestAttempt.passed ? 'passed' : 'attempted',
                  }
                : quiz;
            })
        );
        setLearningHistory(history);
        setDictionaryEntries(dictionaryResponse.data || []);
        setConnectedParents((parentResponse.data || []).map((parent) => ({
          id: parent.id_orang_tua,
          name: parent.nama,
          email: parent.email,
          phone: parent.no_telepon || '',
        })));
      })
      .catch((error) => {
        if (active) setApiError(`Gagal memuat data belajar: ${error.message}`);
      });

    return () => {
      active = false;
    };
  }, []);

  // State interaktif untuk Hearo Refine Studio (Koreksi SPOK)
  const [signInput, setSignInput] = useState('');
  const [refinedResult, setRefinedResult] = useState(null);
  const [isRefining, setIsRefining] = useState(false);

  // State interaktif untuk Kamus Bahasa Isyarat
  const [dictionaryType, setDictionaryType] = useState('SIBI'); // 'SIBI' | 'BISINDO'
  const [selectedChar, setSelectedChar] = useState(null);
  const [studentName, setStudentName] = useState(user?.name || user?.fullName || '');

  const fullName = studentName.trim();
  const firstName = fullName ? fullName.split(/\s+/)[0] : 'Siswa';

  const menuItems = [
    {
      id: 'beranda',
      label: 'Beranda',
      icon: 'lucide:home',
      headerTitle: 'Beranda',
      subtitle: 'Selamat datang di ruang belajar interaktifmu',
    },
    {
      id: 'kamus',
      label: 'Kamus',
      icon: 'lucide:book-open',
      headerTitle: 'Kamus Bahasa Isyarat',
      subtitle:
        'Eksplorasi ribuan kosakata SIBI dan BISINDO dengan panduan visual...',
    },
    {
      id: 'kelas',
      label: 'Kelas',
      icon: 'lucide:users-round',
      headerTitle: 'Kelas Saya',
      subtitle: 'Gabung ke kelas dengan kode dari guru.',
    },
    {
      id: 'riwayat',
      label: 'Riwayat Belajar',
      icon: 'lucide:history',
      headerTitle: 'Riwayat Belajar',
      subtitle: 'Pantau progres materi dan hasil quiz yang telah dikerjakan',
    },
    {
      id: 'pengaturan',
      label: 'Pengaturan & Profil',
      icon: 'lucide:settings',
      headerTitle: 'Pengaturan & Profil',
      subtitle: 'Kelola informasi akun dan preferensi aksesibilitas',
    },
  ];

  const learningModules = [
    {
      id: 'kamus',
      badge: '3.200+ Kosakata',
      badgeIcon: 'lucide:book-open',
      badgeColor: 'text-[#007EDA]',
      cardBg: 'bg-gradient-to-br from-[#E0F2FE] via-[#BAE6FD] to-[#EEF4FF]',
      title: 'Kamus Isyarat Visual',
      description:
        'Cari ribuan kosakata BISINDO dan SIBI lengkap dengan video gerak lambat dan sudut pandang 360 derajat.',
      illustration: 'kamus',
    },
    {
      id: 'kelas',
      badge: 'Belajar Terintegrasi',
      badgeIcon: 'lucide:layers',
      badgeColor: 'text-[#15803D]',
      cardBg: 'bg-gradient-to-br from-[#DCFCE7] via-[#E0F2FE] to-[#F0FDF4]',
      title: 'Materi & Kuis dalam Kelas',
      description:
        'Buka kelas untuk mengakses materi belajar dan kuis yang dibagikan oleh gurumu.',
      illustration: 'materi',
    },
  ];

  const handleRefineSentence = async () => {
    const rawInput = signInput.trim();
    if (!rawInput) {
      setRefinedResult(null);
      setApiError('Masukkan susunan kata isyarat yang ingin dianalisis.');
      return;
    }

    setIsRefining(true);
    setRefinedResult(null);
    setApiError('');
    try {
      const response = await apiRequest('/validasi-spok', {
        method: 'POST',
        body: { kalimat_input: rawInput },
      });
      setRefinedResult(response.analysis);
    } catch (error) {
      setApiError(`Gagal menganalisis kalimat: ${error.message}`);
    } finally {
      setIsRefining(false);
    }
  };

  const handleCompleteQuiz = async ({ quizId, score }) => {
    const response = await apiRequest('/riwayat-belajar', {
      method: 'POST',
      body: { id_kuis: quizId, skor: score },
    });
    setLearningHistory((current) => [
      adaptLearningHistory(response.data),
      ...current,
    ]);
  };

  const handleJoinClass = async (event) => {
    event.preventDefault();
    if (!classCode.trim()) return;

    setIsJoiningClass(true);
    setApiError('');
    try {
      const response = await apiRequest('/kelas/join', {
        method: 'POST',
        body: { kode_gabung: classCode.trim().toUpperCase() },
      });
      setClasses((current) => [
        ...current.filter((item) => item.id_kelas !== response.data.id_kelas),
        response.data,
      ]);
      setSelectedClassId(String(response.data.id_kelas));
      setClassTab('stream');
      setActiveMenu('kelas');
      const [materiResponse, quizResponse] = await Promise.all([
        apiRequest('/materi'),
        apiRequest('/kuis'),
      ]);
      setMaterials((materiResponse.data || []).map(adaptMaterial));
      setQuizzes((quizResponse.data || []).map(adaptQuiz).filter((quiz) => quiz.questions.length > 0));
      setClassCode('');
    } catch (error) {
      setApiError(`Gagal bergabung ke kelas: ${error.message}`);
    } finally {
      setIsJoiningClass(false);
    }
  };

  const selectedDictionaryEntry = dictionaryEntries.find(
    (entry) =>
      entry.karakter?.toUpperCase() === selectedChar?.toUpperCase() &&
      entry.jenis_bahasa === dictionaryType
  );
  const selectedClassMaterials = materials.filter(
    (material) => String(material.id_kelas) === selectedClassId
  );
  const selectedClassQuizzes = quizzes.filter(
    (quiz) => String(quiz.classId) === selectedClassId
  );

  return (
    <div className="min-h-screen min-w-0 bg-[#EEF4FF] flex font-sans text-[#102A43]">
      {/* ================= 1. COLLAPSIBLE SIDEBAR BIRU (#007EDA) ================= */}
      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 md:hidden"
        />
      )}
      <aside
        className={`${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        } fixed md:sticky top-0 left-0 h-screen z-40 bg-[#007EDA] text-white flex flex-col justify-between transition-all duration-300 shrink-0 shadow-lg ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4">
          {/* Logo Area */}
          <div
            className={`flex items-center ${
              isSidebarCollapsed ? 'justify-center py-2' : 'px-2 py-2'
            } mb-6`}
          >
            {isSidebarCollapsed ? (
              <button
                type="button"
                onClick={() => {
                  setActiveMenu('beranda');
                  setIsSidebarCollapsed(false);
                  setIsMobileMenuOpen(false);
                }}
                aria-label="Kembali ke Beranda"
                title="Kembali ke Beranda"
                className="w-11 h-11 rounded-2xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition"
              >
                <Icon icon="lucide:ear" className="w-6 h-6 text-[#FCD34D]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveMenu('beranda');
                  setIsMobileMenuOpen(false);
                }}
                aria-label="Kembali ke Beranda"
                title="Kembali ke Beranda"
                className="cursor-pointer bg-transparent border-0 p-0"
              >
                <HearoLogo variant="transparent" className="h-9" />
              </button>
            )}
          </div>

          {/* 6 Menu Navigasi */}
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveMenu(item.id);
                    if (item.id === 'kelas') {
                      setSelectedClassId('');
                      setClassTab('stream');
                    }
                    setIsMobileMenuOpen(false);
                  }}
                  title={isSidebarCollapsed ? item.label : ''}
                  className={`w-full flex items-center ${
                    isSidebarCollapsed
                      ? 'justify-center px-0 py-3'
                      : 'gap-3.5 px-4 py-3'
                  } rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#FCD34D] text-[#102A43] shadow-md'
                      : 'text-white/90 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <Icon
                    icon={item.icon}
                    className={`w-5 h-5 shrink-0 ${
                      isActive ? 'text-[#102A43]' : 'text-white'
                    }`}
                  />
                  {!isSidebarCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              );
              })}
          </nav>
        </div>

        {/* Bagian Bawah: Keluar & Tutup/Buka Menu */}
        <div className="p-4 space-y-2 border-t border-white/15">
          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            className={`w-full flex items-center ${
              isSidebarCollapsed
                ? 'justify-center px-0 py-2.5'
                : 'gap-3.5 px-4 py-2.5'
            } rounded-xl text-xs font-semibold text-white/90 hover:bg-white/15 hover:text-white transition cursor-pointer`}
          >
            <Icon icon="lucide:log-out" className="w-5 h-5 shrink-0" />
            {!isSidebarCollapsed && <span>Keluar</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 768) {
                setIsMobileMenuOpen(false);
              } else {
                setIsSidebarCollapsed(!isSidebarCollapsed);
              }
            }}
            title={isSidebarCollapsed ? 'Buka Menu' : 'Tutup Menu'}
            className={`w-full flex items-center ${
              isSidebarCollapsed
                ? 'justify-center px-0 py-2.5'
                : 'justify-between px-4 py-2.5'
            } rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition cursor-pointer`}
          >
            {isSidebarCollapsed ? (
              <Icon icon="lucide:chevrons-right" className="w-4 h-4" />
            ) : (
              <>
                <span className="flex items-center gap-2">
                  <Icon icon="lucide:chevrons-left" className="w-4 h-4" />
                  <span>Tutup Menu</span>
                </span>
                <Icon
                  icon="lucide:chevrons-left"
                  className="w-3.5 h-3.5 opacity-70"
                />
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ================= 2. KONTEN UTAMA KANAN ================= */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
       {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-200/80 px-3 sm:px-5 md:px-8 py-3 sm:py-4 flex items-center justify-between gap-3 shrink-0">
          {/* Kiri: Judul & Subjudul Halaman */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Buka menu"
              aria-expanded={isMobileMenuOpen}
              className="md:hidden shrink-0 w-9 h-9 rounded-lg border border-slate-200 text-[#102A43] flex items-center justify-center"
            >
              <Icon icon="lucide:menu" className="w-5 h-5" />
            </button>
            {activeMenu === 'kelas' && selectedClassId && (
              <span className="w-1 h-10 rounded-full bg-[#007EDA] shrink-0" />
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="text-base sm:text-lg md:text-xl font-extrabold text-[#102A43] leading-tight truncate">
                  {activeMenu === 'beranda' && 'Beranda'}
                  {activeMenu === 'kamus' && 'Kamus Isyarat'}
                  {activeMenu === 'kelas' && (classes.find((kelas) => String(kelas.id_kelas) === selectedClassId)?.nama || 'Kelas Saya')}
                  {activeMenu === 'riwayat' && 'Riwayat Belajar'}
                  {activeMenu === 'pengaturan' && 'Pengaturan & Profil'}
                </h1>
              </div>
              <p className="hidden sm:block text-xs text-slate-500 mt-0.5 truncate">
                {activeMenu === 'beranda' &&
                  'Ringkasan aktivitas belajar dan akses cepat fitur utama'}
                {activeMenu === 'kamus' &&
                  'Cari dan pelajari kosakata SIBI & BISINDO secara visual'}
                {activeMenu === 'kelas' &&
                  'Gabung ke kelas dengan kode yang diberikan oleh guru'}
                {activeMenu === 'riwayat' &&
                  'Pantau progres materi dan hasil quiz yang telah dikerjakan'}
                {activeMenu === 'pengaturan' &&
                  'Kelola informasi akun dan preferensi aksesibilitas'}
              </p>
            </div>
          </div>

          {/* Kanan: Badge Role Murid & Profil Siswa */}
          <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
            {activeMenu === 'kelas' ? (
              <span className="inline-flex items-center gap-1.5 bg-[#FCD34D] text-[#102A43] text-[10px] sm:text-xs font-extrabold px-2 sm:px-3.5 py-1.5 rounded-full shadow-2xs">
                <Icon icon="lucide:graduation-cap" className="w-3.5 h-3.5" />
                <span>Murid</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-[#FCD34D] text-[#102A43] text-[10px] sm:text-xs font-extrabold px-2 sm:px-3.5 py-1.5 rounded-full shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#102A43]" />
                <span>MURID</span>
              </span>
            )}

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center">
                <Icon icon="noto:boy-light-skin-tone" className="w-7 h-7" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white absolute -bottom-0.5 -right-0.5" />
              </div>
              <span className="text-xs md:text-sm font-extrabold text-[#102A43] hidden sm:inline">
                {studentName}
              </span>
            </div>

            {activeMenu === 'kelas' && classTab === 'quiz' && (
              <Icon
                icon="solar:verified-check-bold"
                className="w-4 h-4 text-[#F59E0B] hidden md:inline ml-1"
              />
            )}
          </div>
        </header>
       {/* Isi Halaman Berdasarkan Menu Aktif */}
      <main
        className={`flex-1 overflow-y-auto ${
          activeMenu === 'kelas' && classTab === 'materi' ? 'bg-white' : 'bg-[#F3F7FC]'
        } p-4 sm:p-6 md:p-8`}
      >
        {apiError && (
          <p role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {apiError}
          </p>
        )}
        {activeMenu === 'beranda' && (
          <>
           {/* -------- SECTION A: BANNER SAPAAN & CAPAIAN MINGGUAN -------- */}
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 md:p-8 relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#007EDA]"></div>

                {/* Sisi Kiri: Sapaan & Deskripsi */}
                <div className="flex-1 space-y-3 pl-2">
                  <h2 className="text-2xl md:text-[28px] font-extrabold text-[#102A43] leading-tight">
                    Halo, {firstName}! Siap belajar
                    <br className="hidden sm:inline" /> hari ini?
                  </h2>

                  <div>
                    <span className="inline-flex items-center gap-1.5 bg-[#FCD34D] text-[#102A43] text-xs font-extrabold px-3 py-1 rounded-full">
                      <Icon icon="lucide:award" className="w-3.5 h-3.5" />
                      <span>Dasar</span>
                    </span>
                  </div>

                  <p className="text-xs md:text-sm text-slate-600 max-w-md leading-relaxed">
                    Lanjutkan latihan pembentukan kalimat SPOK dan kuasai 5
                    isyarat baru minggu ini.
                  </p>
                </div>

                {/* Sisi Kanan: Kartu Capaian Belajar Mingguan */}
                <div className="bg-[#F8FAFC] border border-slate-200/90 rounded-2xl p-5 w-full md:w-[355px] lg:w-[380px] shrink-0 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#102A43]">
                      Capaian Belajar Mingguan
                    </span>
                    <span className="text-sm font-extrabold text-[#007EDA]">
                      45%
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#007EDA] via-[#38BDF8] to-[#FCD34D]"
                      style={{ width: '45%' }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 font-medium whitespace-nowrap">
                      <Icon
                        icon="lucide:check-circle-2"
                        className="w-3.5 h-3.5 text-[#007EDA] shrink-0"
                      />
                      <span>9 dari 20 materi selesai</span>
                    </span>

                    <span className="inline-flex items-center gap-1 bg-[#FEF9C3] border border-[#FDE047] text-[#102A43] text-[11px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap shrink-0">
                      <Icon
                        icon="lucide:zap"
                        className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0"
                      />
                      <span>4 Hari Berturut-turut</span>
                    </span>
                  </div>
                </div>
              </section>

              {/* -------- SECTION B: HEARO REFINE STUDIO (1 KOLOM -> 2 KOLOM HASIL KOREKSI) -------- */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg md:text-xl font-extrabold text-[#102A43]">
                        Hearo Refine Studio
                      </h3>
                      <span className="inline-flex items-center gap-1 bg-[#E0F2FE] border border-[#BAE6FD] text-[#007EDA] text-[11px] font-bold px-3 py-1 rounded-full">
                        <Icon icon="lucide:sparkles" className="w-3 h-3" />
                        <span>Analisis Struktur SPOK</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Susun kata sesuai pola SPOK tanpa mengubah kata yang dimasukkan.
                    </p>
                  </div>

                </div>

                <div
                  className={`grid grid-cols-1 ${
                    refinedResult ? 'lg:grid-cols-2' : ''
                  } gap-6 items-stretch`}
                >
                  {/* KOLOM KIRI: CARD INPUT KALIMAT ISYARAT */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#102A43]">
                        <Icon
                          icon="lucide:square-pen"
                          className="w-4 h-4 text-[#007EDA]"
                        />
                        <span>Input Kalimat Isyarat</span>
                      </div>

                      <div className="relative">
                        <textarea
                          rows={4}
                          value={signInput}
                          onChange={(e) => setSignInput(e.target.value)}
                          placeholder="Ketik susunan kata isyarat di sini (cth: ibu pasar pergi)..."
                          className="w-full bg-[#F8FAFC] border border-slate-200/90 rounded-xl p-4 pr-11 text-sm font-medium text-[#102A43] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#007EDA]/40 focus:bg-white transition resize-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSignInput('');
                            setRefinedResult(null);
                          }}
                          title="Hapus teks & reset"
                          className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center transition cursor-pointer"
                        >
                          <Icon icon="lucide:x" className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="bg-[#F8FAFC] border border-slate-200/90 rounded-xl px-4 py-3 flex items-center gap-2.5">
                        <Icon
                          icon="lucide:info"
                          className="w-4 h-4 text-slate-400 shrink-0"
                        />
                        <div className="text-xs leading-relaxed">
                          <span className="text-slate-600 font-medium">
                            Format Isyarat Terdeteksi:{' '}
                          </span>
                          <span className="font-bold text-[#007EDA]">
                            {refinedResult
                              ? refinedResult.detectedFormat
                              : 'Belum dianalisis'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRefineSentence}
                      disabled={isRefining}
                      className="w-full py-3.5 bg-[#007EDA] hover:bg-[#0066B2] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer"
                    >
                      <Icon icon="lucide:sparkles" className="w-4 h-4" />
                      <span>{isRefining ? 'Memproses...' : 'Perbaiki Kalimat'}</span>
                    </button>
                  </div>

                  {/* KOLOM KANAN: CARD KUNING HASIL KOREKSI SPOK */}
                  {refinedResult && (
                    <div className="bg-[#FEF9C3] border border-[#FDE047] rounded-2xl shadow-xs p-5 md:p-6 flex flex-col justify-between space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`bg-white border text-xs font-extrabold px-3.5 py-1 rounded-full inline-flex items-center gap-1.5 shadow-2xs ${
                          refinedResult.statusBaku
                            ? 'border-emerald-400 text-emerald-600'
                            : 'border-sky-400 text-sky-700'
                        }`}>
                          <Icon
                            icon={refinedResult.statusBaku ? 'lucide:check' : 'lucide:arrow-right'}
                            className="w-3.5 h-3.5 stroke-[2.5]"
                          />
                          <span>
                            {refinedResult.statusBaku
                              ? 'Susunan sudah SPOK'
                              : 'Susunan disesuaikan ke SPOK'}
                          </span>
                        </span>

                        <span className="bg-[#FDE68A] border border-amber-300/80 text-[#92400E] text-xs font-extrabold px-3.5 py-1 rounded-full">
                        {refinedResult.message}
                        </span>
                      </div>

                      <div className="bg-[#FEFCE8]/90 border border-[#FDE047] rounded-xl p-5 space-y-3">
                        <div className="text-[11px] font-bold tracking-wider uppercase text-slate-500 flex items-center gap-2">
                          <span>INPUT ASLI:</span>
                          <span className="font-medium line-through text-slate-400 text-xs">
                            {refinedResult.original}
                          </span>
                        </div>

                        <div className="text-2xl md:text-[26px] font-extrabold text-[#102A43] tracking-tight leading-snug">
                          {refinedResult.corrected}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {refinedResult.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className={`${SPOK_TAG_COLORS[tag.role] || 'bg-slate-500'} text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-2xs`}
                            >
                              {tag.label}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                        {refinedResult.words.map((word, idx) => (
                          <span
                            key={idx}
                            className="bg-white border border-[#FCD34D] text-[#102A43] text-xs font-extrabold px-4 py-2 rounded-lg shadow-2xs"
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* -------- SECTION C: JELAJAHI MODUL BELAJAR -------- */}
              <section className="space-y-4 pb-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg md:text-xl font-extrabold text-[#102A43]">
                    Jelajahi Modul Belajar
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClassId('');
                      setActiveMenu('kelas');
                    }}
                    className="text-xs font-bold text-[#007EDA] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Lihat Semua Kurikulum</span>
                    <Icon icon="lucide:chevron-right" className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {learningModules.map((mod) => (
                    <div
                      key={mod.id}
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between hover:shadow-md transition"
                    >
                      <div>
                        <div
                          className={`h-44 ${mod.cardBg} rounded-xl relative overflow-hidden p-4 flex flex-col justify-between border border-slate-100`}
                        >
                          <div className="self-start bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full shadow-xs inline-flex items-center gap-1.5">
                            <Icon
                              icon={mod.badgeIcon}
                              className={`w-3.5 h-3.5 ${mod.badgeColor}`}
                            />
                            <span
                              className={`text-[11px] font-extrabold ${mod.badgeColor}`}
                            >
                              {mod.badge}
                            </span>
                          </div>

                          <div className="flex items-center justify-center my-auto">
                            {mod.illustration === 'kamus' && (
                              <div className="flex items-center gap-2 bg-white/80 px-4 py-3 rounded-2xl shadow-xs border border-white">
                                <Icon
                                  icon="noto:open-book"
                                  className="w-12 h-12"
                                />
                                <div className="grid grid-cols-3 gap-1 text-[10px] font-extrabold text-[#007EDA]">
                                  <span className="bg-[#EEF4FF] px-1.5 py-0.5 rounded">
                                    A 🤟
                                  </span>
                                  <span className="bg-[#EEF4FF] px-1.5 py-0.5 rounded">
                                    B ✋
                                  </span>
                                  <span className="bg-[#EEF4FF] px-1.5 py-0.5 rounded">
                                    C 🤏
                                  </span>
                                  <span className="bg-[#FEF9C3] px-1.5 py-0.5 rounded text-[#102A43]">
                                    SIBI
                                  </span>
                                  <span className="bg-[#FEF9C3] px-1.5 py-0.5 rounded text-[#102A43] col-span-2 text-center">
                                    BISINDO
                                  </span>
                                </div>
                              </div>
                            )}

                            {mod.illustration === 'materi' && (
                              <div className="bg-white/90 px-4 py-3 rounded-2xl shadow-xs border border-white flex items-center gap-3">
                                <Icon
                                  icon="noto:woman-teacher-light-skin-tone"
                                  className="w-12 h-12"
                                />
                                <div className="space-y-1">
                                  <div className="flex gap-1">
                                    <span className="px-2 py-0.5 rounded bg-[#007EDA] text-white text-[10px] font-bold">
                                      S
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                                      P
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-[#FCD34D] text-[#102A43] text-[10px] font-bold">
                                      O
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-slate-700 text-white text-[10px] font-bold">
                                      K
                                    </span>
                                  </div>
                                  <p className="text-[10px] font-semibold text-slate-600">
                                    Tata Bahasa Baku
                                  </p>
                                </div>
                              </div>
                            )}

                          </div>
                        </div>

                        <h4 className="text-base font-extrabold text-[#102A43] mt-4">
                          {mod.title}
                        </h4>
                        <p className="text-xs text-slate-500 leading-relaxed mt-2">
                          {mod.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedClassId('');
                          setActiveMenu(mod.id === 'kamus' ? 'kamus' : 'kelas');
                        }}
                        className="mt-5 w-full py-3 px-5 bg-[#007EDA] hover:bg-[#0066B2] text-white text-xs font-bold rounded-xl flex items-center justify-between transition cursor-pointer"
                      >
                        <span>Masuk Fitur</span>
                        <Icon icon="lucide:arrow-right" className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* ================================================================= */}
          {/* MENU 2: KAMUS BAHASA ISYARAT (SIBI AKTIF + BISINDO SEGERA HADIR)  */}
          {/* ================================================================= */}
          {activeMenu === 'kamus' && (
            <div className="space-y-8 pb-6">
              {/* Top Mode Switcher & Info Card */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 md:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">

                {/* Tips Banner Kanan */}
                <div className="bg-[#EEF4FF] border border-slate-200/60 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs text-slate-600 max-w-md">
                  <Icon
                    icon="lucide:lightbulb"
                    className="w-4 h-4 text-[#007EDA] shrink-0"
                  />
                  <span className="leading-relaxed">
                    SIBI cocok untuk ejaan formal & ujian sekolah.
                  </span>
                </div>
              </div>

              {/* Center Title & Subtitle */}
              <div className="text-center space-y-2 pt-1">
                <h2 className="text-2xl md:text-[28px] font-extrabold text-[#102A43] tracking-tight">
                  Kamus Bahasa Isyarat
                </h2>
                <p className="text-xs md:text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
                  Pilih jenis bahasa isyarat, lalu klik huruf atau angka untuk
                  melihat gerakan tangannya secara instan.
                </p>
              </div>

              {/* Grid Karakter SIBI vs Status BISINDO */}
              {dictionaryType === 'SIBI' ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 md:p-8 space-y-6">
                  {/* Card Header */}
                  <div className="flex items-center gap-2 text-xs md:text-sm font-extrabold text-[#102A43]">
                    <Icon
                      icon="lucide:layout-grid"
                      className="w-4 h-4 text-[#007EDA]"
                    />
                    <span>Pilih Karakter untuk Dipelajari</span>
                  </div>

                  {/* Two-Column Split: Huruf A-Z (Kiri) | Divider | Angka 0-9 (Kanan) */}
                  <div className="flex flex-col lg:flex-row items-stretch gap-6 lg:gap-8">
                    {/* Grid Huruf A-Z */}
                    <div className="flex-1 grid grid-cols-4 sm:grid-cols-7 gap-3">
                      {SIBI_LETTERS.map((letter) => (
                        <button
                          key={letter}
                          type="button"
                          onClick={() => setSelectedChar(letter)}
                          className={`aspect-square rounded-xl font-extrabold text-sm md:text-base flex items-center justify-center transition-all duration-150 cursor-pointer ${
                            selectedChar === letter
                              ? 'bg-[#007EDA] text-white shadow-md scale-[1.03]'
                              : 'bg-[#EEF4FF] text-[#102A43] hover:bg-[#007EDA] hover:text-white hover:shadow-sm'
                          }`}
                        >
                          {letter}
                        </button>
                      ))}
                    </div>

                    {/* Garis Pemisah Vertikal Biru Muda */}
                    <div className="hidden lg:block w-[3px] bg-[#7CC4FA] rounded-full self-stretch my-1"></div>
                    <div className="block lg:hidden h-[2px] bg-[#7CC4FA] rounded-full w-full"></div>

                    {/* Grid Angka 0-9 */}
                    <div className="lg:w-[290px] xl:w-[320px] shrink-0 grid grid-cols-4 gap-3 content-start">
                      {SIBI_NUMBERS.map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setSelectedChar(num)}
                          className={`aspect-square rounded-xl font-extrabold text-sm md:text-base flex items-center justify-center transition-all duration-150 cursor-pointer ${
                            selectedChar === num
                              ? 'bg-[#007EDA] text-white shadow-md scale-[1.03]'
                              : 'bg-[#EEF4FF] text-[#102A43] hover:bg-[#007EDA] hover:text-white hover:shadow-sm'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* State untuk BISINDO (Belum ada isi / Segera Hadir) */
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#FEF9C3] border border-[#FDE047] text-[#102A43] flex items-center justify-center mx-auto">
                    <Icon icon="lucide:hand-metal" className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-block bg-[#EEF4FF] text-[#007EDA] text-[11px] font-extrabold px-3 py-1 rounded-full">
                      Dalam Pengembangan
                    </span>
                    <h3 className="text-lg font-extrabold text-[#102A43]">
                      Kamus BISINDO (Alami Tuli) Segera Hadir
                    </h3>
                    <p className="text-xs md:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                      Saat ini koleksi kosakata visual lengkap tersedia pada
                      bagian <strong>SIBI (Standar Sekolah)</strong>. Konten
                      BISINDO sedang dalam tahap kurasi bersama Juru Bahasa
                      Isyarat.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDictionaryType('SIBI')}
                    className="px-6 py-2.5 bg-[#007EDA] hover:bg-[#0066B2] text-white text-xs font-bold rounded-full transition cursor-pointer"
                  >
                    Buka Kamus SIBI Sekarang
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* KELAS YANG DIIKUTI DAN KODE GABUNG                               */}
          {/* ================================================================= */}
          {activeMenu === 'kelas' && (
            <section className="space-y-5">
              {!selectedClassId ? (
                <>
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-7">
                    <h2 className="text-lg font-extrabold text-[#102A43]">Gabung ke kelas</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Minta kode kelas kepada guru untuk membuka materi dan kuis kelas.
                    </p>
                    <form onSubmit={handleJoinClass} className="mt-4 flex flex-col sm:flex-row gap-3">
                      <input
                        value={classCode}
                        onChange={(event) => setClassCode(event.target.value.toUpperCase())}
                        maxLength={12}
                        required
                        aria-label="Kode kelas"
                        placeholder="Masukkan kode kelas"
                        className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm uppercase tracking-widest focus:border-[#007EDA] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isJoiningClass}
                        className="rounded-xl bg-[#007EDA] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
                      >
                        {isJoiningClass ? 'Menggabungkan...' : 'Gabung Kelas'}
                      </button>
                    </form>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {classes.map((kelas) => (
                      <button
                        type="button"
                        key={kelas.id_kelas}
                        onClick={() => {
                          setSelectedClassId(String(kelas.id_kelas));
                          setClassTab('stream');
                        }}
                        className="rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-[#007EDA] hover:shadow-md"
                      >
                        <h3 className="font-extrabold text-[#102A43]">{kelas.nama}</h3>
                        <p className="mt-2 text-sm text-slate-500">
                          Pengajar: {(kelas.guru || []).map((teacher) => teacher.nama).join(', ') || 'Belum ada'}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">{kelas.siswa_count || 0} murid</p>
                        <span className="mt-4 inline-block text-xs font-bold text-[#007EDA]">Buka kelas →</span>
                      </button>
                    ))}
                    {classes.length === 0 && (
                      <p className="text-sm text-slate-500 md:col-span-2">
                        Kamu belum tergabung di kelas mana pun. Gabung dengan kode kelas untuk mulai melihat materi dan kuis.
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7">
                    <button
                      type="button"
                      onClick={() => setSelectedClassId('')}
                      className="mb-4 text-xs font-bold text-[#007EDA] hover:underline"
                    >
                      ← Semua kelas
                    </button>
                    <h2 className="text-2xl font-extrabold text-[#102A43]">
                      {classes.find((kelas) => String(kelas.id_kelas) === selectedClassId)?.nama}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Pengajar: {(classes.find((kelas) => String(kelas.id_kelas) === selectedClassId)?.guru || [])
                        .map((teacher) => teacher.nama).join(', ')}
                    </p>
                  </div>
                  <nav
                    aria-label="Konten kelas"
                    className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs"
                  >
                    {[
                      ['stream', 'Stream', 'lucide:layout-list', null],
                      ['materi', 'Materi', 'lucide:book-open', selectedClassMaterials.length],
                      ['quiz', 'Kuis', 'lucide:clipboard-check', selectedClassQuizzes.length],
                    ].map(([tab, label, icon, count]) => (
                      <button
                        type="button"
                        key={tab}
                        onClick={() => setClassTab(tab)}
                        aria-current={classTab === tab ? 'page' : undefined}
                        className={`inline-flex min-w-[112px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition ${
                          classTab === tab ? 'bg-[#007EDA] text-white shadow-sm' : 'text-slate-600 hover:bg-[#EEF4FF]'
                        }`}
                      >
                        <Icon icon={icon} className="h-4 w-4" />
                        {label}
                        {count !== null && (
                          <span className={`rounded-full px-2 py-0.5 text-[10px] ${
                            classTab === tab ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {count}
                          </span>
                        )}
                      </button>
                    ))}
                  </nav>
                  {classTab === 'stream' && (
                    <div className="grid items-start gap-5 lg:grid-cols-2">
                      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#007EDA]">
                              <Icon icon="lucide:book-open" className="h-4 w-4" />
                            </span>
                            <div>
                              <h3 className="text-sm font-extrabold text-[#102A43]">Materi</h3>
                              <p className="text-[11px] text-slate-500">Bahan belajar kelas</p>
                            </div>
                          </div>
                          <span className="rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-bold text-[#007EDA]">
                            {selectedClassMaterials.length}
                          </span>
                        </div>
                        <div className="space-y-2 p-4">
                          {selectedClassMaterials.slice(0, 3).map((material) => (
                            <button
                              type="button"
                              key={material.id}
                              onClick={() => setClassTab('materi')}
                              className="flex w-full items-start gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-[#BAE6FD] hover:bg-[#F8FBFF]"
                            >
                              <Icon icon="lucide:file-text" className="mt-0.5 h-4 w-4 shrink-0 text-[#007EDA]" />
                              <span className="min-w-0">
                                <strong className="block truncate text-xs text-[#102A43]">{material.title}</strong>
                                <span className="mt-1 block text-[10px] text-slate-500">{material.publishedAt}</span>
                              </span>
                            </button>
                          ))}
                          {!selectedClassMaterials.length && (
                            <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">Belum ada materi di kelas ini.</p>
                          )}
                          {selectedClassMaterials.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setClassTab('materi')}
                              className="mt-1 w-full rounded-lg py-2 text-xs font-bold text-[#007EDA] hover:bg-[#EEF4FF]"
                            >
                              Lihat semua materi
                            </button>
                          )}
                        </div>
                      </section>

                      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                              <Icon icon="lucide:clipboard-check" className="h-4 w-4" />
                            </span>
                            <div>
                              <h3 className="text-sm font-extrabold text-[#102A43]">Kuis</h3>
                              <p className="text-[11px] text-slate-500">Evaluasi pemahaman</p>
                            </div>
                          </div>
                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                            {selectedClassQuizzes.length}
                          </span>
                        </div>
                        <div className="space-y-2 p-4">
                          {selectedClassQuizzes.slice(0, 3).map((quiz) => (
                            <button
                              type="button"
                              key={quiz.id}
                              onClick={() => setClassTab('quiz')}
                              className="flex w-full items-start gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-amber-200 hover:bg-amber-50/40"
                            >
                              <Icon icon="lucide:circle-help" className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                              <span className="min-w-0">
                                <strong className="block truncate text-xs text-[#102A43]">{quiz.title}</strong>
                                <span className="mt-1 block text-[10px] text-slate-500">{quiz.questions.length} soal</span>
                              </span>
                            </button>
                          ))}
                          {!selectedClassQuizzes.length && (
                            <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">Belum ada kuis di kelas ini.</p>
                          )}
                          {selectedClassQuizzes.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setClassTab('quiz')}
                              className="mt-1 w-full rounded-lg py-2 text-xs font-bold text-amber-700 hover:bg-amber-50"
                            >
                              Lihat semua kuis
                            </button>
                          )}
                        </div>
                      </section>
                    </div>
                  )}
                  {classTab === 'materi' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:p-8">
                      <StudentMateriView materials={selectedClassMaterials} liveData />
                    </div>
                  )}
                  {classTab === 'quiz' && (
                    <StudentQuizView initialQuizzes={selectedClassQuizzes} onComplete={handleCompleteQuiz} />
                  )}
                </>
              )}
            </section>
          )}

          {/* ================================================================= */}
          {/* MENU 5: RIWAYAT BELAJAR                                           */}
          {/* ================================================================= */}
          {activeMenu === 'riwayat' && (
            <StudentRiwayatView recentAttempts={learningHistory} liveData />
          )}

          {/* ================================================================= */}
          {/* MENU 6: PENGATURAN & PROFIL                                       */}
          {/* ================================================================= */}
          {activeMenu === 'pengaturan' && (
            <StudentProfilView
              user={{ ...user, name: studentName }}
              connectedParents={connectedParents}
              enrolledClasses={classes}
              onUpdateProfile={(updated) => setStudentName(updated.fullName)}
            />
          )}
        </main>


      </div>

      {/* ================= MODAL DETAIL GERAKAN ISYARAT SIBI ================= */}
      {selectedChar && (
        <div
          onClick={() => setSelectedChar(null)}
          className="fixed inset-0 bg-[#102A43]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4"
          >
            {/* Header Modal: Titik Kuning + Judul & Tombol Close */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-[#FCD34D] shrink-0"></span>
                <h3 className="text-base md:text-lg font-extrabold text-[#102A43]">
                  {isNaN(Number(selectedChar))
                    ? `Huruf ${selectedChar}`
                    : `Angka ${selectedChar}`}{' '}
                  – {dictionaryType}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedChar(null)}
                title="Tutup"
                className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80 shadow-xs flex items-center justify-center transition cursor-pointer"
              >
                <Icon icon="lucide:x" className="w-4 h-4" />
              </button>
            </div>

            {/* Kotak Ilustrasi Tangan + Badge Tampak Depan */}
            <div className="bg-[#EEF4FF] rounded-2xl p-6 relative flex items-center justify-center min-h-[240px]">
              <img
                src={selectedDictionaryEntry?.media_url || getSibiImageSrc(selectedChar)}
                alt={`Isyarat ${selectedChar} - ${dictionaryType}`}
                className="max-h-48 w-auto object-contain"
              />

              <span className="absolute bottom-4 left-4 bg-[#475569] text-white text-[11px] font-bold px-3.5 py-1.5 rounded-lg shadow-2xs">
                Tampak Depan
              </span>
            </div>

            {/* Kotak Petunjuk Gerakan Visual */}
            <div className="bg-[#EEF4FF] rounded-2xl p-5 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#007EDA]">
                PETUNJUK GERAKAN VISUAL:
              </div>
              <p className="text-xs md:text-sm text-[#102A43] leading-relaxed">
                {selectedDictionaryEntry?.deskripsi || SIBI_DESCRIPTIONS[selectedChar] ||
                  'Peragakan posisi jari sesuai standar Sistem Isyarat Bahasa Indonesia (SIBI).'}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}