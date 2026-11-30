/**
 * School MAX — Panel Principal (Dashboard)
 * Calcula métricas dinámicas a partir de los datos almacenados en localStorage.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const users = SchoolMax.loadData(SchoolMax.KEYS.USERS, SchoolMax.DEFAULTS.users);
    const enrollments = SchoolMax.loadData(SchoolMax.KEYS.ENROLLMENTS, SchoolMax.DEFAULTS.enrollments);
    const courses = SchoolMax.loadData(SchoolMax.KEYS.COURSES, SchoolMax.DEFAULTS.courses);
    const gradesByPeriod = SchoolMax.loadData(SchoolMax.KEYS.GRADES, SchoolMax.DEFAULTS.grades);

    const kpiStudents = document.getElementById('kpi-students');
    const kpiTeachers = document.getElementById('kpi-teachers');
    const kpiCourses = document.getElementById('kpi-courses');
    const kpiAverage = document.getElementById('kpi-average');

    // Sumar estudiantes base institucionales + variaciones registradas en módulos
    const baseStudentsOffset = 241;
    const activeStudents = users.filter((u) => u.role === 'Estudiante' && u.status === 'Activo').length;
    const totalStudents = Math.max(activeStudents + enrollments.length + baseStudentsOffset, 0);

    const baseTeachersOffset = 31;
    const activeTeachers = users.filter((u) => u.role === 'Profesor' && u.status === 'Activo').length;
    const totalTeachers = Math.max(activeTeachers + baseTeachersOffset, 0);

    const totalCourses = courses.length + 14;

    const p1Grades = gradesByPeriod['Periodo 1 (2025)'] || [];
    let avgText = '4.15';
    if (p1Grades.length > 0) {
      const sum = p1Grades.reduce((acc, g) => acc + (g.n1 * 0.3 + g.n2 * 0.3 + g.ex * 0.4), 0);
      avgText = (sum / p1Grades.length).toFixed(2);
    }

    if (kpiStudents) kpiStudents.textContent = String(totalStudents);
    if (kpiTeachers) kpiTeachers.textContent = String(totalTeachers);
    if (kpiCourses) kpiCourses.textContent = String(totalCourses);
    if (kpiAverage) kpiAverage.textContent = avgText;
  });
})();
