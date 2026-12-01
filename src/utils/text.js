export const normalize = (text = "") =>
    String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Quita todos los espacios (correo y matrícula no los llevan)
export const removeSpaces = (text = "") => String(text).replace(/\s+/g, "");

// Sin espacios al inicio ni al final, y sin espacios repetidos (nombres)
export const cleanName = (text = "") => String(text).trim().replace(/\s+/g, " ");