// Faculty Account Store — persists faculty accounts in localStorage

export interface FacultyAssignment {
    class: string;
    section: string;
}

export interface FacultyAccount {
    id: string;
    name: string;
    email: string;
    password: string;
    department: string;
    assignments: FacultyAssignment[];
    status: "Active" | "Inactive";
    createdAt: string;
}

const STORAGE_KEY = "examai_faculty_accounts";

// Default seed data
const defaultFaculty: FacultyAccount[] = [
    { id: "f1", name: "Dr. Sharma", email: "sharma@edu.com", password: "sharma123", department: "Mathematics", assignments: [{ class: "10", section: "A" }], status: "Active", createdAt: "2025-12-01" },
    { id: "f2", name: "Dr. Patel", email: "patel@edu.com", password: "patel123", department: "Physics", assignments: [{ class: "10", section: "B" }], status: "Active", createdAt: "2025-12-05" },
    { id: "f3", name: "Prof. Gupta", email: "gupta@edu.com", password: "gupta123", department: "Chemistry", assignments: [{ class: "11", section: "A" }], status: "Active", createdAt: "2025-12-10" },
    { id: "f4", name: "Dr. Reddy", email: "reddy@edu.com", password: "reddy123", department: "Biology", assignments: [{ class: "11", section: "B" }], status: "Active", createdAt: "2026-01-02" },
    { id: "f5", name: "Mrs. Iyer", email: "iyer@edu.com", password: "iyer123", department: "English", assignments: [{ class: "12", section: "A" }], status: "Active", createdAt: "2026-01-15" },
    { id: "f6", name: "Mr. Kumar", email: "kumar@edu.com", password: "kumar123", department: "Computer Science", assignments: [{ class: "12", section: "B" }], status: "Active", createdAt: "2026-02-01" },
];

function ensureInitialized(): void {
    if (typeof window === "undefined") return;
    const existing = localStorage.getItem(STORAGE_KEY);
    if (!existing) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultFaculty));
        return;
    }

    // Migration logic
    try {
        const parsed = JSON.parse(existing);
        if (Array.isArray(parsed)) {
            let migrated = false;
            const updated = parsed.map((fac: any) => {
                if (fac.assignedClass && !fac.assignments) {
                    migrated = true;
                    const { assignedClass, assignedSection, ...rest } = fac;
                    return {
                        ...rest,
                        assignments: [{ class: assignedClass, section: assignedSection }]
                    };
                }
                return fac;
            });
            if (migrated) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            }
        }
    } catch (e) {
        console.error("Migration failed", e);
    }
}

export function getFacultyAccounts(): FacultyAccount[] {
    if (typeof window === "undefined") return [];
    ensureInitialized();
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
        return [];
    }
}

export function addFaculty(faculty: Omit<FacultyAccount, "id" | "createdAt" | "status">): FacultyAccount {
    const accounts = getFacultyAccounts();
    const newFaculty: FacultyAccount = {
        ...faculty,
        id: `f${Date.now()}`,
        status: "Active",
        createdAt: new Date().toISOString().split("T")[0],
    };
    accounts.push(newFaculty);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    return newFaculty;
}

export function removeFaculty(id: string): void {
    const accounts = getFacultyAccounts().filter((f) => f.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

export function updateFaculty(id: string, updates: Partial<Omit<FacultyAccount, "id" | "createdAt">>): void {
    const accounts = getFacultyAccounts().map((f) => {
        if (f.id === id) {
            return { ...f, ...updates };
        }
        return f;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

export function findFacultyByCredentials(email: string, password: string): FacultyAccount | null {
    const accounts = getFacultyAccounts();
    return accounts.find((f) => f.email === email && f.password === password && f.status === "Active") || null;
}
