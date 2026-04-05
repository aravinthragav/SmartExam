import { api } from "./api";

export interface StudentRecord {
    id: string;
    name: string;
    rollNo: string;
    class: string;
    section: string;
    academicYear: string;
    email: string;
    phone: string;
    parentName: string;
    status: "Active" | "Inactive";
    avgScore: number;
    createdAt: string;
}

// Map backend student response to frontend StudentRecord
function mapStudent(s: any): StudentRecord {
    return {
        id: s.id,
        name: s.full_name || "Unknown",
        rollNo: s.roll_number,
        class: s.class_id || "", 
        section: s.section_id || "", 
        academicYear: s.academic_year_id || "",
        email: s.email || "",
        phone: s.whatsapp_number || "N/A",
        parentName: s.parent_name || "N/A",
        status: s.is_active ? "Active" : "Inactive",
        avgScore: 0, 
        createdAt: s.created_at?.split("T")[0] || "",
    };
}

export async function getStudents(): Promise<StudentRecord[]> {
    try {
        const students = await api.get<any[]>("/students/");
        return students.map(mapStudent);
    } catch (error) {
        console.error("Failed to fetch students:", error);
        return [];
    }
}

export async function addStudent(student: any): Promise<StudentRecord> {
    // Note: The backend likely expects a complex object creating both User and Student.
    // We'll need to ensure the backend /students POST handles this or call /auth/register then /students.
    // Assuming backend /students handle it for now as per usual patterns.
    const res = await api.post<any>("/students", student);
    return mapStudent(res);
}

export async function updateStudent(id: string, updates: any): Promise<void> {
    await api.put(`/students/${id}`, updates);
}

export async function removeStudent(id: string): Promise<void> {
    await api.delete(`/students/${id}`);
}

export async function getAcademicYears(): Promise<string[]> {
    try {
        const years = await api.get<any[]>("/academic-years");
        return years.map(y => y.display_name || y.name);
    } catch {
        return ["2024-2025", "2025-2026"];
    }
}

// Helper to fetch hierarchy for selectors
export async function getClasses(): Promise<any[]> {
    return api.get("/classes");
}

export async function getSubjects(classId?: string): Promise<any[]> {
    const url = classId ? `/subjects?class_id=${classId}` : "/subjects";
    return api.get(url);
}

export async function getSections(classId: string): Promise<any[]> {
    return api.get(`/classes/${classId}/sections`);
}
