const paths = {
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  panel: 'M5 4h14l3 13H2zM4 10h16M10 4 9 17m5-13 1 13m-3 0v4m-4 0h8',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7z',
  alert: 'M12 3 1 21h22zM12 10v4m0 3v.3',
  link: 'M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.1',
  graph: 'M3 3v18h18M6 15l5-6 4 3 6-8',
}
export function Icon({ name }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export function Status({ value, t }) {
  return <span className={'db-tag ' + value}>{t({
    normal: 'يعمل بشكل طبيعي', shade: 'ظل محتمل', offline: 'غير متصل',
    new: 'جديد', seen: 'تم الاطلاع', resolved: 'مغلق', dust: 'غبار محتمل',
  }[value], {
    normal: 'Normal', shade: 'Possible shade', offline: 'Offline',
    new: 'New', seen: 'Acknowledged', resolved: 'Closed', dust: 'Possible dust',
  }[value])}</span>
}
