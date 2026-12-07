'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import { KECAMATAN_SAMARINDA } from '@/lib/mock-data';
import { TPS_SEED_DATA } from '@/lib/tps-seed-data';
import { useReports } from '@/context/ReportContext';
import { useAuth } from '@/context/AuthContext';
import { LIMITS, validateLaporan } from '@/lib/laporan-validation';

export default function LaporSampahPage() {
  const router = useRouter();
  const { addReport } = useReports();
  const { user } = useAuth();

  const [jenisLaporan, setJenisLaporan] = useState<'Pengaduan' | 'Gotong Royong'>('Pengaduan');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [kecamatan, setKecamatan] = useState(KECAMATAN_SAMARINDA[0]);
  const [kelurahan, setKelurahan] = useState('');
  const [urgensi, setUrgensi] = useState<'Kritis' | 'Sedang' | 'Normal'>('Sedang');
  const [latitude, setLatitude] = useState<number | ''>(-0.5021);
  const [longitude, setLongitude] = useState<number | ''>(117.1536);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [namaTamu, setNamaTamu] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsDetected, setGpsDetected] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const [tanggalRencana, setTanggalRencana] = useState('');
  const [jumlahPeserta, setJumlahPeserta] = useState<number | ''>('');
  const [namaPemohon, setNamaPemohon] = useState('');
  const [institusi, setInstitusi] = useState('');
  const [suratPermohonan, setSuratPermohonan] = useState<string | null>(null);
  const [suratPermohonanName, setSuratPermohonanName] = useState<string | null>(null);
  const [suratError, setSuratError] = useState<string | null>(null);

  const detectLocation = useCallback((silent = false) => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      if (!silent) setIsDetectingGps(false);
      return;
    }

    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lng);
        setIsDetectingGps(false);
        setGpsDetected(true);

        let nearestKec: string | null = null;
        let minDistance = Infinity;
        for (const tps of TPS_SEED_DATA) {
          const dist = Math.hypot(lat - tps.latitude, lng - tps.longitude);
          if (dist < minDistance) {
            minDistance = dist;
            nearestKec = tps.kecamatan;
          }
        }
        if (nearestKec && KECAMATAN_SAMARINDA.includes(nearestKec)) {
          setKecamatan(nearestKec);
        }
      },
      () => {
        if (!silent) {
          setLatitude(-0.4912);
          setLongitude(117.1365);
        }
        setIsDetectingGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  }, []);

  useEffect(() => {
    detectLocation(true);
  }, [detectLocation]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError(null);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('File harus berupa gambar (JPG, PNG, atau WEBP). Format dokumen atau arsip tidak diperbolehkan.');
      e.target.value = '';
      return;
    }

    if (file.size > LIMITS.fileMaxBytes) {
      setPhotoError('Ukuran gambar maksimal 3MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSuratUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSuratError(null);
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setSuratError('File harus berformat PDF.');
      e.target.value = '';
      return;
    }
    if (file.size > LIMITS.fileMaxBytes) {
      setSuratError('Ukuran file maksimal 3MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSuratPermohonan(reader.result as string);
      setSuratPermohonanName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError(null);

    const defaultPhoto =
      photoPreview ||
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80';

    const finalUserName = user ? user.full_name : (namaTamu.trim() || namaPemohon.trim() || 'Warga Samarinda');

    const payload = {
      user_id: user?.id,
      user_name: finalUserName,
      jenis_laporan: jenisLaporan,
      title,
      description,
      latitude: Number(latitude),
      longitude: Number(longitude),
      kecamatan,
      kelurahan: kelurahan || 'Samarinda',
      foto_url: defaultPhoto,
      urgensi: jenisLaporan === 'Gotong Royong' ? ('Normal' as const) : urgensi,
      tanggal_rencana: jenisLaporan === 'Gotong Royong' ? tanggalRencana || null : null,
      jumlah_peserta: jenisLaporan === 'Gotong Royong' && jumlahPeserta !== '' ? Number(jumlahPeserta) : null,
      nama_pemohon: jenisLaporan === 'Gotong Royong' ? namaPemohon : null,
      institusi: jenisLaporan === 'Gotong Royong' ? institusi : null,
      surat_permohonan_url: jenisLaporan === 'Gotong Royong' ? suratPermohonan : null,
    };

    const check = validateLaporan({
      ...payload,
      foto_url: jenisLaporan === 'Pengaduan' ? photoPreview : defaultPhoto,
    });
    if (!check.ok) {
      setFieldErrors(check.errors);
      setFormError(Object.values(check.errors)[0]);
      if (check.errors.foto_url) setPhotoError(check.errors.foto_url);
      if (check.errors.surat_permohonan_url) setSuratError(check.errors.surat_permohonan_url);
      return;
    }
    setFieldErrors({});

    setIsSubmitting(true);
    const { report: created, error, fields } = await addReport(payload as any);
    setIsSubmitting(false);

    if (!created) {
      if (fields) setFieldErrors(fields);
      setFormError(error || 'Gagal mengirim laporan, coba lagi.');
      return;
    }

    setSuccessMessage(true);
    setTimeout(() => {
      router.push(`/laporan/${created.id}`);
    }, 1000);
  };

  const fieldCls =
    'w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary';

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-16">
      <Header />

      <main id="main-content" className="pt-20 md:pt-24 px-4 sm:px-6 max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-outline-variant">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-10 h-10 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low flex items-center justify-center text-on-surface shrink-0"
            aria-label="Kembali"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div>
            <h1 className="text-[22px] sm:text-[26px] font-semibold text-on-surface leading-tight">
              {jenisLaporan === 'Gotong Royong' ? 'Permohonan Gotong Royong' : 'Lapor Sampah'}
            </h1>
            <p className="text-[14px] text-on-surface-variant">
              Dinas Lingkungan Hidup Kota Samarinda · dapat dikirim tanpa akun.
            </p>
          </div>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-surface-container-low border border-outline-variant rounded-xl">
          <button
            type="button"
            onClick={() => setJenisLaporan('Pengaduan')}
            className={`h-10 px-2 rounded-lg text-[12px] sm:text-[14px] font-medium whitespace-nowrap transition-colors flex items-center justify-center gap-1.5 ${
              jenisLaporan === 'Pengaduan'
                ? 'bg-surface text-on-surface font-semibold border border-outline-variant'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[17px] shrink-0">report</span>
            <span>Pengaduan<span className="hidden sm:inline"> Sampah</span></span>
          </button>
          <button
            type="button"
            onClick={() => setJenisLaporan('Gotong Royong')}
            className={`h-10 px-2 rounded-lg text-[12px] sm:text-[14px] font-medium whitespace-nowrap transition-colors flex items-center justify-center gap-1.5 ${
              jenisLaporan === 'Gotong Royong'
                ? 'bg-surface text-on-surface font-semibold border border-outline-variant'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[17px] shrink-0">groups</span>
            <span>Gotong Royong</span>
          </button>
        </div>

        {jenisLaporan === 'Gotong Royong' && (
          <div className="p-4 rounded-xl bg-tertiary-container/40 border border-tertiary/30 text-[14px] text-on-surface leading-relaxed">
            Permohonan dukungan gotong royong akan ditinjau petugas DLH terlebih dahulu sebelum dijadwalkan.
          </div>
        )}

        {successMessage && (
          <div className="p-4 rounded-xl bg-primary-container text-on-primary-container flex items-start gap-3">
            <span className="material-symbols-outlined text-[22px] shrink-0">check_circle</span>
            <div>
              <p className="font-semibold text-[15px]">
                {jenisLaporan === 'Gotong Royong' ? 'Permohonan berhasil diajukan' : 'Laporan berhasil terkirim'}
              </p>
              <p className="text-[14px] mt-0.5">
                {jenisLaporan === 'Gotong Royong'
                  ? 'Petugas DLH akan meninjau permohonan Anda.'
                  : 'Admin DLH akan memverifikasi dan menindaklanjuti laporan Anda.'}
              </p>
            </div>
          </div>
        )}

        {/* Unified Single-Panel Form with 1px Hairline Dividers */}
        <form onSubmit={handleSubmit} className="bg-surface border border-outline-variant rounded-xl divide-y divide-outline-variant">
          {!user && (
            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="guest-name" className="text-[14px] font-medium text-on-surface">
                  Nama pelapor <span className="text-on-surface-variant font-normal">(opsional)</span>
                </label>
                <span className="px-2 py-0.5 rounded-md bg-surface-container-low border border-outline-variant text-[12px] font-medium text-on-surface-variant">
                  Tanpa login
                </span>
              </div>
              <input
                id="guest-name"
                type="text"
                placeholder="Nama Anda (kosongkan jika ingin anonim)"
                value={namaTamu}
                onChange={(e) => setNamaTamu(e.target.value)}
                maxLength={50}
                className={fieldCls}
              />
            </div>
          )}

          {/* Photo Capture */}
          <div className="p-5 sm:p-6 space-y-3">
            <label className="block text-[14px] font-medium text-on-surface">
              Foto bukti {jenisLaporan === 'Gotong Royong' ? '(opsional)' : 'langsung dari kamera'}
            </label>
            {photoPreview ? (
              <div className="relative w-full aspect-[16/10] rounded-lg overflow-hidden border border-outline-variant bg-surface-container-low">
                <img src={photoPreview} alt="Pratinjau foto laporan" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotoPreview(null)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-error text-on-error flex items-center justify-center"
                  aria-label="Hapus foto"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            ) : (
              <label className="w-full py-8 px-4 rounded-lg border border-dashed border-outline bg-surface-container-low hover:bg-surface-container transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer text-center">
                <span className="material-symbols-outlined text-[28px] text-primary">photo_camera</span>
                <p className="text-[14px] font-semibold text-on-surface">Ambil foto langsung dari kamera</p>
                <p className="text-[13px] text-on-surface-variant">
                  Wajib diambil langsung di lokasi (maksimal 3 MB)
                </p>
                <input type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} className="hidden" />
              </label>
            )}
            {photoError && (
              <p className="text-[13px] font-medium text-error">{photoError}</p>
            )}
          </div>

          {/* Location & GPS */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-medium text-on-surface">Lokasi koordinat GPS</p>
                <p className="text-[13px] text-on-surface-variant mt-0.5">
                  {gpsDetected
                    ? 'Lokasi GPS terdeteksi otomatis.'
                    : isDetectingGps
                    ? 'Mendeteksi koordinat perangkat...'
                    : 'Gunakan GPS atau masukkan koordinat Kota Samarinda.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => detectLocation(false)}
                disabled={isDetectingGps}
                className="btn-step h-10 px-3.5 rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container text-on-surface text-[13px] font-medium inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <span className={`material-symbols-outlined text-[17px] ${isDetectingGps ? 'animate-spin' : ''}`}>
                  {isDetectingGps ? 'progress_activity' : 'my_location'}
                </span>
                {isDetectingGps ? 'Mendeteksi...' : gpsDetected ? 'Perbarui GPS' : 'Ambil GPS'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="lapor-lat" className="block text-[13px] font-medium text-on-surface-variant mb-1">
                  Latitude
                </label>
                <input
                  id="lapor-lat"
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) => setLatitude(parseFloat(e.target.value))}
                  min={LIMITS.latitude.min}
                  max={LIMITS.latitude.max}
                  required
                  className={`${fieldCls} num`}
                />
              </div>
              <div>
                <label htmlFor="lapor-lng" className="block text-[13px] font-medium text-on-surface-variant mb-1">
                  Longitude
                </label>
                <input
                  id="lapor-lng"
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => setLongitude(parseFloat(e.target.value))}
                  min={LIMITS.longitude.min}
                  max={LIMITS.longitude.max}
                  required
                  className={`${fieldCls} num`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="lapor-kec" className="block text-[13px] font-medium text-on-surface-variant mb-1">
                  Kecamatan
                </label>
                <select
                  id="lapor-kec"
                  value={kecamatan}
                  onChange={(e) => setKecamatan(e.target.value)}
                  className={fieldCls}
                >
                  {KECAMATAN_SAMARINDA.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="lapor-kel" className="block text-[13px] font-medium text-on-surface-variant mb-1">
                  Kelurahan / RT
                </label>
                <input
                  id="lapor-kel"
                  type="text"
                  placeholder="Contoh: Air Putih RT 12"
                  value={kelurahan}
                  onChange={(e) => setKelurahan(e.target.value)}
                  maxLength={LIMITS.kelurahan.max}
                  className={fieldCls}
                />
              </div>
            </div>
          </div>

          {/* Gotong Royong Details */}
          {jenisLaporan === 'Gotong Royong' && (
            <div className="p-5 sm:p-6 space-y-4">
              <p className="text-[15px] font-semibold text-on-surface">Detail kegiatan gotong royong</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="gr-date" className="block text-[13px] font-medium text-on-surface-variant mb-1">
                    Tanggal rencana
                  </label>
                  <input
                    id="gr-date"
                    type="date"
                    value={tanggalRencana}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setTanggalRencana(e.target.value)}
                    required
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label htmlFor="gr-peserta" className="block text-[13px] font-medium text-on-surface-variant mb-1">
                    Perkiraan jumlah peserta
                  </label>
                  <input
                    id="gr-peserta"
                    type="number"
                    min={LIMITS.jumlahPeserta.min}
                    max={LIMITS.jumlahPeserta.max}
                    step={1}
                    placeholder="25"
                    value={jumlahPeserta}
                    onChange={(e) =>
                      setJumlahPeserta(
                        e.target.value === ''
                          ? ''
                          : Math.min(parseInt(e.target.value) || 0, LIMITS.jumlahPeserta.max)
                      )
                    }
                    required
                    className={`${fieldCls} num`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="gr-pemohon" className="block text-[13px] font-medium text-on-surface-variant mb-1">
                    Nama penanggung jawab
                  </label>
                  <input
                    id="gr-pemohon"
                    type="text"
                    placeholder="Nama lengkap"
                    value={namaPemohon}
                    maxLength={LIMITS.namaPemohon.max}
                    onChange={(e) => setNamaPemohon(e.target.value)}
                    required
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label htmlFor="gr-institusi" className="block text-[13px] font-medium text-on-surface-variant mb-1">
                    Institusi / Organisasi
                  </label>
                  <input
                    id="gr-institusi"
                    type="text"
                    placeholder="Contoh: Karang Taruna RT 12"
                    value={institusi}
                    maxLength={LIMITS.institusi.max}
                    onChange={(e) => setInstitusi(e.target.value)}
                    required
                    className={fieldCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-on-surface-variant mb-1.5">
                  Surat permohonan (PDF)
                </label>
                {suratPermohonanName ? (
                  <div className="flex items-center justify-between gap-2 px-3.5 h-11 bg-surface-container-low border border-outline-variant rounded-lg">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="material-symbols-outlined text-primary text-[18px] shrink-0">picture_as_pdf</span>
                      <span className="text-[14px] font-medium text-on-surface truncate">{suratPermohonanName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSuratPermohonan(null);
                        setSuratPermohonanName(null);
                      }}
                      className="w-8 h-8 rounded-md hover:bg-surface-container text-error flex items-center justify-center shrink-0"
                      aria-label="Hapus surat"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                ) : (
                  <label className="w-full py-5 px-4 rounded-lg border border-dashed border-outline bg-surface-container-low hover:bg-surface-container transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer text-center">
                    <span className="material-symbols-outlined text-primary text-[22px]">upload_file</span>
                    <p className="text-[14px] font-medium text-on-surface">Unggah surat permohonan</p>
                    <p className="text-[13px] text-on-surface-variant">Format PDF, maksimal 3 MB</p>
                    <input type="file" accept="application/pdf" onChange={handleSuratUpload} className="hidden" />
                  </label>
                )}
                {suratError && <p className="text-[13px] text-error mt-1.5">{suratError}</p>}
              </div>
            </div>
          )}

          {/* Urgency */}
          {jenisLaporan === 'Pengaduan' && (
            <div className="p-5 sm:p-6 space-y-3">
              <p className="text-[14px] font-medium text-on-surface">Tingkat urgensi sampah</p>
              <div className="grid grid-cols-3 gap-2">
                {(['Normal', 'Sedang', 'Kritis'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setUrgensi(level)}
                    className={`h-11 px-2 sm:px-3 rounded-lg text-[13px] sm:text-[14px] font-medium whitespace-nowrap transition-colors border text-center ${
                      urgensi === level
                        ? level === 'Kritis'
                          ? 'bg-error text-on-error border-error'
                          : level === 'Sedang'
                          ? 'bg-tertiary-container text-on-tertiary-container border-tertiary'
                          : 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Title & Description */}
          <div className="p-5 sm:p-6 space-y-4">
            <div>
              <label htmlFor="lapor-title" className="block text-[14px] font-medium text-on-surface mb-1.5">
                {jenisLaporan === 'Gotong Royong' ? 'Judul kegiatan' : 'Judul laporan'}
              </label>
              <input
                id="lapor-title"
                type="text"
                placeholder={
                  jenisLaporan === 'Gotong Royong'
                    ? 'Contoh: Kerja Bakti Bersih Sungai RT 12'
                    : 'Contoh: Tumpukan Sampah Plastik di Pinggir Jalan'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                minLength={LIMITS.title.min}
                maxLength={LIMITS.title.max}
                className={fieldCls}
              />
              <FieldHint error={fieldErrors.title} length={title.length} max={LIMITS.title.max} />
            </div>

            <div>
              <label htmlFor="lapor-desc" className="block text-[14px] font-medium text-on-surface mb-1.5">
                {jenisLaporan === 'Gotong Royong' ? 'Tujuan kegiatan dan kebutuhan dukungan' : 'Deskripsi kondisi lokasi'}
              </label>
              <textarea
                id="lapor-desc"
                rows={4}
                placeholder={
                  jenisLaporan === 'Gotong Royong'
                    ? 'Jelaskan latar belakang kegiatan dan bantuan armada yang dibutuhkan...'
                    : 'Jelaskan kondisi lokasi, jenis sampah, dan dampaknya bagi warga sekitar...'
                }
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                minLength={LIMITS.description.min}
                maxLength={LIMITS.description.max}
                className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              />
              <FieldHint error={fieldErrors.description} length={description.length} max={LIMITS.description.max} />
            </div>

            {formError && (
              <div role="alert" className="p-3.5 rounded-lg bg-error-container text-on-error-container text-[13px] font-medium">
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-step w-full h-12 bg-primary text-on-primary font-medium text-[15px] rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-[19px] ${isSubmitting ? 'animate-spin' : ''}`}>
                {isSubmitting ? 'progress_activity' : 'send'}
              </span>
              {isSubmitting
                ? 'Mengirim...'
                : jenisLaporan === 'Gotong Royong'
                ? 'Ajukan Permohonan'
                : 'Kirim Laporan Sampah'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

function FieldHint({ error, length, max }: { error?: string; length: number; max: number }) {
  return (
    <div className="mt-1 flex items-start justify-between gap-2">
      <p className="text-[13px] text-error min-h-[18px]">{error || ''}</p>
      <p className={`num text-[12px] shrink-0 ${length >= max ? 'text-error font-semibold' : 'text-on-surface-variant'}`}>
        {length}/{max}
      </p>
    </div>
  );
}
