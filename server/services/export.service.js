import { User } from "../models/User.model.js";

export class ExportService {
    /**
     * @description Export coach's customers to a CSV format
     */
    static async exportCustomersToCSV(coachId) {
        const customers = await User.find({ coachId, role: "Customer", isDeleted: false })
            .select("fullName email status planType lastActivityAt performanceScore createdAt")
            .lean();

        if (customers.length === 0) return "No data found";

        const headers = ["Full Name", "Email", "Status", "Plan Type", "Last Activity", "Performance Score", "Joined Date"];
        const rows = customers.map(c => [
            c.fullName,
            c.email,
            c.status,
            c.planType,
            c.lastActivityAt ? new Date(c.lastActivityAt).toISOString() : "N/A",
            c.performanceScore || 0,
            new Date(c.createdAt).toISOString()
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
        ].join("\n");

        return csvContent;
    }
}
