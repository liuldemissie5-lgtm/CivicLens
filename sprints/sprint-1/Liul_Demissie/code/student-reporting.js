/** Sprint 1 – Liul Demissie: student registration and issue reporting helpers. */
export function validateStudentRegistration({name,email,studentId,password}) {
  const errors = [];
  if (!String(name || "").trim()) errors.push("Full name is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim())) errors.push("Enter a valid email.");
  if (!String(studentId || "").trim()) errors.push("Student ID is required.");
  if (String(password || "").length < 8) errors.push("Password must contain at least 8 characters.");
  return {valid: errors.length === 0, errors};
}
export function createIssue(input, studentId, now = new Date().toISOString()) {
  const required = ["title","category","location","description"];
  const missing = required.filter(k => !String(input?.[k] || "").trim());
  if (missing.length) throw new Error(`Missing required fields: ${missing.join(", ")}`);
  if (String(input.description).trim().length < 10) throw new Error("Description must be at least 10 characters.");
  return {
    id: `CL-${Date.now()}`, title: String(input.title).trim(),
    category: String(input.category), location: String(input.location).trim(),
    description: String(input.description).trim(), createdBy: studentId,
    createdAt: now, status: "Submitted", department: "", comments: [], supports: []
  };
}
export function reportsForStudent(issues, studentId) {
  return issues.filter(issue => issue.createdBy === studentId).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
}
