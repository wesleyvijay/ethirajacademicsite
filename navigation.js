export function studyRoute(hash) {
  const [name, section, lesson] = hash.slice(1).split('/');
  const redirect = name === 'departments' ? '#home' : !name ? '#home' : null;
  return {
    page: redirect ? redirect.slice(1) : name,
    section,
    unitId: Math.min(5, Math.max(1, parseInt(section, 10) || 1)),
    lessonId: Math.min(3, Math.max(0, parseInt(lesson, 10) || 0)),
    labId: Math.min(15, Math.max(1, parseInt(section, 10) || 1)),
    redirect
  };
}
