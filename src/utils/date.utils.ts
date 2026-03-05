import { format, isToday, isYesterday, isThisWeek } from "date-fns";
import { id } from "date-fns/locale";

// Fungsi untuk memastikan date diproses dengan benar
function parseDate(dateString: string): Date {
  const date = new Date(dateString);

  // Pastikan date valid
  if (isNaN(date.getTime())) {
    return new Date();
  }

  return date;
}

// Fungsi untuk mendapatkan selisih waktu dalam detik (lokal)
function getTimeDifference(date: Date): number {
  const now = new Date();
  return Math.floor((now.getTime() - date.getTime()) / 1000);
}

export function formatStoryDate(dateString: string) {
  const date = parseDate(dateString);
  const diffInSeconds = getTimeDifference(date);

  // Debug: lihat perbedaan waktu (aktifkan jika perlu)
  // console.log({
  //   original: dateString,
  //   parsed: date.toString(),
  //   now: new Date().toString(),
  //   diffSeconds: diffInSeconds,
  //   timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  // });

  // Baru saja (kurang dari 30 detik)
  if (diffInSeconds < 30) {
    return "Baru saja";
  }

  // Kurang dari 1 menit
  if (diffInSeconds < 60) {
    return `${diffInSeconds} detik yang lalu`;
  }

  // Kurang dari 1 jam
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} menit yang lalu`;
  }

  // Kurang dari 24 jam
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} jam yang lalu`;
  }

  // Kemarin
  if (isYesterday(date)) {
    return `Kemarin, ${format(date, "HH:mm")}`;
  }

  // Kurang dari 7 hari
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} hari yang lalu`;
  }

  // Dalam minggu ini
  if (isThisWeek(date)) {
    return format(date, "EEEE, HH:mm", { locale: id });
  }

  // Tahun ini
  if (date.getFullYear() === new Date().getFullYear()) {
    return format(date, "d MMMM yyyy, HH:mm", { locale: id });
  }

  // Tahun lalu
  return format(date, "d MMMM yyyy", { locale: id });
}

export function formatCommentDate(dateString: string) {
  const date = parseDate(dateString);
  const diffInSeconds = getTimeDifference(date);

  if (diffInSeconds < 30) return "Baru saja";
  if (diffInSeconds < 60) return `${diffInSeconds} detik yang lalu`;

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} jam yang lalu`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays} hari yang lalu`;

  return format(date, "d MMM yyyy", { locale: id });
}

export function formatDashboardDate(dateString: string) {
  const date = parseDate(dateString);
  return format(date, "dd/MM/yyyy HH:mm", { locale: id });
}
